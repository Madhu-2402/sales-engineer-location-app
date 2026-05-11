class User {
  constructor(id, username, email, passwordHash = null) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.password = passwordHash;
    this.createdAt = new Date().toISOString();
  }

  toPublicJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      createdAt: this.createdAt,
    };
  }

  toPersisted() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      password: this.password,
      createdAt: this.createdAt,
    };
  }

  static fromRow(row) {
    const u = new User(row.id, row.username, row.email, row.password ?? null);
    if (typeof row.createdAt === 'string') {
      u.createdAt = row.createdAt;
    }
    return u;
  }
}

module.exports = User;
