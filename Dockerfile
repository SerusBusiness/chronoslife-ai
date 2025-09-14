# Dockerfile for ChronosLife AI Platform

# Multi-stage build for optimized production deployment
FROM golang:1.21-alpine AS builder

# Install build dependencies
RUN apk add --no-cache \
    git \
    gcc \
    musl-dev \
    sqlite-dev \
    upx

# Set working directory
WORKDIR /app

# Copy go mod files
COPY go.mod go.sum ./

# Download dependencies
RUN go mod download

# Copy source code
COPY . .

# Build the application with optimizations
RUN CGO_ENABLED=1 GOOS=linux go build -a -installsuffix cgo -ldflags="-s -w" -o chronoslife-ai .

# Compress the binary
RUN upx --best --lzma chronoslife-ai

# Production stage
FROM alpine:3.18

# Install runtime dependencies
RUN apk add --no-cache \
    ca-certificates \
    sqlite \
    tzdata \
    curl \
    bash

# Create non-root user
RUN addgroup -g 1000 chronoslife && \
    adduser -u 1000 -G chronoslife -s /bin/sh -D chronoslife

# Set working directory
WORKDIR /app

# Copy binary from builder stage
COPY --from=builder /app/chronoslife-ai .
COPY --from=builder /app/.env .

# Copy assets and configuration
COPY assets/ ./assets/
COPY configs/ ./configs/
COPY migrations/ ./migrations/

# Create necessary directories
RUN mkdir -p /app/data /app/logs /app/uploads && \
    chown -R chronoslife:chronoslife /app

# Switch to non-root user
USER chronoslife

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Set environment variables
ENV CHRONOSLIFE_ENV=production \
    CHRONOSLIFE_PORT=8080 \
    CHRONOSLIFE_DB_PATH=/app/data/chronoslife.db \
    CHRONOSLIFE_LOG_LEVEL=info \
    CHRONOSLIFE_ENABLE_METRICS=true

# Run the application
CMD ["./chronoslife-ai"]