const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const statusMessage = document.querySelector("#status-message");
const emptyState = document.querySelector("#empty-state");
const weatherResults = document.querySelector("#weather-results");

const weatherIconFiles = {
    cloud: "cloud.svg",
    sun: "sun.svg",
    partlyCloudy: "partly_cloudy.svg",
    moon: "moon.svg",
    rain: "rain.svg",
    snow: "snow.svg",
    thunder: "thunder.svg",
    fog: "fog.svg",
    wind: "wind.svg"
};

function makeElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function formatNumber(value, digits = 0) {
    if (value === null || value === undefined || value === "") return "—";
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(digits) : "—";
}

function formatCondition(condition) {
    return typeof condition === "string" ? condition.split("/")[0].trim() : condition;
}

function getWeatherIconType(icon, conditions) {
    const iconName = (icon || "").toLowerCase();
    const summary = (conditions || "").toLowerCase();

    if (iconName.includes("thunder") || summary.includes("thunder")) return "thunder";
    if (iconName.includes("snow") || iconName.includes("sleet") || summary.includes("snow") || summary.includes("sleet")) {
        return "snow";
    }
    if (iconName.includes("rain") || iconName.includes("showers") || summary.includes("rain") || summary.includes("drizzle")) {
        return "rain";
    }
    if (iconName.includes("fog") || summary.includes("fog") || summary.includes("mist")) return "fog";
    if (iconName.includes("wind") || summary.includes("wind")) return "wind";
    if (iconName.includes("partly-cloudy")) return "partlyCloudy";
    if (iconName.includes("clear-night")) return "moon";
    if (iconName.includes("clear-day") || summary.includes("clear")) return "sun";
    if (iconName.includes("cloud") || summary.includes("cloud") || summary.includes("overcast")) return "cloud";

    return "sun";
}

function createWeatherIcon(icon, conditions) {
    const iconType = getWeatherIconType(icon, conditions);
    const image = makeElement("img", "weather-icon-image");
    image.src = `/icons/${weatherIconFiles[iconType]}`;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    return image;
}

