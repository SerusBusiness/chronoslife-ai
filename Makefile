# ChronosLife AI Platform - Build Configuration

# Platform Information
PLATFORM := $(shell uname -s)
ARCH := $(shell uname -m)
VERSION := 1.0.0
BUILD_TIME := $(shell date -u '+%Y-%m-%d_%H:%M:%S')
COMMIT := $(shell git rev-parse --short HEAD 2>/dev/null || echo "dev")

# Build Configuration
BINARY_NAME := chronoslife-ai
OUTPUT_DIR := bin
SOURCE_DIR := ./cmd/chronoslife-ai

# Go build flags
LDFLAGS := -ldflags="-s -w -X 'main.Version=$(VERSION)' -X 'main.BuildTime=$(BUILD_TIME)' -X 'main.Commit=$(COMMIT)'"

# Docker configuration
DOCKER_IMAGE := chronoslife/ai-platform
DOCKER_TAG := $(VERSION)-$(PLATFORM)-$(ARCH)

# MCP Server Configuration
MCP_BINARY_NAME := chronoslife-mcp-server
MCP_SOURCE_DIR := ./cmd/mcp-server
MCP_OUTPUT_DIR := $(OUTPUT_DIR)/mcp

# Build targets
.PHONY: all build build-linux build-windows build-darwin build-docker clean test lint run mcp-server mcp-test mcp-integration

# Default target
all: build

# Build for current platform
build:
	@echo "Building ChronosLife AI Platform for $(PLATFORM)/$(ARCH)..."
	@mkdir -p $(OUTPUT_DIR)
	go build $(LDFLAGS) -o $(OUTPUT_DIR)/$(BINARY_NAME)$(shell go env GOEXE) $(SOURCE_DIR)/main.go
	@echo "Build completed: $(OUTPUT_DIR)/$(BINARY_NAME)$(shell go env GOEXE)"

# Build for Linux
build-linux:
	@echo "Building for Linux..."
	@mkdir -p $(OUTPUT_DIR)/linux
	GOOS=linux GOARCH=amd64 go build $(LDFLAGS) -o $(OUTPUT_DIR)/linux/$(BINARY_NAME) $(SOURCE_DIR)/main.go

# Build for Windows
build-windows:
	@echo "Building for Windows..."
	@mkdir -p $(OUTPUT_DIR)/windows
	GOOS=windows GOARCH=amd64 go build $(LDFLAGS) -o $(OUTPUT_DIR)/windows/$(BINARY_NAME).exe $(SOURCE_DIR)/main.go

# Build for macOS
build-darwin:
	@echo "Building for macOS..."
	@mkdir -p $(OUTPUT_DIR)/darwin
	GOOS=darwin GOARCH=amd64 go build $(LDFLAGS) -o $(OUTPUT_DIR)/darwin/$(BINARY_NAME) $(SOURCE_DIR)/main.go
	GOOS=darwin GOARCH=arm64 go build $(LDFLAGS) -o $(OUTPUT_DIR)/darwin/$(BINARY_NAME)-arm64 $(SOURCE_DIR)/main.go

# Build for all platforms
build-all: build-linux build-windows build-darwin

# Docker build
build-docker:
	@echo "Building Docker image..."
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .
	docker tag $(DOCKER_IMAGE):$(DOCKER_TAG) $(DOCKER_IMAGE):latest

# Build MCP server
mcp-server:
	@echo "Building ChronosLife AI MCP Server for $(PLATFORM)/$(ARCH)..."
	@mkdir -p $(MCP_OUTPUT_DIR)
	go build $(LDFLAGS) -o $(MCP_OUTPUT_DIR)/$(MCP_BINARY_NAME)$(shell go env GOEXE) $(MCP_SOURCE_DIR)/main.go
	@echo "MCP Server build completed: $(MCP_OUTPUT_DIR)/$(MCP_BINARY_NAME)$(shell go env GOEXE)"

# Run MCP server
mcp-run:
	@echo "Starting ChronosLife AI MCP Server..."
	go run $(MCP_SOURCE_DIR)/main.go

