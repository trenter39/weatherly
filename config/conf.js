import dotenv from "dotenv";

dotenv.config();

export const {
    PORT,
    REDIS_HOST,
    REDIS_PORT,
    API_KEY
} = process.env;