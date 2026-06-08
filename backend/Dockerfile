FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./

RUN npm install

COPY prisma ./prisma/
RUN npx prisma generate

COPY src ./src/
RUN npm run build

EXPOSE 5000

# Script to wait for db, run prisma pushes, seeds, and start server
CMD npx prisma db push && npx prisma db seed && node dist/index.js
