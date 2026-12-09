# Server image for LeaseNest
FROM node:20-alpine

WORKDIR /app

# Install the packages first (faster rebuilds)
COPY package*.json ./
RUN npm install --omit=dev

# Copy the rest of the server code
COPY . .

EXPOSE 5001

CMD ["node", "server.js"]
