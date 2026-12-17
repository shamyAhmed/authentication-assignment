# syntax=docker/dockerfile:1

# Targets:
#   dev   - next dev with hot reload; used by docker-compose.yml with the source bind-mounted
#   prod  - Next.js standalone server (needs output: "standalone" in next.config.ts)

ARG NODE_VERSION=26

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Everything runs as the unprivileged "node" user (uid 1000), so files written
# into bind mounts during development stay owned by the host user.
RUN chown node:node /app
USER node

FROM base AS deps
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
ENV NODE_ENV=development
# Pre-create so the anonymous volume for build output is writable by "node".
RUN mkdir -p .next
COPY --chown=node:node . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "3000"]

FROM deps AS build
COPY --chown=node:node . .
RUN npm run build

FROM base AS prod
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
