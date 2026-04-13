FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY apps/frontend/package.json ./apps/frontend/package.json
COPY apps/backend/package.json ./apps/backend/package.json

RUN npm install

COPY . .

WORKDIR /app/apps/frontend

CMD ["npm", "run", "dev"]
