FROM node:20-bullseye-slim
WORKDIR /app

COPY backend/package*.json ./
RUN npm install

COPY backend/prisma ./prisma
RUN npx prisma generate

COPY backend .
COPY frontend ./frontend
EXPOSE 5000
CMD ["npm", "start"]
