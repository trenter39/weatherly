import express from "express";
import rateLimit from "express-rate-limit";
import getWeather from "./controller.js";
import { PORT } from "./config/conf.js";

const app = express();
const router = express.Router();

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});

app.use(limiter);
app.use('/', router);
router.get('/weather/:city', getWeather);

app.listen(PORT, () => {
    console.log(`API is running on port: ${PORT}`);
})