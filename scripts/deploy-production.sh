#!/bin/bash

# ChronosLife AI Platform - Production Deployment Script
# This script deploys the complete platform with monitoring and optimization

set -e

echo "🚀 Deploying ChronosLife AI Platform (Production)"
echo "=============================================="

# Color codes for output
RED="\033[0;31m"
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
BLUE="\033[0;34m"
NC="\033[0m" # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check if Docker is running
    if ! docker info &> /dev/null; then
        print_error "Docker is not running. Please start Docker."
        exit 1
    fi
    
    print_success "Prerequisites check passed."
}

# Create necessary directories
setup_directories() {
    print_status "Creating directories..."
    
    mkdir -p data logs ssl configs/monitoring scripts grafana/provisioning/{datasources,dashboards}
    
    print_success "Directories created."
}

# Setup environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    if [ ! -f ".env" ]; then
        cat > .env << EOF
# ChronosLife AI Platform - Environment Variables
DB_HOST=postgres
DB_PORT=5432
DB_NAME=chronoslife
DB_USER=chronoslife
DB_PASSWORD=chronoslife_pass
REDIS_HOST=redis
REDIS_PORT=6379
CHRONOSLIFE_ENV=production
CHRONOSLIFE_PORT=8080
CHRONOSLIFE_LOG_LEVEL=info
CHRONOSLIFE_ENABLE_METRICS=true
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
EOF
        print_success "Environment file created."
    else
        print_status "Environment file already exists."
    fi
}

# Pull Docker images
pull_images() {
    print_status "Pulling Docker images..."
    docker-compose pull
    print_success "Docker images pulled."
}

# Start services
start_services() {
    print_status "Starting services..."
    
    # Start core services first
    docker-compose up -d postgres redis
    
    print_status "Waiting for database to be ready..."
    sleep 10
    
    # Start AI services
    docker-compose up -d ollama
    
    print_status "Waiting for Ollama to start..."
    sleep 30
    
    # Start application
    docker-compose up -d chronoslife-ai
    
    print_status "Waiting for application to start..."
    sleep 30
    
    # Start monitoring services
    docker-compose up -d nginx prometheus grafana node-exporter redis-exporter postgres-exporter alertmanager
    
    print_success "All services started."
}

# Pull AI models
pull_models() {
    print_status "Pulling AI models..."
    
    # Pull models for Ollama
    docker exec chronoslife-ollama ollama pull llama2
    docker exec chronoslife-ollama ollama pull mistral
    
    print_success "AI models pulled."
}

# Health checks
health_checks() {
    print_status "Performing health checks..."
    
    # Check database
    if docker exec chronoslife-postgres pg_isready -U chronoslife -d chronoslife > /dev/null 2>&1; then
        print_success "Database is healthy."
    else
        print_error "Database is not healthy."
        exit 1
    fi
    
    # Check Redis
    if docker exec chronoslife-redis redis-cli ping > /dev/null 2>&1; then
        print_success "Redis is healthy."
    else
        print_error "Redis is not healthy."
        exit 1
    fi
    
    print_success "All health checks passed."
}

# Display deployment information
display_info() {
    print_success "Deployment completed successfully!"
    echo ""
    echo "🌐 Service URLs:"
    echo "   - Main Application: http://localhost:8080"
    echo "   - Health Check: http://localhost:8080/health"
    echo "   - Grafana: http://localhost:3000 (admin/admin)"
    echo "   - Prometheus: http://localhost:9090"
    echo ""
}

# Main deployment function
deploy() {
    print_status "Starting deployment process..."
    check_prerequisites
    setup_directories
    setup_environment
    pull_images
    start_services
    pull_models
    health_checks
    display_info
}

# Handle command line arguments
case "${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "stop")
        print_status "Stopping services..."
        docker-compose down
        print_success "Services stopped."
        ;;
    "restart")
        print_status "Restarting services..."
        docker-compose restart
        print_success "Services restarted."
        ;;
    *)
        echo "Usage: $0 {deploy|stop|restart}"
        exit 1
        ;;
esac
