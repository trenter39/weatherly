# Weatherly

Weatherly is a weather web app with a browser-based forecast interface and a Node.js/Express backend. The backend fetches weather data from the [Visual Crossing Weather API](https://www.visualcrossing.com/weather-api/) and caches responses in Redis.

## Setup Instructions

You need Docker with Docker Compose and a [Visual Crossing API key](https://www.visualcrossing.com/weather-api/).

1. Clone the repository and enter the project directory:
```
git clone https://github.com/trenter39/weatpy.git
cd weatpy
```
2. Create a `.env` file in the project root:
```
API_KEY=YOUR_API_KEY
```

3. Build and start the web app and Redis:
```
docker compose up
```

4. Now you can visit website via `http://localhost:8080`.

![Weatherly preview](./preview.png)
