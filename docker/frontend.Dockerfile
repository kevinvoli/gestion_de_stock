FROM node:22-slim AS construction
# Adresse de la gateway vue par le navigateur, fixée à la compilation
ARG NEXT_PUBLIC_API_URL=http://localhost:3003
WORKDIR /app
COPY front_end/package*.json ./
RUN npm ci --no-audit --no-fund
COPY front_end/ ./
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=construction --chown=node /app ./
USER node
CMD ["npx", "next", "start"]
