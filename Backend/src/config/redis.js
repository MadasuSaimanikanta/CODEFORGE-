const { createClient } = require("redis");

const redisClient = createClient({
  username: "default",
  password: process.env.REDIS_PASS,
  socket: {
    host: "byzantine-diverse-plot-33688.db.redis.io",
    port: 13480,
  },
});

module.exports = redisClient;
