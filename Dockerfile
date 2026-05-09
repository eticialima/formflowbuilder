# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY app-form-builder/package*.json ./app-form-builder/

# Install dependencies
RUN npm ci

# Copy source code
COPY app-form-builder ./app-form-builder

# Build Angular app
WORKDIR /app/app-form-builder
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:latest-alpine

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built app from builder stage
COPY --from=builder /app/app-form-builder/dist/app-form-builder/browser /usr/share/nginx/html

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
