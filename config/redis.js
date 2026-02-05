import redis from "redis";
import { REDIS_HOST, REDIS_PORT } from "./conf.js";

const redisClient = redis.createClient({
    url: `redis://${REDIS_HOST || '127.0.0.1'}:${REDIS_PORT || 6379}`
});

redisClient.on('error', (err) => {
    console.error('Redis client error', err);
});

export default redisClient;