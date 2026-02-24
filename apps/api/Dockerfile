FROM node:20-slim AS base
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace=apps/api --workspace=packages/shared

# Build shared package
FROM deps AS build-shared
COPY packages/shared packages/shared
COPY tsconfig.base.json ./
RUN npm run build --workspace=packages/shared

# Build API
FROM build-shared AS build
COPY apps/api apps/api
RUN npm run build --workspace=apps/api

# Production image
FROM base AS production
ENV NODE_ENV=production

COPY --from=deps /app/node_modules node_modules
COPY --from=deps /app/apps/api/node_modules apps/api/node_modules
COPY --from=build /app/apps/api/dist apps/api/dist
COPY --from=build /app/packages/shared/dist packages/shared/dist

WORKDIR /app/apps/api
EXPOSE 4000

CMD ["node", "dist/main.js"]