# Test MCP integration
mcp-test:
	@echo "Testing MCP Server integration..."
	go run test/mcp_client_test.go

# MCP integration setup
mcp-integration: mcp-server
	@echo "Setting up MCP integration..."
	@echo "Add the following to your Claude Code MCP configuration:"
	@echo "{"
	@echo "  \"mcpServers\": {"
	@echo "    \"chronoslife-ai\": {"
	@echo "      \"command\": \"$(abspath $(MCP_OUTPUT_DIR)/$(MCP_BINARY_NAME))\","
	@echo "      \"env\": {"
	@echo "        \"CHRONOSLIFE_CONFIG\": \"$(abspath configs/mcp_server.json)\""
	@echo "      }"
	@echo "    }"
	@echo "  }"
	@echo "}"

# Docker MCP server
mcp-docker-build:
	@echo "Building Docker MCP server..."
	docker build -f Dockerfile.mcp -t chronoslife/mcp-server:latest .

mcp-docker-run:
	@echo "Running Docker MCP server..."
	docker run -d \
		--name chronoslife-mcp-server \
		-p 8081:8081 \
		-v $(PWD)/configs/mcp_server.json:/root/configs/mcp_server.json:ro \
		-v $(PWD)/logs:/app/logs:rw \
		--restart unless-stopped \
		chronoslife/mcp-server:latest

mcp-docker-compose:
	@echo "Starting MCP server with Docker Compose..."
	docker-compose -f docker-compose.mcp.yml up -d

mcp-docker-stop:
	@echo "Stopping Docker MCP server..."
	docker stop chronoslife-mcp-server || true
	docker rm chronoslife-mcp-server || true
	docker-compose -f docker-compose.mcp.yml down || true

mcp-docker-logs:
	@echo "Showing Docker MCP server logs..."
	docker logs -f chronoslife-mcp-server

# MCP configuration examples
mcp-config-examples:
	@echo "ChronosLife AI MCP Server Configuration Examples"
	@echo "=================================================="
	@echo ""
	@echo "1. Local Binary Configuration:"
	@echo "   {"
	@echo "     \"mcpServers\": {"
	@echo "       \"chronoslife-ai\": {"
	@echo "         \"command\": \"$(abspath $(MCP_OUTPUT_DIR)/$(MCP_BINARY_NAME))\","
	@echo "         \"env\": {"
	@echo "           \"CHRONOSLIFE_CONFIG\": \"$(abspath configs/mcp_server.json)\""
	@echo "         }"
	@echo "       }"
	@echo "     }"
	@echo "   }"
	@echo ""
	@echo "2. Docker Configuration:"
	@echo "   {"
	@echo "     \"mcpServers\": {"
	@echo "       \"chronoslife-ai\": {"
	@echo "         \"command\": \"docker\","
	@echo "         \"args\": [\"run\", \"--rm\", \"-p\", \"8081:8081\", \"chronoslife/mcp-server:latest\"]"
	@echo "       }"
	@echo "     }"
	@echo "   }"
	@echo ""
	@echo "3. Docker Compose Configuration:"
	@echo "   {"
	@echo "     \"mcpServers\": {"
	@echo "       \"chronoslife-ai\": {"
	@echo "         \"command\": \"docker-compose\","
	@echo "         \"args\": [\"-f\", \"docker-compose.mcp.yml\", \"exec\", \"chronoslife-mcp-server\", \"./chronoslife-mcp-server\"]"
	@echo "       }"
	@echo "     }"
	@echo "   }"
	@echo ""
	@echo "4. Go Run Configuration:"
	@echo "   {"
	@echo "     \"mcpServers\": {"
	@echo "       \"chronoslife-ai\": {"
	@echo "         \"command\": \"go\","
	@echo "         \"args\": [\"run\", \"./cmd/mcp-server/main.go\", \"./configs/mcp_server.json\"]"
	@echo "       }"
	@echo "     }"
	@echo "   }"
	@echo ""

