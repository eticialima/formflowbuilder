# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app/app-form-builder

# Copy package files
COPY app-form-builder/package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY app-form-builder ./

# Build Angular app
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/nginx.conf

COPY --from=builder /app/app-form-builder/dist/app-form-builder/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]