FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm config set strict-ssl false \
  && npm config set registry https://registry.yarnpkg.com \
  && npm install --no-fund --no-audit

COPY . .

RUN npm run build

FROM nginx:1.27-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.d/99-runtime-config.sh /docker-entrypoint.d/99-runtime-config.sh
COPY --from=builder /app/dist /usr/share/nginx/html

RUN chmod +x /docker-entrypoint.d/99-runtime-config.sh

EXPOSE 80