# Clean build artifacts
clean:
	@echo "Cleaning build artifacts..."
	rm -rf $(OUTPUT_DIR)
	go clean ./...

# Run tests
test:
	@echo "Running tests..."
	go test -v ./...

# Run linter
lint:
	@echo "Running linter..."
	golangci-lint run

# Format code
fmt:
	@echo "Formatting code..."
	go fmt ./...

# Run application
run:
	@echo "Running ChronosLife AI Platform..."
	go run $(SOURCE_DIR)/main.go

# Install dependencies
deps:
	@echo "Installing dependencies..."
	go mod tidy
	go mod download

# Generate documentation
docs:
	@echo "Generating documentation..."
	godoc -http=:6060

# Security scan
security:
	@echo "Running security scan..."
	gosec ./...

# Performance profiling
profile:
	@echo "Running performance profiling..."
	go run $(SOURCE_DIR)/main.go -cpuprofile=cpu.prof -memprofile=mem.prof

# Development setup
dev-setup: deps fmt test lint
	@echo "Development environment setup complete!"

# Production build
prod-build: clean fmt lint test build-all
	@echo "Production build complete!"

# Deployment
deploy: build-docker
	@echo "Deploying to production..."
	docker push $(DOCKER_IMAGE):$(DOCKER_TAG)
	docker push $(DOCKER_IMAGE):latest

# Development server with hot reload
dev:
	@echo "Starting development server with hot reload..."
	air -c .air.toml

# Database migrations
migrate-up:
	@echo "Running database migrations..."
	go run $(SOURCE_DIR)/main.go migrate up

migrate-down:
	@echo "Rolling back database migrations..."
	go run $(SOURCE_DIR)/main.go migrate down

# Database seed
seed-db:
	@echo "Seeding database with sample data..."
	go run $(SOURCE_DIR)/main.go seed

# AI model training
train-models:
	@echo "Training AI models..."
	go run $(SOURCE_DIR)/main.go train

# Health check
health-check:
	@echo "Performing health check..."
	curl -f http://localhost:8080/health || exit 1

# Load testing
load-test:
	@echo "Running load tests..."
	hey -z 30s -c 100 http://localhost:8080/api/v1/health

# Benchmark
benchmark:
	@echo "Running benchmarks..."
	go test -bench=. -benchmem ./...

# Generate API documentation
api-docs:
	@echo "Generating API documentation..."
	swag init -g $(SOURCE_DIR)/chronoslife_ai.go

# Monitor application
monitor:
	@echo "Starting application monitoring..."
	prometheus --config.file=prometheus.yml

# Log analysis
logs:
	@echo "Analyzing application logs..."
	tail -f logs/chronoslife.log | jq '.'

# Backup database
backup-db:
	@echo "Backing up database..."
	sqlite3 chronoslife_ai.db ".backup chronoslife_ai_$(shell date +%Y%m%d_%H%M%S).db"

# Restore database
restore-db:
	@echo "Restoring database..."
	@read -p "Enter backup file: " backup; \
	sqlite3 chronoslife_ai.db ".restore $$backup"

# Version info
version:
	@echo "ChronosLife AI Platform v$(VERSION)"
	@echo "Build: $(BUILD_TIME)"
	@echo "Commit: $(COMMIT)"
	@echo "Platform: $(PLATFORM)/$(ARCH)"

