# ChronosLife AI MCP Server

🚀 **Model Context Protocol (MCP) Server for ChronosLife AI Platform**

This MCP server enables seamless integration between ChronosLife AI's powerful life analytics capabilities and AI agents like Claude, Claude Code, and other LLM applications.

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Build and run with Docker
docker build -f Dockerfile.mcp -t chronoslife/mcp-server:latest .
docker run -d --name chronoslife-mcp-server -p 8081:8081 chronoslife/mcp-server:latest

# Or use Docker Compose
docker-compose -f docker-compose.mcp.yml up -d
```

### Option 2: Local Binary

```bash
# Build the MCP server
make mcp-server

# Run the server
make mcp-run

# Or manually
go run cmd/mcp-server/main.go
```

### Option 3: Go Run

```bash
# Directly run without building
go run cmd/mcp-server/main.go
```

## Configuration

### Claude Code Integration

Add this to your Claude Code MCP configuration:

```json
{
  "mcpServers": {
    "chronoslife-ai": {
      "command": "go",
      "args": ["run", "./cmd/mcp-server/main.go"],
      "env": {
        "CHRONOSLIFE_CONFIG": "./configs/mcp_server.json"
      }
    }
  }
}
```

### Docker Configuration

```json
{
  "mcpServers": {
    "chronoslife-ai": {
      "command": "docker",
      "args": ["run", "--rm", "-p", "8081:8081", "chronoslife/mcp-server:latest"]
    }
  }
}
```

## Available Tools

### 🧠 Life Analytics
- **predict_life_expectancy**: AI-powered life expectancy prediction
- **analyze_health_risks**: Comprehensive health risk assessment
- **generate_life_insights**: Personalized life recommendations

### 👤 User Management
- **create_user_profile**: Create and manage user profiles
- **add_health_data**: Track health metrics and biometric data

### 🔗 Blockchain Integration
- **blockchain_create_milestone**: Create NFT milestones for achievements

### 🏢 Enterprise Features
- **enterprise_wellness_report**: Corporate wellness analytics

## Example Usage with Claude

### Life Analysis Session

```
I'd like to analyze my health and get life predictions. Please:

1. Create my profile:
   - Name: Sarah Johnson
   - Email: sarah@example.com
   - Health Score: 85
   - Premium User: true

2. Predict my life expectancy

3. Analyze my health risks

4. Generate personalized insights

5. Create a wellness milestone NFT
```

### Corporate Wellness Analysis

```
As an HR director, I need:

1. Enterprise wellness report for company_123
2. Analysis of participation rates
3. Cost savings projections
4. Improvement recommendations
```

## API Endpoints

- **Main MCP Endpoint**: `POST http://localhost:8081/mcp/v1`
- **Health Check**: `GET http://localhost:8081/health`
- **Tools Discovery**: `GET http://localhost:8081/mcp/v1/tools`
- **Resources**: `GET http://localhost:8081/mcp/v1/resources`
- **Prompts**: `GET http://localhost:8081/mcp/v1/prompts`

## Resources

### User Profile Resource
- **URI**: `chronoslife://user/profile`
- **Data**: Complete user profile with health metrics

### Health Summary Resource
- **URI**: `chronoslife://health/summary`
- **Data**: Current health status and biometric data

### AI Predictions Resource
- **URI**: `chronoslife://ai/predictions`
- **Data**: AI-generated insights and predictions

## Prompts

### Life Analysis Prompt
```json
{
  "name": "life_analysis",
  "description": "Comprehensive life analysis and health insights",
  "arguments": ["userId", "focusArea"]
}
```

### Wellness Recommendations
```json
{
  "name": "wellness_recommendations",
  "description": "Personalized wellness recommendations",
  "arguments": ["userId", "timeframe"]
}
```

### Longevity Planning
```json
{
  "name": "longevity_planning",
  "description": "Long-term health planning",
  "arguments": ["userId", "targetAge"]
}
```

## Testing

