FROM oven/bun:1-alpine

WORKDIR /app

# Install system dependencies for web scraping
RUN apk add --no-cache chromium

# Copy package files
COPY package.json bun.lock* ./

# Install dependencies
RUN bun install --frozen-lockfile --production

# Copy worker code
COPY workers/shared/ ./workers/shared/
COPY workers/projects/games/fun-game/ ./workers/projects/games/fun-game/
COPY convex/ ./convex/

# Set puppeteer to use installed chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

CMD ["bun", "run", "workers/projects/games/fun-game/index.ts"]
