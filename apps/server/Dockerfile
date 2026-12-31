FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS base
ARG BUILDPLATFORM
WORKDIR /app
RUN echo "API build platform = $BUILDPLATFORM" && node -p "process.arch" \
    && npm install --global pnpm@10.12.1 --no-audit --no-fund
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/

FROM base AS build
RUN pnpm --filter server install --frozen-lockfile
COPY apps/server/ apps/server/
RUN pnpm --filter server build

FROM base AS prod
RUN pnpm --filter server install --prod --frozen-lockfile \
    && test -z "$(find . -name '*.node' -print -quit)"
COPY --from=build /app/apps/server/dist/ apps/server/dist/
RUN node apps/server/dist/main.js --check

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=prod /app/node_modules/ node_modules/
COPY --from=prod /app/apps/server/ apps/server/
USER node
EXPOSE 3000
CMD ["node", "apps/server/dist/main.js"]