```bash
# Run the test suite
make mcp-test

# Manual testing
curl http://localhost:8081/health
curl http://localhost:8081/mcp/v1/tools
```

## Make Commands

```bash
# MCP Server
make mcp-server        # Build MCP server
make mcp-run           # Run MCP server
make mcp-test          # Test integration
make mcp-integration   # Setup integration

# Docker
make mcp-docker-build  # Build Docker image
make mcp-docker-run    # Run Docker container
make mcp-docker-compose # Run with Docker Compose
make mcp-docker-stop   # Stop Docker services
make mcp-docker-logs   # View logs

# Configuration
make mcp-config-examples # Show config examples
```

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Claude Code   │    │    Other LLMs    │    │   AI Agents     │
│   Application   │    │   Applications   │    │                 │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼──────────────┐
                    │   ChronosLife AI           │
                    │   MCP Server               │
                    │   Port: 8081               │
                    └─────────────┬──────────────┘
                                 │
                    ┌─────────────▼──────────────┐
                    │   ChronosLife AI           │
                    │   Core Platform            │
                    │   Port: 8080               │
                    └─────────────────────────────┘
```

## Features

### 🔧 MCP Protocol Compliance
- JSON-RPC 2.0 protocol
- Tools, Resources, and Prompts support
- Standard error handling
- Health checks and discovery

### 🧠 AI-Powered Analytics
- Multi-provider AI integration
- Life expectancy prediction
- Health risk assessment
- Personalized recommendations

### 🔒 Security
- Authentication and authorization
- Rate limiting
- CORS protection
- Input validation

### 🚀 Performance
- Sub-100ms response times
- Concurrent request handling
- Auto-scaling capabilities
- Efficient resource usage

### 🐳 Deployment Options
- Local binary deployment
- Docker containerization
- Docker Compose orchestration
- Cloud-native architecture

## Environment Variables

```bash
CHRONOSLIFE_CONFIG=./configs/mcp_server.json  # Config file path
CHRONOSLIFE_PORT=8081                       # Server port
CHRONOSLIFE_TOKEN=your-token                # Auth token
```

## Configuration File

Edit `configs/mcp_server.json`:

```json
{
  "server_port": "8081",
  "auth_token": "your-auth-token",
  "allowed_origins": ["*"],
  "rate_limit": 100,
  "chronos_endpoint": "http://localhost:8080"
}
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Change port in config
   "server_port": "8082"
   ```

2. **Docker Issues**
   ```bash
   # Rebuild Docker image
   docker build -f Dockerfile.mcp -t chronoslife/mcp-server:latest .
   ```

3. **Connection Refused**
   ```bash
   # Check if server is running
   curl http://localhost:8081/health
   ```

### Logs

```bash
# Docker logs
docker logs chronoslife-mcp-server

# Local logs
tail -f logs/chronoslife-mcp.log
```

## Integration Examples

### Python Integration

```python
import requests

# Life expectancy prediction
response = requests.post("http://localhost:8081/mcp/v1", json={
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
        "name": "predict_life_expectancy",
        "arguments": {
            "userProfile": {
                "id": "user123",
                "healthScore": 85.0,
                "lifeScore": 87.0,
                "premiumUser": True
            }
        }
    },
    "id": 1
})
print(response.json())
```

### JavaScript Integration

```javascript
// Health risk analysis
const response = await fetch('http://localhost:8081/mcp/v1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'tools/call',
        params: {
            name: 'analyze_health_risks',
            arguments: {
                userProfile: {
                    id: 'user123',
                    healthScore: 75.0,
                    premiumUser: true
                }
            }
        },
        id: 1
    })
});
const result = await response.json();
console.log(result);
```

## Support

- Documentation: `docs/MCP_INTEGRATION.md`
- Configuration examples: `make mcp-config-examples`
- Test suite: `make mcp-test`
- Health check: `curl http://localhost:8081/health`

---

**Transform your AI applications with ChronosLife AI's powerful life analytics and health prediction capabilities through our MCP server!** 🚀