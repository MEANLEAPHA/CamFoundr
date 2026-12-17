require('dotenv').config();
const { createClient } = require("redis");

const rawCachePost = createClient({
  url: process.env.REDIS_NAHIDEA_CACHE, 
});
rawCachePost.on("error", (err) => {
  // Silent or single log in dev when offline
  if (process.env.NODE_ENV === "production") {
    console.error("Redis Cache Error:", err.message);
  }
});

const rawRanking = createClient({
  url: process.env.REDIS_NAHIDEA_RANKING,
});
rawRanking.on("error", (err) => {
  if (process.env.NODE_ENV === "production") {
    console.error("Redis Ranking Error:", err.message);
  }
});

// Safe pipeline mock when redis is offline
const createMockPipeline = () => {
  const pipeline = {
    get() { return pipeline; },
    set() { return pipeline; },
    del() { return pipeline; },
    zIncrBy() { return pipeline; },
    exec: async () => [],
  };
  return pipeline;
};

// Safe wrapper to prevent "ClientClosedError" or crash when offline
function createResilientClient(rawClient, name) {
  return new Proxy(rawClient, {
    get(target, prop, receiver) {
      if (prop === "isOpen") {
        return Boolean(target.isOpen);
      }
      if (prop === "multi") {
        return function() {
          if (target.isOpen) {
            try {
              return target.multi();
            } catch (err) {
              return createMockPipeline();
            }
          }
          return createMockPipeline();
        };
      }
      if (typeof target[prop] === "function") {
        return async function(...args) {
          if (!target.isOpen) {
            if (prop === "get") return null;
            if (prop === "set") return "OK";
            if (prop === "del") return 1;
            if (prop === "keys") return [];
            if (prop === "ttl") return -1;
            if (prop === "zIncrBy") return 1;
            if (prop.startsWith("zRange") || prop.startsWith("zRevRange")) return [];
            return null;
          }
          try {
            return await target[prop](...args);
          } catch (err) {
            // Graceful fallback on network glitch or timeout
            if (prop === "get") return null;
            if (prop === "set") return "OK";
            if (prop === "del") return 1;
            if (prop === "keys") return [];
            if (prop === "ttl") return -1;
            if (prop === "zIncrBy") return 1;
            return null;
          }
        };
      }
      return Reflect.get(target, prop, receiver);
    }
  });
}

const cachePost = createResilientClient(rawCachePost, "cachePost");
const ranking = createResilientClient(rawRanking, "ranking");

const connectRedis = async () => {
  try {
    if (!rawCachePost.isOpen) {
      await Promise.race([
        rawCachePost.connect(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Redis cache connection timeout (3s)")), 3000))
      ]);
      console.log("✅ Redis Cache-Post connected");
    }
  } catch (err) {
    console.warn("⚠️ Redis Cache-Post unreachable. Running in resilient offline mode.");
  }

  try {
    if (!rawRanking.isOpen) {
      await Promise.race([
        rawRanking.connect(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Redis ranking connection timeout (3s)")), 3000))
      ]);
      console.log("✅ Redis ranking connected");
    }
  } catch (err) {
    console.warn("⚠️ Redis Ranking unreachable. Running in resilient offline mode.");
  }
};

module.exports = { connectRedis, cachePost, ranking };
