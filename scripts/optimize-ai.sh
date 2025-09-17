#!/bin/bash

# ChronosLife AI Platform - AI Services Optimization Script

set -e

echo "🤖 Optimizing AI Services for ChronosLife Platform"
echo "================================================="

# Check GPU availability
if nvidia-smi &> /dev/null; then
    echo "✅ GPU detected - Optimizing for GPU acceleration"
    GPU_AVAILABLE=true
else
    echo "⚠️  No GPU detected - Using CPU mode"
    GPU_AVAILABLE=false
fi

# Optimize Ollama configuration
echo "🔧 Optimizing Ollama configuration..."
cat > ollama-config.json << EOF
{
    "keep_alive": "5m",
    "num_parallel": 4,
    "num_ctx": 4096,
    "num_batch": 512,
    "mmap": true,
    "f16_kv": true,
    "log_messages": false,
    "verbose": false
}
EOF

# Optimize VLLM configuration
echo "🚀 Optimizing VLLM configuration..."
cat > vllm-config.json << EOF
{
    "model": "mistralai/Mistral-7B-Instruct-v0.2",
    "tokenizer": "mistralai/Mistral-7B-Instruct-v0.2",
    "quantization": "awq",
    "tensor_parallel_size": 1,
    "pipeline_parallel_size": 1,
    "dtype": "float16",
    "gpu_memory_utilization": 0.9,
    "max_num_batched_tokens": 8192,
    "max_num_seqs": 256,
    "max_model_len": 4096,
    "block_size": 16,
    "swap_space": 4,
    "disable_log_requests": false,
    "max_log_len": 100
}
EOF

# Setup model caching
echo "💾 Setting up model caching..."
mkdir -p cache/models cache/outputs
cat > redis-cache.conf << EOF
maxmemory 2gb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
timeout 300
tcp-keepalive 60
EOF

# Create monitoring script
echo "📊 Setting up monitoring..."
cat > monitor-ai.sh << 'EOF'
#!/bin/bash

echo "📈 AI Services Status"
echo "===================="

# Check Ollama
if curl -f http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✅ Ollama: Running"
else
    echo "❌ Ollama: Not running"
fi

# Check VLLM
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ VLLM: Running"
else
    echo "❌ VLLM: Not running"
fi

# Check GPU
if nvidia-smi &> /dev/null; then
    echo "🎮 GPU: Available"
else
    echo "🎮 GPU: Not available"
fi
EOF

chmod +x monitor-ai.sh

echo "✅ AI Services Optimization Complete!"
echo ""
echo "📋 Files Created:"
echo "- ollama-config.json"
echo "- vllm-config.json"
echo "- redis-cache.conf"
echo "- monitor-ai.sh"
echo ""
echo "🚀 Next Steps:"
echo "1. Start services: docker-compose up -d"
echo "2. Monitor: ./monitor-ai.sh"
echo "3. View logs: docker-compose logs -f"
