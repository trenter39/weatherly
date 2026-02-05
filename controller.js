import getWeatherModel from "./model.js";

async function sendResponse(res, data, source) {
    res.status(200).json({
        source, data
    });
}

async function sendError(res, error, status = 500) {
    res.status(status).json({
        error: error
    });
}

export default async function getWeather(req, res) {
    const { city } = req.params;

    if (!city) {
        return sendError(res, "City is required!", 400);
    }

    try {
        const result = await getWeatherModel(city);
        sendResponse(res, result.data, result.source);
    } catch (err) {

        if (err.message === "City not found") {
            return sendError(res, err.message, 404);
        }

        sendError(res, err.message, 500);
    }
}