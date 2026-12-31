FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS build
ARG BUILDPLATFORM
WORKDIR /app
RUN echo "Web build platform = $BUILDPLATFORM" && node -p "process.arch" \
    && npm install --global pnpm@10.12.1 --no-audit --no-fund
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/sandbox/package.json apps/sandbox/
RUN pnpm --filter sandbox install --frozen-lockfile
COPY apps/sandbox/ apps/sandbox/
RUN pnpm --filter sandbox build && cd apps/sandbox/dist \
    && test -s index.html && test -s static/index-legacy-*.js \
    && test -s static/index-*.css && grep -q 'type="module"' index.html

FROM nginx:stable-alpine
COPY --from=build /app/apps/sandbox/dist/ /usr/share/nginx/html/
EXPOSE 80
