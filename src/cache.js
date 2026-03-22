class AsyncCache {
  constructor(fetcher) {
    this.fetcher = fetcher;
    this.cache = new Map();
  }

  async get(key) {
    const now = Date.now();
    const entry = this.cache.get(key);

    if (entry && (entry.expiry === null || entry.expiry > now)) {
      return entry.value;
    }

    const value = await this.fetcher(key);
    this.cache.set(key, { value, expiry: null });
    return value;
  }

  set(key, value, ttl) {
    const expiry = ttl ? Date.now() + ttl : null;
    this.cache.set(key, { value, expiry });
  }
}

module.exports = { AsyncCache };
