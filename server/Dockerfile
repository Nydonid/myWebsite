# One image for staging and production.
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 5000

USER node

CMD ["node", "index.js"]
