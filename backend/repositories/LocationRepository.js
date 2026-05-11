const fs = require('fs/promises');
const path = require('path');
const logger = require('../utils/logger');

const homeFilePath = path.join(__dirname, '..', 'data', 'home_location.json');

class LocationRepository {
  constructor() {
    this._home = null;
    this._loaded = false;
  }

  async _load() {
    if (this._loaded) return;
    try {
      const raw = await fs.readFile(homeFilePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
        this._home = parsed;
      }
    } catch (err) {
      if (err.code !== 'ENOENT') {
        logger.warn('Failed to read home_location.json; starting empty', { code: err.code });
      }
    }
    this._loaded = true;
  }

  async getHome() {
    await this._load();
    return this._home;
  }

  async saveHome(location) {
    this._home = location;
    this._loaded = true;
    const dir = path.dirname(homeFilePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(homeFilePath, JSON.stringify(location, null, 2), 'utf8');
  }
}

module.exports = new LocationRepository();
