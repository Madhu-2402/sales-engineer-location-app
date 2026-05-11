const fs = require('fs/promises');
const path = require('path');
const User = require('../models/User');
const logger = require('../utils/logger');

const usersFilePath = path.join(__dirname, '..', 'users.json');

function isValidUserRecord(u) {
  return (
    u &&
    typeof u === 'object' &&
    typeof u.id === 'string' &&
    typeof u.username === 'string' &&
    typeof u.email === 'string' &&
    (u.password === null || typeof u.password === 'string')
  );
}

class UserRepository {
  constructor() {
    this._users = [];
    this._initialized = false;
    this._initPromise = null;
    this._writeChain = Promise.resolve();
  }

  async init() {
    if (this._initialized) return;
    if (!this._initPromise) {
      this._initPromise = this._loadFromDisk().finally(() => {
        this._initialized = true;
      });
    }
    await this._initPromise;
  }

  async _loadFromDisk() {
    try {
      const raw = await fs.readFile(usersFilePath, 'utf8');
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        logger.warn('users.json is not valid JSON; starting empty', { path: usersFilePath });
        this._users = [];
        return;
      }
      if (!Array.isArray(parsed)) {
        logger.warn('users.json root is not an array; starting empty');
        this._users = [];
        return;
      }
      const valid = [];
      for (const row of parsed) {
        if (isValidUserRecord(row)) {
          valid.push(User.fromRow(row));
        } else {
          logger.warn('Skipping invalid user record on load');
        }
      }
      this._users = valid;
    } catch (err) {
      if (err.code === 'ENOENT') {
        this._users = [];
        return;
      }
      logger.warn('Failed to read users file; starting empty', { code: err.code });
      this._users = [];
    }
  }

  _enqueueWrite(fn) {
    const run = this._writeChain.then(fn);
    this._writeChain = run.catch(() => {});
    return run;
  }

  async _atomicWriteUsers() {
    const dir = path.dirname(usersFilePath);
    const base = path.basename(usersFilePath);
    const tmp = path.join(dir, `.${base}.${process.pid}.${Date.now()}.tmp`);
    const payload = JSON.stringify(
      this._users.map((u) => u.toPersisted()),
      null,
      2
    );
    const fh = await fs.open(tmp, 'w');
    try {
      await fh.writeFile(payload, 'utf8');
      if (typeof fh.sync === 'function') {
        await fh.sync();
      }
    } finally {
      await fh.close();
    }
    await fs.rename(tmp, usersFilePath);
  }

  async _persistLocked() {
    await this._atomicWriteUsers();
  }

  async findByUsername(username) {
    await this.init();
    return this._users.find((u) => u.username === username) ?? null;
  }

  async findByEmail(email) {
    await this.init();
    return this._users.find((u) => u.email === email) ?? null;
  }

  async save(user) {
    await this.init();
    return this._enqueueWrite(async () => {
      this._users.push(user);
      try {
        await this._persistLocked();
      } catch (err) {
        this._users.pop();
        throw err;
      }
    });
  }

  async getAll() {
    await this.init();
    return [...this._users];
  }
}

module.exports = new UserRepository();
