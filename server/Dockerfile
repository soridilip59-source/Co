FROM node:22-alpine

WORKDIR /app

# Copy package files first to leverage Docker layer caching
COPY package*.json ./
RUN npm install

# Copy rest of the backend source code
COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