# Help
help:
	@echo "ChronosLife AI Platform - Build System"
	@echo ""
	@echo "Available targets:"
	@echo "  all          - Build for current platform"
	@echo "  build        - Build for current platform"
	@echo "  build-linux  - Build for Linux"
	@echo "  build-windows- Build for Windows"
	@echo "  build-darwin - Build for macOS"
	@echo "  build-all    - Build for all platforms"
	@echo "  build-docker - Build Docker image"
	@echo "  clean        - Clean build artifacts"
	@echo "  test         - Run tests"
	@echo "  lint         - Run linter"
	@echo "  fmt          - Format code"
	@echo "  run          - Run application"
	@echo "  deps         - Install dependencies"
	@echo "  docs         - Generate documentation"
	@echo "  security     - Run security scan"
	@echo "  profile      - Performance profiling"
	@echo "  dev-setup    - Development setup"
	@echo "  prod-build   - Production build"
	@echo "  deploy       - Deploy to production"
	@echo "  dev          - Development server with hot reload"
	@echo "  migrate-up   - Run database migrations"
	@echo "  migrate-down - Roll back database migrations"
	@echo "  seed-db      - Seed database with sample data"
	@echo "  train-models - Train AI models"
	@echo "  health-check - Health check"
	@echo "  load-test    - Load testing"
	@echo "  benchmark    - Run benchmarks"
	@echo "  api-docs     - Generate API documentation"
	@echo "  monitor      - Application monitoring"
	@echo "  logs         - Log analysis"
	@echo "  backup-db    - Backup database"
	@echo "  restore-db   - Restore database"
	@echo "  version      - Show version info"
	@echo ""
	@echo "MCP Server Commands:"
	@echo "  mcp-server   - Build MCP server"
	@echo "  mcp-run      - Run MCP server"
	@echo "  mcp-test     - Test MCP integration"
	@echo "  mcp-integration - Setup MCP integration"
	@echo "  mcp-docker-build  - Build Docker MCP server"
	@echo "  mcp-docker-run    - Run Docker MCP server"
	@echo "  mcp-docker-compose - Run with Docker Compose"
	@echo "  mcp-docker-stop   - Stop Docker MCP server"
	@echo "  mcp-docker-logs   - Show Docker logs"
	@echo "  mcp-config-examples - Show configuration examples"
	@echo ""
	@echo "OPTIMIZED Agent Mobilization Commands:"
	@echo "  mobilize-all-agents        - Mobilize all optimized technical agents"
	@echo "  mobilize-ai-ml-specialist   - Mobilize AI/ML specialist (optimized)"
	@echo "  mobilize-backend-dev        - Mobilize Backend developer (optimized)"
	@echo "  mobilize-frontend-ui        - Mobilize Frontend/UI (optimized)"
	@echo "  mobilize-mobile-dev         - Mobilize Mobile developer (optimized)"
	@echo "  mobilize-devops            - Mobilize DevOps specialist (optimized)"
	@echo "  mobilize-blockchain-dev    - Mobilize Blockchain developer (optimized)"
	@echo "  mobilize-testing-qa        - Mobilize Testing/QA specialist (optimized)"
	@echo ""
	@echo "OPTIMIZED Phase Coordination Commands:"
	@echo "  start-phase-1   - Start Phase 1: AI-Powered Foundation & Architecture"
	@echo "  start-phase-2   - Start Phase 2: Intelligent Integration & AI"
	@echo "  start-phase-3   - Start Phase 3: Autonomous Scaling & Launch"
	@echo ""
	@echo "Advanced Intelligence Commands:"
	@echo "  ai-orchestration       - Execute AI orchestration engine"
	@echo "  blockchain-intelligence - Execute blockchain intelligence engine"
	@echo "  ar-vr-intelligence      - Execute AR/VR intelligence engine"
	@echo "  quantum-intelligence     - Execute quantum intelligence engine"
	@echo ""
	@echo "High-Performance Coordination Commands:"
	@echo "  agent-coordination      - Execute agent coordination protocol"
	@echo "  intelligent-monitoring  - Execute intelligent monitoring system"
	@echo "  autonomous-optimization - Execute autonomous optimization engine"
	@echo ""
	@echo "Progress & Quality Commands:"
	@echo "  track-progress  - Track optimized agent progress"
	@echo "  agent-sync      - Synchronize all optimized agents"
	@echo "  quality-gate    - Validate AI-powered quality gates"
	@echo ""
	@echo "Emergency Commands:"
	@echo "  emergency-stop  - Emergency stop all agents"
	@echo "  emergency-recovery - Emergency recovery procedures"
	@echo ""
	@echo "  help         - Show this help message"