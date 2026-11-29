/**
 * Simple in-memory TTL Cache with max size limit
 */
class MemoryCache {
  constructor(maxItems = 200, defaultTtlMs = 5 * 60 * 1000) {
    this.cache = new Map()
    this.maxItems = maxItems
    this.defaultTtlMs = defaultTtlMs
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    if (this.cache.size >= this.maxItems) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }
    const expiresAt = Date.now() + ttlMs
    this.cache.set(key, { value, expiresAt })
  }

  get(key) {
    const entry = this.cache.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }
    return entry.value
  }

  has(key) {
    return this.get(key) !== null
  }

  clear() {
    this.cache.clear()
  }
}

export const appCache = new MemoryCache()
export default appCache
