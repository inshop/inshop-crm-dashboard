FROM node:26-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git chromium \
    && rm -rf /var/lib/apt/lists/*

# Browser checks use swarmloop's renderer over CDP. The implementing step records and replays with the
# distribution's Chromium, which PARITY_BROWSER names. The build opens a page with it, so a browser that does
# not start fails the build. --no-sandbox is needed because the build runs as root.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
ENV PARITY_BROWSER=/usr/bin/chromium
RUN "$PARITY_BROWSER" --headless --no-sandbox --disable-gpu --dump-dom about:blank
ENV npm_config_cache=/home/sandbox/.cache/npm
