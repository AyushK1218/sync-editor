# Build the Frontend
FROM oven/bun:1-alpine as frontend-builder

COPY ./Frontend /app

WORKDIR /app

RUN bun install

RUN bun run build

# Build the Backend
FROM oven/bun:1-alpine

COPY ./Backend /app

WORKDIR /app

RUN bun install

COPY --from=frontend-builder /app/dist /app/public

CMD ["bun", "server.js"]


