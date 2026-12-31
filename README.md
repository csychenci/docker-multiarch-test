# Docker multi-architecture build test

A standalone pnpm workspace with two independent images. The web demo uses React, Vite, Tailwind, Leaflet and ECharts with synthetic data. The API runs NestJS with Fastify and exposes GET /health.

## Local build

Use Node.js 24 and pnpm 10.12.1.

```sh
pnpm install --frozen-lockfile
pnpm -r build
node apps/server/dist/main.js
```

## Build and verify Linux images

Use a Buildx builder with the OCI exporter. No registry push is needed.

```sh
mkdir -p out
docker buildx bake -f docker-compose.yml --print sandbox server > out/plan.json
node verify.mjs plan
docker buildx bake -f docker-compose.yml --progress plain \
  --set sandbox.output=type=oci,dest=out/sandbox.tar \
  --set server.output=type=oci,dest=out/server.tar sandbox server
for service in sandbox server; do
  mkdir -p "out/$service"
  tar -xf "out/$service.tar" -C "out/$service"
done
node verify.mjs images
```

Installation and compilation run on the builder's native architecture. Each target image receives static files or JavaScript and production dependencies only. The server build checks the health endpoint and rejects native Node add-ons. The OCI check verifies the platform metadata for both amd64 and arm64. Running the images on target hardware is a separate test.