function formatDate(dateString, index) {
    if (index === 0) return "Today";

    const date = new Date(`${dateString}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return dateString || "—";

    return new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(date);
}

function formatShortDate(dateString) {
    const date = new Date(`${dateString}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-GB", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

function setDetail(id, value) {
    document.querySelector(`#${id}`).textContent = value;
}

function makeNumberWithUnit(value, unit, className) {
    const element = makeElement("span", className);
    element.append(
        makeElement("span", "value-number", formatNumber(value)),
        makeElement("span", "value-unit", unit)
    );
    return element;
}

function setDetailWithUnit(id, value, unit) {
    document.querySelector(`#${id}`).replaceChildren(makeNumberWithUnit(value, unit, ""));
}

function getCurrentHourIndex(hours, timezone) {
    if (!hours.length) return -1;

    const hourOptions = { hour: "2-digit", hourCycle: "h23" };
    if (timezone) hourOptions.timeZone = timezone;
    const currentHour = new Intl.DateTimeFormat("en-GB", hourOptions).format(new Date());
    return hours.findIndex((hour) =>
        typeof hour.datetime === "string" && hour.datetime.slice(0, 2) === currentHour
    );
}

function renderHourlyForecast(day, timezone) {
    const hourlyList = document.querySelector("#hourly-list");
    hourlyList.replaceChildren();
    const hours = Array.isArray(day.hours) ? day.hours : [];
    const currentHourIndex = getCurrentHourIndex(hours, timezone);

    hours.forEach((hour, index) => {
        const isCurrentHour = index === currentHourIndex;
        const time = typeof hour.datetime === "string" ? hour.datetime.slice(0, 5) : "—";
        const conditions = hour.conditions || "Conditions unavailable";
        const item = makeElement("article", `hourly-item${isCurrentHour ? " hourly-item--current" : ""}`);
        const temperature = formatNumber(hour.temp);
        const precipitation = hour.precipprob === null || hour.precipprob === undefined || hour.precipprob === ""
            ? NaN
            : Number(hour.precipprob);
        const precipitationLabel = Number.isFinite(precipitation)
            ? `${formatNumber(precipitation)}% chance of precipitation`
            : "Precipitation chance unavailable";

        item.setAttribute("role", "listitem");
        item.setAttribute(
            "aria-label",
            `${isCurrentHour ? "Now" : time}, ${temperature} degrees, ${formatCondition(conditions)}, ${precipitationLabel}`
        );
        if (isCurrentHour) {
            item.setAttribute("aria-current", "time");
        }

        const timeLabel = makeElement("p", "hourly-time", isCurrentHour ? "Now" : time);
        const icon = makeElement("span", "hourly-icon");
        icon.append(createWeatherIcon(hour.icon, conditions));
        const temperatureLabel = makeElement("p", "hourly-temperature", `${temperature}°`);
        const precipitationValue = makeElement(
            "p",
            "hourly-precipitation",
            Number.isFinite(precipitation) ? `${formatNumber(precipitation)}%` : ""
        );
        precipitationValue.setAttribute("aria-hidden", "true");
        item.append(timeLabel, icon, temperatureLabel, precipitationValue);
        hourlyList.append(item);
    });

    if (hours.length === 0) {
        hourlyList.append(makeElement("p", "hourly-unavailable", "Hourly forecast unavailable."));
    }
}

function renderForecast(days) {
    const forecastList = document.querySelector("#forecast-list");
    forecastList.replaceChildren();
    const forecastDays = days.slice(0, 14);
    const temperatureRanges = forecastDays.map((day) => {
        const low = day.tempmin === null || day.tempmin === undefined ? NaN : Number(day.tempmin);
        const high = day.tempmax === null || day.tempmax === undefined ? NaN : Number(day.tempmax);

        return Number.isFinite(low) && Number.isFinite(high)
            ? { low: Math.min(low, high), high: Math.max(low, high) }
            : null;
    });
    const validRanges = temperatureRanges.filter(Boolean);
    let scaleMin = Math.min(...validRanges.map((range) => range.low));
    let scaleMax = Math.max(...validRanges.map((range) => range.high));

    if (validRanges.length === 0) {
        scaleMin = 0;
        scaleMax = 1;
    } else if (scaleMin === scaleMax) {
        scaleMin -= 0.5;
        scaleMax += 0.5;
    }
    const scaleRange = scaleMax - scaleMin;

    forecastDays.forEach((day, index) => {
        const range = temperatureRanges[index];
        const card = makeElement("article", "forecast-day");
        const condition = day.conditions || "Conditions unavailable";
        const displayedCondition = formatCondition(condition);
        const dateLabel = makeElement("div", "forecast-date-label");
        const weekday = makeElement("p", "forecast-weekday", formatDate(day.datetime, index));
        const date = makeElement("p", "forecast-date", formatShortDate(day.datetime));
        dateLabel.append(weekday, date);
        const icon = makeElement("span", "forecast-icon");
        icon.append(createWeatherIcon(day.icon, condition));
        const description = makeElement("p", "forecast-condition", displayedCondition);
        const lowTemperature = makeNumberWithUnit(range?.low ?? day.tempmin, "°", "forecast-low");
        const highTemperature = makeNumberWithUnit(range?.high ?? day.tempmax, "°", "forecast-high");
        const rangeTrack = makeElement("span", "forecast-range-track");
        rangeTrack.setAttribute("role", "img");

        if (range) {
            const rangeBar = makeElement("span", "forecast-range-bar");
            let left = ((range.low - scaleMin) / scaleRange) * 100;
            let width = ((range.high - range.low) / scaleRange) * 100;

            if (width === 0) {
                width = 0.6;
                left = Math.min(left, 99.4);
            }

            rangeBar.style.left = `${left}%`;
            rangeBar.style.width = `${width}%`;
            rangeBar.setAttribute("aria-hidden", "true");
            rangeTrack.setAttribute(
                "aria-label",
                `Temperature range from ${formatNumber(range.low)} to ${formatNumber(range.high)} degrees Celsius`
            );
            rangeTrack.append(rangeBar);
        } else {
            rangeTrack.classList.add("forecast-range-track--empty");
            rangeTrack.setAttribute("aria-label", "Temperature range unavailable");
        }

        const temperatureRange = makeElement("div", "forecast-temperature-range");
        temperatureRange.append(lowTemperature, rangeTrack, highTemperature);
        card.append(dateLabel, icon, description, temperatureRange);
        forecastList.append(card);
    });

    if (forecastDays.length === 0) {
        forecastList.append(makeElement("p", "forecast-condition", "Forecast unavailable."));
    }
}

function renderWeather(result, requestedLocation) {
    const data = result.data;
    const current = data.currentConditions || {};
    const today = (data.days && data.days[0]) || {};
    const conditions = current.conditions || today.conditions || data.description || "Conditions unavailable";
    const icon = current.icon || today.icon;
    const location = requestedLocation || data.resolvedAddress || data.address || "Weather";

    document.querySelector("#location").textContent = location;
    const observationDate = current.datetimeEpoch
        ? new Date(Number(current.datetimeEpoch) * 1000)
        : new Date();
    const dateOptions = { day: "numeric", month: "long" };
    const weekdayOptions = { weekday: "long" };
    if (data.timezone) {
        dateOptions.timeZone = data.timezone;
        weekdayOptions.timeZone = data.timezone;
    }
    const currentWeekday = new Intl.DateTimeFormat("en-GB", weekdayOptions).format(observationDate);
    const currentCalendarDate = new Intl.DateTimeFormat("en-GB", dateOptions).format(observationDate);
    document.querySelector("#current-date").textContent = `${currentWeekday}, ${currentCalendarDate}`;
    document.querySelector("#current-condition").textContent = formatCondition(conditions);
    setDetail("current-temperature", formatNumber(current.temp ?? today.temp));
    document.querySelector("#current-icon").replaceChildren(createWeatherIcon(icon, conditions));
    document.querySelector("#weather-description").textContent = data.description || "";

    setDetailWithUnit("feels-like", current.feelslike ?? current.temp ?? today.temp, "°C");
    setDetailWithUnit("humidity", current.humidity ?? today.humidity, "%");
    setDetailWithUnit("wind-speed", current.windspeed ?? today.windspeed, " km/h");
    setDetailWithUnit("rain-chance", today.precipprob ?? current.precipprob, "%");

    renderHourlyForecast(today, data.timezone);
    renderForecast(Array.isArray(data.days) ? data.days : []);
    emptyState.hidden = true;
    weatherResults.hidden = false;
}

let userStartedSearch = false;
let activeWeatherRequest = 0;

function showStatus(message, type = "error") {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("status-message--info", type === "info");
    statusMessage.hidden = false;
}

function clearStatus() {
    statusMessage.hidden = true;
    statusMessage.classList.remove("status-message--info");
}

function createRequestError(message, status = 0) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function getLocationCandidates() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch("https://ipapi.co/json/", {
            headers: { Accept: "application/json" },
            signal: controller.signal
        });
        if (!response.ok) {
            throw new Error(`Location service returned HTTP ${response.status}`);
        }

        const location = await response.json();
        if (location.error) {
            throw new Error(location.reason || "Location lookup was unsuccessful.");
        }

        const city = typeof location.city === "string" ? location.city.trim() : "";
        const capital = typeof location.country_capital === "string" ? location.country_capital.trim() : "";
        const country = typeof location.country_name === "string"
            ? location.country_name.trim()
            : typeof location.country_code === "string"
                ? location.country_code.trim()
                : "";
        const withCountry = (place) => country ? `${place}, ${country}` : place;
        const candidates = [];

        if (city) {
            candidates.push({ city: withCountry(city), notice: null });
        }

        if (capital && capital.toLowerCase() !== city.toLowerCase()) {
            const notice = city
                ? `Couldn't find weather for ${city}; showing ${capital}, the capital of ${country || "your country"}.`
                : `Couldn't identify your city; showing ${capital}, the capital of ${country || "your country"}.`;
            candidates.push({ city: withCountry(capital), notice });
        }

        const fallbackNotice = city || capital
            ? "Couldn't find weather for your location; showing New York."
            : "Couldn't identify your city or country; showing New York.";
        candidates.push({ city: "New York", notice: fallbackNotice });
        return candidates;
    } catch (error) {
        console.warn("IP location lookup failed; falling back to New York.", error);
        return [{
            city: "New York",
            notice: "Couldn't identify your city or country; showing New York."
        }];
    } finally {
        clearTimeout(timeoutId);
    }
}

