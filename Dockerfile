# Build the frontend
FROM oven/bun:1-alpine AS frontend-builder

WORKDIR /app

COPY Frontend/package.json Frontend/bun.lock ./
RUN bun install --frozen-lockfile

COPY Frontend/ ./
RUN bun run build


# Build the backend image
FROM oven/bun:1-alpine AS runtime

WORKDIR /app

COPY Backend/package.json Backend/bun.lock ./
RUN bun install --frozen-lockfile --production

COPY Backend/ ./
COPY --from=frontend-builder /app/dist ./public

EXPOSE 3000
CMD ["bun", "server.js"]