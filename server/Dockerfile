FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN npm ci --workspace=server --omit=dev

COPY server ./server

RUN npx --workspace=server prisma generate

WORKDIR /app/server
EXPOSE 3001
CMD ["node", "src/index.js"]

