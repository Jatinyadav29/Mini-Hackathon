FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./

FROM base AS build
RUN MONGOMS_DISABLE_POSTINSTALL=1 npm ci --no-audit --no-fund
COPY tsconfig*.json ./
COPY src ./src
RUN npm run build

# Local Compose uses the development logger (pino-pretty).
FROM build AS development
COPY assets ./assets
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]

FROM base AS production
ENV NODE_ENV=production
RUN npm ci --omit=dev --no-audit --no-fund
COPY --from=build /app/dist ./dist
COPY assets ./assets
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
