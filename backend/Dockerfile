FROM node:20-bullseye

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install

COPY src ./src

EXPOSE 8080
CMD ["npm", "start"]
