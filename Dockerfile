# Etapa 1: build do React com Vite
FROM node:24-slim AS build
WORKDIR /app

# As variáveis VITE_* são lidas no momento do build e ficam embutidas no JavaScript
ARG VITE_API_URL=http://localhost:3000/api/v2
ARG VITE_FUNCTION_URL=
ENV VITE_API_URL=$VITE_API_URL \
    VITE_FUNCTION_URL=$VITE_FUNCTION_URL

# Dependências primeiro para aproveitar o cache de camadas
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa 2: só os arquivos estáticos, servidos pelo nginx (imagem final pequena, sem Node)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
