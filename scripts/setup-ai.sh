#!/bin/bash

# ChronosLife AI Platform - Local Inference Setup Script
# This script sets up local AI inference with Ollama and VLLM

set -e

echo "🚀 Setting up ChronosLife AI Platform with Local Inference"
echo "=========================================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p data logs ssl

# Setup AI configuration
echo "⚙️ Setting up AI configuration..."
if [ ! -f "ai_config.json" ]; then
    echo "Creating default AI configuration..."
    cat > ai_config.json << 'EOF'
{
  "default_provider": "ollama",
  "retry_attempts": 3,
  "providers": {
    "ollama": {
      "name": "Ollama (Local)",
      "base_url": "http://localhost:11434",
      "api_key": "",
      "model": "llama2",
      "max_tokens": 1000,
      "temperature": 0.7,
      "timeout": 30,
      "headers": {},
      "enabled": true
    },
    "vllm": {
      "name": "VLLM (Local)",
      "base_url": "http://localhost:8000",
      "api_key": "",
      "model": "mistralai/Mistral-7B-Instruct-v0.2",
      "max_tokens": 1000,
      "temperature": 0.7,
      "timeout": 30,
      "headers": {},
      "enabled": false
    }
  }
}
EOF
fi

# Menu for setup options
echo ""
echo "🔧 Choose setup option:"
echo "1) Setup Ollama only (CPU, lightweight)"
echo "2) Setup VLLM only (GPU required, high performance)"
echo "3) Setup both Ollama and VLLM"
echo "4) Setup full stack with monitoring"
echo "5) Test existing setup"
echo "6) Exit"

read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        echo "🐳 Setting up Ollama..."
        docker-compose -f docker-compose.ollama.yml up -d
        echo "⏳ Waiting for Ollama to start..."
        sleep 20
        echo "📥 Pulling models..."
        docker exec chronoslife-ollama ollama pull llama2
        docker exec chronoslife-ollama ollama pull mistral
        echo "✅ Ollama setup complete!"
        echo "🌐 Ollama API available at: http://localhost:11434"
        ;;
    2)
        echo "🚀 Setting up VLLM (GPU required)..."
        docker-compose -f docker-compose.vllm.yml up -d
        echo "⏳ Waiting for VLLM to start (this may take several minutes)..."
        sleep 60
        echo "✅ VLLM setup complete!"
        echo "🌐 VLLM API available at: http://localhost:8000"
        ;;
    3)
        echo "🐳🚀 Setting up both Ollama and VLLM..."
        docker-compose -f docker-compose.ollama.yml up -d
        docker-compose -f docker-compose.vllm.yml up -d
        echo "⏳ Waiting for services to start..."
        sleep 30
        echo "📥 Pulling models for Ollama..."
        docker exec chronoslife-ollama ollama pull llama2
        docker exec chronoslife-ollama ollama pull mistral
        echo "✅ Both services setup complete!"
        ;;
    4)
        echo "🏗️ Setting up full stack with monitoring..."
        docker-compose up -d
        echo "⏳ Waiting for all services to start..."
        sleep 60
        echo "📥 Pulling models..."
        docker exec chronoslife-ai ollama pull llama2
        docker exec chronoslife-ai ollama pull mistral
        echo "✅ Full stack setup complete!"
        echo "🌐 Main app: http://localhost:8080"
        echo "📊 Grafana: http://localhost:3000 (admin/admin)"
        echo "📈 Prometheus: http://localhost:9090"
        ;;
    5)
        echo "🧪 Testing existing setup..."
        echo "Testing Ollama..."
        if curl -f http://localhost:11434/api/tags > /dev/null 2>&1; then
            echo "✅ Ollama is running"
            curl -s http://localhost:11434/api/tags | jq .
        else
            echo "❌ Ollama is not running"
        fi

        echo ""
        echo "Testing VLLM..."
        if curl -f http://localhost:8000/health > /dev/null 2>&1; then
            echo "✅ VLLM is running"
        else
            echo "❌ VLLM is not running"
        fi

        echo ""
        echo "Testing AI connection..."
        go run test_ai.go
        ;;
    6)
        echo "👋 Exiting setup..."
        exit 0
        ;;
    *)
        echo "❌ Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "🎯 Next steps:"
echo "1. Update ai_config.json with your API keys if using cloud services"
echo "2. Run the application: go run chronoslife_ai.go"
echo "3. Test AI predictions using the CLI menu"
echo "4. Monitor logs: docker-compose logs -f"

echo ""
echo "🚀 Setup complete! Happy AI-powered life analytics!"