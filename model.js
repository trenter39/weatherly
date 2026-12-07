import axios from "axios";
import redisClient from "./config/redis.js";
import { API_KEY } from "./config/conf.js";

(async () => {
    try {
        await redisClient.connect();
        console.log("Redis connected!");
    } catch (err) {
        console.error("Failed to connect to Redis:", err);
        process.exit(1);
    }
})();

async function fetchWeatherDataFromAPI(city) {
    const URL = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}?unitGroup=metric&lang=en&key=${API_KEY}&contentType=json`;

    try {
        const response = await axios.get(URL);
        return response.data;
    } catch (err) {
        if (err.response) {
            const status = err.response.status;

            if (status === 400 || status === 404) {
                throw new Error("City not found");
            }

            throw new Error("Weather API error");
        }

        throw new Error("Unable to reach weather service");
    }
}

async function getWeatherDataFromCache(city) {
    try {
        const key = `en:${city.toLowerCase().trim()}`;
        const cachedData = await redisClient.get(key);
        return cachedData ? JSON.parse(cachedData) : null;
    } catch (err) {
        console.error("Error retrieving data from Redis cache:", err);
        throw new Error("Failed to retrieve data from Redis cache");
    }
}

async function saveWeatherDataToCache(city, weatherData) {
    try {
        const key = `en:${city.toLowerCase().trim()}`;
        await redisClient.set(key, JSON.stringify(weatherData), 'EX', 3600);
    } catch (err) {
        console.error("Error saving data to Redis cache:", err);
        throw new Error("Failed to save data to Redis cache");
    }
}

export default async function getWeatherModel(city) {
    try {
        const cachedData = await getWeatherDataFromCache(city);
        if (cachedData) {
            console.log(`Data for ${city} fetched from Redis cache.`);
            return { source: 'cache', data: cachedData };
        }

        const weatherData = await fetchWeatherDataFromAPI(city);
        await saveWeatherDataToCache(city, weatherData);
        console.log(`Data for ${city} fetched from API and saved to Redis cache.`);
        return { source: 'api', data: weatherData };
    } catch (err) {
        console.log("Unable to get weather data:", err);
        if (err.message === "City not found") {
            throw err;
        }
        throw new Error("Failed to get weather data");
    }
}