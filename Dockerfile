FROM oven/bun:1-alpine

COPY ./Backend .

RUN bun install

CMD ["bun", "server.js"]
