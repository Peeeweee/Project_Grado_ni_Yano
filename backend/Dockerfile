FROM node:22-alpine
WORKDIR /app

# Install backend dependencies
COPY backend/package.json ./
RUN npm install --omit=dev

# Copy backend source, DB schema, and seed catalog
COPY backend/src ./src
COPY database/init.sql ./database/init.sql
COPY src/data.js src/data_campuses.js ./seed-data/

RUN chown -R node:node /app
USER node

EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "src/server.js"]
