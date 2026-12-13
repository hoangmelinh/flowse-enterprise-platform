FROM node:20-slim

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/ .
COPY database/ /app/database/

EXPOSE 5001

CMD ["sh", "-c", "node src/config/docker_boot.js && npm start"]
