# syntax=docker/dockerfile:1

# Targets:
#   dev   - watch mode; used by docker-compose.yml with the source bind-mounted
#   prod  - compiled app with production dependencies only

ARG NODE_VERSION=26

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
# Everything runs as the unprivileged "node" user (uid 1000), so files written
# into bind mounts during development stay owned by the host user.
RUN chown node:node /app
USER node

FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
ENV NODE_ENV=development
COPY --chown=node:node . .
EXPOSE 3001
CMD ["npm", "run", "start:dev"]

FROM deps AS build
COPY --chown=node:node . .
RUN npm run build && npm prune --omit=dev

FROM base AS prod
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
EXPOSE 3001
CMD ["node", "dist/main.js"]
