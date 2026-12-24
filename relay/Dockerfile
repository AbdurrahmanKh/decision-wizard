# Decision Wizard relay, serving the wizard itself from the same address.
# Build from the repository root: docker build -f relay/Dockerfile .
FROM node:24-alpine
WORKDIR /app
COPY relay/server.mjs ./server.mjs
COPY index.html sw.js manifest.webmanifest ./public/
COPY icons ./public/icons
# A named volume mounted at /data starts out owned by the node user.
RUN mkdir -p /data && chown node:node /data
USER node
ENV PORT=8080 DATA_DIR=/data PUBLIC_DIR=/app/public RETENTION_DAYS=30
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
CMD ["node", "server.mjs"]