async function fetchWeatherForCity(city) {
    let response;
    try {
        response = await fetch(`/weather/${encodeURIComponent(city)}`);
    } catch (error) {
        console.error("Weather request failed.", error);
        throw createRequestError("Couldn't connect to the weather service. Check your connection and try again.");
    }

    let result;
    try {
        result = await response.json();
    } catch (error) {
        console.error("Weather service returned an invalid response.", error);
        throw createRequestError("Weather service returned an invalid response.", response.status);
    }

    if (!response.ok) {
        if (response.status === 404) {
            throw createRequestError(`We couldn't find weather for "${city}".`, response.status);
        }
        if (response.status === 429) {
            throw createRequestError("Too many searches right now. Please wait a moment and try again.", response.status);
        }
        throw createRequestError(result.error || "Weather is temporarily unavailable. Please try again.", response.status);
    }

    return result;
}

async function searchCity(city, { showErrors = true } = {}) {
    const requestId = ++activeWeatherRequest;
    clearStatus();
    emptyState.hidden = true;
    weatherResults.hidden = true;
    searchButton.disabled = true;
    searchButton.querySelector("span").textContent = "Loading";
    form.setAttribute("aria-busy", "true");

    try {
        const result = await fetchWeatherForCity(city);
        if (requestId !== activeWeatherRequest) {
            return { status: "superseded" };
        }

        renderWeather(result, city);
        return { status: "success" };
    } catch (error) {
        if (requestId !== activeWeatherRequest) {
            return { status: "superseded" };
        }

        if (showErrors) {
            showStatus(error.message);
        }
        return {
            status: error.status === 404 ? "not_found" : "error",
            message: error.message
        };
    } finally {
        if (requestId === activeWeatherRequest) {
            searchButton.disabled = false;
            searchButton.querySelector("span").textContent = "Search";
            form.removeAttribute("aria-busy");
        }
    }
}

async function initializeLocationWeather() {
    emptyState.textContent = "Finding your location…";
    const candidates = await getLocationCandidates();
    if (userStartedSearch) {
        return;
    }

    let lastNotFoundMessage = "";
    for (const candidate of candidates) {
        if (userStartedSearch) {
            return;
        }

        cityInput.value = candidate.city;
        const result = await searchCity(candidate.city, { showErrors: false });
        if (result.status === "success") {
            if (candidate.notice) {
                showStatus(candidate.notice, "info");
            }
            return;
        }
        if (result.status === "superseded" || userStartedSearch) {
            return;
        }
        if (result.status !== "not_found") {
            showStatus(result.message || "Weather is temporarily unavailable.");
            return;
        }

        lastNotFoundMessage = result.message;
    }

    showStatus(lastNotFoundMessage || "Couldn't load weather for your location.");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();

    if (!city) {
        cityInput.focus();
        return;
    }

    userStartedSearch = true;
    await searchCity(city);
});

initializeLocationWeather();
