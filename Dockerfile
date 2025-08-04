# Stage 1: Build stage
FROM node:22-alpine AS build

WORKDIR /app

# Copy package files & install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy source code & build
COPY . .
RUN yarn build

# Stage 2: Production stage
FROM node:22-alpine AS production

# Set NODE_ENV & PORT
ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

# Copy package files & install only production dependencies
COPY package.json yarn.lock ./
RUN yarn install --production --frozen-lockfile

# Copy built application from build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/nest-cli.json ./nest-cli.json

# Expose the application port
EXPOSE 3000
CMD ["node", "dist/src/main.js"]