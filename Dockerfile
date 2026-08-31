# ==============================================================================
# Multi-stage Dockerfile for Angular 18 Frontend
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build Angular Application
# ------------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Cache package dependencies
COPY package.json package-lock.json ./
RUN npm ci --prefer-offline --no-audit

# Copy application source code
COPY . .

# Build production bundle
RUN npm run build -- --configuration production

# ------------------------------------------------------------------------------
# Stage 2: Serve with Lightweight Nginx Alpine
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runner

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy custom Nginx configuration for Angular SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled Angular static files from builder stage
# (Angular 18 Application Builder places browser artifacts in dist/frontend/browser)
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Expose standard HTTP port
EXPOSE 80

# Container Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Start Nginx server in foreground
CMD ["nginx", "-g", "daemon off;"]
