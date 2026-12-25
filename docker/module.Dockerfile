# Image commune à tous les modules NestJS. MODULE est le nom du dossier.
FROM node:22-slim AS construction
ARG MODULE
WORKDIR /app
COPY ${MODULE}/package*.json ./
RUN npm ci --no-audit --no-fund
COPY ${MODULE}/ ./
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=construction /app/package.json ./
COPY --from=construction /app/node_modules ./node_modules
COPY --from=construction /app/dist ./dist
# Photos des boutiques, gardées dans un volume par la gateway
RUN mkdir photos && chown node photos
USER node
CMD ["node", "dist/main"]
