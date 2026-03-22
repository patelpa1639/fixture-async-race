class AsyncCache {
  constructor(fetcher) {
    this.fetcher = fetcher;
    this.cache = new Map();
    this.pending = new Map();
  }

  async get(key) {
    const now = Date.now();
    const entry = this.cache.get(key);

    if (entry && (entry.expiry === null || entry.expiry > now)) {
      return entry.value;
    }

    // Deduplicate in-flight requests
    if (this.pending.has(key)) {
      return this.pending.get(key);
    }

    const promise = this.fetcher(key).then((value) => {
      this.cache.set(key, { value, expiry: null });
      this.pending.delete(key);
      return value;
    });

    this.pending.set(key, promise);
    return promise;
  }

  set(key, value, ttl) {
    const expiry = ttl ? Date.now() + ttl : null;
    this.cache.set(key, { value, expiry });
  }
}

module.exports = { AsyncCache };
