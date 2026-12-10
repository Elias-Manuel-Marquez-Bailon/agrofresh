# ---------- Etapa 1: build de Vite ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Vacía = el frontend llama a "/api" en el mismo dominio (proxy de Nginx)
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
ARG APP_ENV=local
ENV APP_ENV=$APP_ENV
RUN npm run build

# ---------- Etapa 2: Nginx sirviendo los estáticos ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
