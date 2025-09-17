# ChronosLife AI Platform - Deployment Guide

## Quick Start
1. Run deployment script: `./deploy-production.sh deploy`
2. Access services:
   - Main App: http://localhost:8080
   - Grafana: http://localhost:3000 (admin/admin)
   - Prometheus: http://localhost:9090

## Services
- **chronoslife-ai**: Main application
- **ollama**: Local LLM server
- **vllm**: High-performance inference (GPU)
- **postgres**: Database
- **redis**: Cache
- **nginx**: Reverse proxy
- **prometheus**: Metrics
- **grafana**: Dashboards

## Commands
- `./deploy-production.sh deploy` - Deploy
- `./deploy-production.sh stop` - Stop services
- `./deploy-production.sh restart` - Restart
- `./deploy-production.sh health` - Health check

## Configuration
- Environment variables: `.env`
- AI config: `ai_config.json`
- Docker: `docker-compose.yml`

## Monitoring
- Grafana dashboards: http://localhost:3000
- Prometheus metrics: http://localhost:9090
- Health check: http://localhost:8080/health

## Scaling
- Development: 1 instance per service
- Production: 3-5 instances
- Large scale: 5+ instances

## Troubleshooting
- View logs: `docker-compose logs -f`
- Check status: `docker-compose ps"
- Restart service: `docker-compose restart <service>`

## Support
- Logs: `docker-compose logs -f"
- Health: `curl http://localhost:8080/health"
- Metrics: `curl http://localhost:8080/metrics`
