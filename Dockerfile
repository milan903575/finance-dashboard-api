FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 3000

# Env values (PORT, DATABASE_URL, etc.) are injected at runtime from
# docker-compose, a local .env, or GitHub Actions secrets/variables.
# Do not bake secrets into this image.
CMD ["sh", "-c", "node database/migrations.js && node database/seed.js && node app.js"]
