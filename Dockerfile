FROM node:26-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY app.js controller.js model.js ./
COPY config ./config
COPY public ./public

ENV PORT=8080 \
    REDIS_HOST=redis \
    REDIS_PORT=6379

EXPOSE 8080

CMD ["npm", "start"]
