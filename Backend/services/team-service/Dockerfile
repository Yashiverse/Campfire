FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

ARG NODE_ENV=production

RUN if [ "$NODE_ENV" = "development" ]; then \
      npm ci; \
    else \
      npm ci --omit=dev; \
    fi

COPY . .

EXPOSE 5003

CMD ["npm", "start"]