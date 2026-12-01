FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_GATEWAY_URL=
ARG VITE_BACKEND_URL=
ARG VITE_CMS_URL=http://localhost:5174
ENV VITE_API_GATEWAY_URL=$VITE_API_GATEWAY_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
ENV VITE_CMS_URL=$VITE_CMS_URL
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
