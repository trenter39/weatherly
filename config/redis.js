import redis from "redis";
import { REDIS_HOST, REDIS_PORT } from "./conf.js";

const redisClient = redis.createClient({
    url: `redis://${REDIS_HOST || '127.0.0.1'}:${REDIS_PORT || 6379}`
});

let hasLoggedConnectionError = false;
let hasLoggedReconnectNotice = false;

redisClient.on('error', (err) => {
    if (!hasLoggedConnectionError) {
        console.error('Redis client error', err);
        hasLoggedConnectionError = true;
    }
});

redisClient.on('reconnecting', () => {
    if (!hasLoggedReconnectNotice) {
        console.log('Redis is unavailable. Attempting to reconnect...');
        hasLoggedReconnectNotice = true;
    }
});

redisClient.on('ready', () => {
    if (hasLoggedReconnectNotice) {
        console.log('Redis connection restored.');
    }

    hasLoggedConnectionError = false;
    hasLoggedReconnectNotice = false;
});

export default redisClient;