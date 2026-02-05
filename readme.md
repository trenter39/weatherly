# Weather API with Redis Caching

A simple Node.js REST API that fetches real-time weather data from the Visual Crossing Weather API and caches responses in Redis for faster performance and reduced API calls.

## Setup Instructions

1. Clone the repository:
```
git clone https://github.com/trenter39/weatpy.git
cd weatpy
```

2. Install dependencies via **npm**:
```
npm install
```

3. Configure connection to **Redis** and **Visual Crossing Weather API** by creating `.env` file in the root folder. `.env` file must contain fields (example with default values):
```
API_KEY=YOUR_API_KEY
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
PORT=8080
```

4. Run **Redis** on **Docker**:
```
docker run -d --name redis -p 6379:6379 redis:latest
```

5. Start the server:
```
node app.js
```

![weatpy preview](./preview.png)