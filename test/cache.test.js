const { AsyncCache } = require("../src/cache");
const { fetchData, getFetchCount, resetFetchCount } = require("../src/fetcher");

beforeEach(() => {
  resetFetchCount();
});

describe("AsyncCache", () => {
  test("returns cached value", async () => {
    const cache = new AsyncCache(fetchData);
    cache.set("a", "cached-a");
    const value = await cache.get("a");
    expect(value).toBe("cached-a");
    expect(getFetchCount()).toBe(0);
  });

  test("fetches on cache miss", async () => {
    const cache = new AsyncCache(fetchData);
    const value = await cache.get("x");
    expect(value).toBe("value-x");
    expect(getFetchCount()).toBe(1);
  });

  test("respects TTL", async () => {
    const cache = new AsyncCache(fetchData);
    cache.set("b", "old-b", 50);

    const before = await cache.get("b");
    expect(before).toBe("old-b");

    await new Promise((r) => setTimeout(r, 60));

    const after = await cache.get("b");
    expect(after).toBe("value-b");
    expect(getFetchCount()).toBe(1);
  });

  test("handles multiple different keys", async () => {
    const cache = new AsyncCache(fetchData);
    const [v1, v2] = await Promise.all([cache.get("k1"), cache.get("k2")]);
    expect(v1).toBe("value-k1");
    expect(v2).toBe("value-k2");
    expect(getFetchCount()).toBe(2);
  });

  test("deduplicates concurrent requests for same key", async () => {
    const cache = new AsyncCache(fetchData);
    await Promise.all([cache.get("dup"), cache.get("dup")]);
    expect(getFetchCount()).toBe(1);
  });

  test("concurrent requests return same value", async () => {
    let callCount = 0;
    const countingFetcher = async (key) => {
      await new Promise((r) => setTimeout(r, 50));
      callCount++;
      return "value-" + key + "-" + callCount;
    };
    const cache = new AsyncCache(countingFetcher);
    const [v1, v2] = await Promise.all([cache.get("same"), cache.get("same")]);
    expect(v1).toBe(v2);
  });
});
