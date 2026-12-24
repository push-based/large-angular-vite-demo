# One image with the server and the app. Settings: docs/adopting.md
#   docker build -t marketplace .
#   docker run -p 4000:4000 -v marketplace-data:/data marketplace

FROM node:26-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN NX_DAEMON=false npx nx build marketplace --outputStyle=static

# The server is one bundle with everything it needs, so no packages here.
FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000 \
    DATA_FILE=/data/marketplace.db \
    NG_ALLOWED_HOSTS=localhost
COPY --from=build /src/dist/apps/marketplace ./
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/api/markets`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server/server.js"]
