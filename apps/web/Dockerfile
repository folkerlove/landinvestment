FROM node:20-slim AS base
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace=apps/web --workspace=packages/shared

# Build shared
FROM deps AS build-shared
COPY packages/shared packages/shared
COPY tsconfig.base.json ./
RUN npm run build --workspace=packages/shared

# Build web
FROM build-shared AS build
COPY apps/web apps/web
RUN npm run build --workspace=apps/web

# Production image
FROM base AS production
ENV NODE_ENV=production

COPY --from=build /app/apps/web/.next apps/web/.next
COPY --from=build /app/apps/web/public apps/web/public
COPY --from=build /app/apps/web/next.config.js apps/web/
COPY --from=build /app/apps/web/package.json apps/web/
COPY --from=deps /app/node_modules node_modules

WORKDIR /app/apps/web
EXPOSE 3000

CMD ["npx", "next", "start"]
