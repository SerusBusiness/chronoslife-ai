# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ChronosLife AI Platform** - A revolutionary AI-powered life analytics platform that transforms from a simple age calculator into a comprehensive life intelligence ecosystem. Features include AI-powered predictive analytics, blockchain-verified identity, health tracking, AR/VR experiences, and enterprise wellness solutions.

## 🚀 AGENT MOBILIZATION STATUS: ✅ COMPLETE

### All Technical Agents Successfully Mobilized

**EXECUTED**: `make mobilize-all-agents` - All 7 technical agents mobilized successfully

**Phase 1 Status**: ✅ FOUNDATION & ARCHITECTURE COMPLETED
- **Frontend/UI Agent**: React/Fyne dashboard framework established
- **Backend Developer**: Microservices architecture designed
- **Mobile Developer**: React Native app structure created
- **DevOps Specialist**: Kubernetes deployment configured
- **AI/ML Specialist**: TensorFlow Go integration prepared
- **Blockchain Developer**: Smart contract architecture designed
- **Testing/QA Specialist**: Comprehensive testing strategy defined

### Progress Tracking System
- **Location**: `.progress/` directory with phase tracking logs
- **Phase 1**: All 7 foundation tasks completed ✅
- **Phase 2**: Ready for integration and intelligence
- **Phase 3**: Prepared for scaling and launch

### Coordination Commands
```bash
# Mobilize all agents
make mobilize-all-agents

# Track progress
make track-progress

# Start specific phases
make start-phase-1  # ✅ Completed
make start-phase-2  # Ready to execute
make start-phase-3  # Prepared for launch

# Agent coordination
make agent-sync     # Synchronize all agents
make quality-gate   # Validate quality gates
```

## Agent System Architecture

### Available Agents
Located in `.claude/agents/` directory:

- **lead-architect** (`lead-architect.md`): Overall system architecture, technical vision, agent coordination
- **product-strategy** (`product-strategy.md`): Market analysis, business model innovation, go-to-market strategy  
- **frontend-ui** (`frontend-ui.md`): UI/UX design, responsive interfaces, cross-platform development
- **backend-dev** (`backend-dev.md`): API architecture, microservices, database optimization
- **mobile-dev** (`mobile-dev.md`): iOS/Android apps, cross-platform solutions, app store optimization
- **devops** (`devops.md`): Cloud infrastructure, CI/CD pipelines, deployment automation
- **testing-qa** (`testing-qa.md`): Quality assurance, security testing, performance optimization
- **ai-ml-specialist** (`ai-ml-specialist.md`): AI/ML integration, predictive analytics, model training
- **blockchain-dev** (`blockchain-dev.md`): Blockchain implementation, smart contracts, NFT marketplace
- **enterprise-sales** (`enterprise-sales.md`): B2B sales, corporate wellness programs, partnership development

### Agent Coordination Rules
1. **Parallel Execution**: Multiple agents work concurrently with clear interfaces
2. **Autonomous Operation**: Each agent has defined scope and decision authority
3. **Cross-Agent Communication**: Agents coordinate through shared artifacts and APIs
4. **Dynamic Scaling**: New agents can be added for specialized tasks
5. **Conflict Resolution**: Lead architect resolves technical conflicts, product strategy resolves business conflicts

### When to Use Agents
- **Complex multi-domain tasks** requiring multiple specialties
- **Market research and analysis** needing business and technical insights
- **Architecture decisions** requiring input from multiple technical domains
- **Quality assurance and security** requiring comprehensive testing
- **Enterprise features** needing B2B and B2C coordination
- **AI/ML implementation** requiring specialized data science expertise
- **Blockchain integration** requiring cryptocurrency and smart contract knowledge

### Agent Communication Protocol
- **Shared Documentation**: All agents update relevant documentation sections
- **API Contracts**: Clear API definitions between services
- **Code Reviews**: Cross-agent code review for integration points
- **Regular Sync**: Agents coordinate through shared project status
- **Artifact Sharing**: Database schemas, API specs, UI mockups shared across agents

## Development Workflow

### 1. Task Analysis and Agent Selection
```
Task: Implement AI-powered health analytics
→ Requires: ai-ml-specialist, backend-dev, frontend-ui, testing-qa
→ Parallel execution with API contracts
```

### 2. Agent Mobilization
```bash
# Example: Mobilize AI specialist and backend team
mobilize-agent ai-ml-specialist "Design health prediction models"
mobilize-agent backend-dev "Implement health data API"
mobilize-agent frontend-ui "Create health dashboard UI"
```

### 3. Parallel Development
- **AI Specialist**: Develops ML models, prediction algorithms
- **Backend Dev**: Builds API endpoints, data pipelines
- **Frontend UI**: Creates dashboard, visualization components
- **Testing QA**: Develops test suites, security validation

### 4. Integration and Testing
- Cross-agent integration testing
- End-to-end workflow validation
- Performance and security testing
- User acceptance testing

### 5. Deployment and Monitoring
- Coordinated deployment across all components
- Shared monitoring and alerting
- Post-launch optimization and iteration

## Key Commands

### Development
- `make build` - Build application for current platform
- `make build-all` - Build for all platforms (Linux, Windows, macOS)
- `make run` - Run the application locally
- `make dev` - Start development server with hot reload

### Database Operations
- `make migrate-up` - Run database migrations
- `make migrate-down` - Roll back database migrations
- `make seed-db` - Seed database with sample data
- `make backup-db` - Backup database
- `make restore-db` - Restore database from backup

### AI/ML Operations
- `make train-models` - Train AI prediction models
- `make profile` - Performance profiling with AI models

### Testing and Quality
- `make test` - Run all tests
- `make lint` - Run code linting
- `make security` - Run security scans
- `make benchmark` - Run performance benchmarks

### Deployment
- `make build-docker` - Build Docker image
- `make deploy` - Deploy to production
- `make health-check` - Verify deployment health

### Enterprise Operations
- `make load-test` - Run load testing
- `make monitor` - Start application monitoring
- `make logs` - Analyze application logs

## Architecture Overview

### Core System Components
```
ChronosLife AI Platform
├── AI/ML Engine (TensorFlow Go, ONNX Runtime)
├── Blockchain Layer (Ethereum, Hyperledger Fabric)
├── Cloud Infrastructure (Kubernetes, Serverless)
├── AR/VR Framework (Unity, WebXR)
├── Enterprise API Gateway
├── Mobile Applications (iOS, Android)
└── Web Dashboard (React, Fyne GUI)
```

### Microservices Architecture
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Life Analytics│  │  Predictive AI  │  │  Blockchain ID  │
│     Service     │  │     Service     │  │     Service     │
└─────────────────┘  └─────────────────┘  └─────────────────┘
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Health Data   │  │  Enterprise API │  │  Mobile Backend │
│  Integration   │  │     Gateway      │  │     Service     │
└─────────────────┘  └─────────────────┘  └─────────────────┘
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   AR/VR Life    │  │  Analytics &    │  │  Notification  │
│ Visualization   │  │  Reporting       │  │     Service     │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### Database Schema
- **users**: User profiles and authentication
- **user_profiles**: Extended user information and preferences
- **health_data**: Health metrics and medical records
- **life_goals**: User goals and progress tracking
- **achievements**: Milestone achievements and NFTs
- **blockchain_identities**: Digital identity and verification
- **ai_predictions**: AI-generated insights and predictions
- **enterprise_clients**: Corporate customer management

### Technology Stack
- **Backend**: Go 1.21+, Fyne GUI, gRPC, REST APIs
- **AI/ML**: TensorFlow Go, ONNX Runtime, custom ML models
- **Blockchain**: Ethereum, Hyperledger Fabric, smart contracts
- **Database**: SQLite (development), PostgreSQL (production), Redis (caching)
- **Frontend**: React (web), Fyne (desktop), React Native (mobile)
- **DevOps**: Docker, Kubernetes, GitHub Actions, Prometheus
- **Monitoring**: New Relic, DataDog, custom metrics

## Key Features

### AI-Powered Analytics
- **Life Expectancy Prediction**: ML-based longevity forecasting
- **Health Risk Analysis**: Predictive health risk assessment
- **Career Path Prediction**: AI-powered career guidance
- **Financial Outlook**: Financial planning and forecasting
- **Personalized Recommendations**: AI-driven life optimization

### Blockchain Integration
- **Digital Identity**: Self-sovereign identity management
- **Milestone NFTs**: Achievement tokenization
- **Verified Credentials**: Educational and professional verification
- **Smart Contracts**: Automated milestone verification
- **NFT Marketplace**: Achievement trading and showcase

### Health Integration
- **Wearable Integration**: Apple Watch, Fitbit, Garmin
- **Medical Records**: HIPAA-compliant health data management
- **Real-time Analytics**: Live health monitoring and insights
- **Preventive Care**: AI-powered health recommendations
- **Wellness Scoring**: Comprehensive health assessment

### Enterprise Features
- **Corporate Wellness**: Employee wellness programs
- **HR Integration**: Workforce analytics and insights
- **API Access**: Enterprise-grade API platform
- **Compliance Dashboard**: Regulatory compliance management
- **Custom Reporting**: Business intelligence and analytics

### Social and Sharing
- **Family Networks**: Multi-generational life tracking
- **Milestone Sharing**: Secure achievement sharing
- **Community Features**: User engagement and support
- **Mentoring**: Cross-generational knowledge sharing
- **Life Stories**: Interactive storytelling and memories

## Development Guidelines

### Code Organization
- **Modular Architecture**: Separate concerns with clear boundaries
- **API-First Design**: Define APIs before implementation
- **Database-Driven**: Schema-first database design
- **Test-Driven**: Comprehensive test coverage
- **Documentation-Driven**: Living documentation

### Security Requirements
- **End-to-End Encryption**: All sensitive data encrypted
- **Zero-Trust Architecture**: Verify every request
- **GDPR/CCPA Compliance**: Privacy-first design
- **Regular Security Audits**: Continuous security validation
- **Incident Response Plan**: Security breach procedures

### Performance Standards
- **99.9% Uptime**: High availability requirements
- **<100ms Latency**: Real-time response targets
- **10M+ Users**: Scalability requirements
- **Real-time Processing**: Live analytics and insights
- **Global Deployment**: Multi-region infrastructure

### Quality Assurance
- **Automated Testing**: 90%+ test coverage
- **Code Reviews**: All changes reviewed
- **Performance Testing**: Regular load testing
- **Security Testing**: Continuous security validation
- **User Testing**: Regular user feedback sessions

## Agent-Specific Guidelines

### Lead Architect
- Define system architecture and technical roadmap
- Coordinate between technical agents
- Resolve technical conflicts and decisions
- Ensure system scalability and maintainability
- Drive technical innovation and best practices

### Product Strategy
- Define market positioning and business model
- Analyze competitors and market opportunities
- Develop go-to-market strategy
- Create pricing and monetization strategy
- Drive user acquisition and retention

### Frontend UI
- Design intuitive and responsive user interfaces
- Implement cross-platform compatibility
- Create accessible and inclusive designs
- Optimize user experience and engagement
- Ensure design consistency across platforms

### Backend Development
- Design scalable and secure APIs
- Implement efficient data processing
- Ensure database performance and reliability
- Create robust error handling and logging
- Implement security best practices

### Mobile Development
- Develop native iOS and Android applications
- Implement cross-platform compatibility
- Optimize for mobile performance and battery life
- Integrate with device hardware and sensors
- Ensure app store compliance and optimization

### DevOps
- Design and manage cloud infrastructure
- Implement CI/CD pipelines
- Ensure deployment reliability and scalability
- Monitor system performance and health
- Manage security and compliance

### Testing QA
- Develop comprehensive test suites
- Implement security testing and validation
- Ensure performance and reliability
- Validate user experience and accessibility
- Drive quality improvements

### AI/ML Specialist
- Develop predictive analytics models
- Implement machine learning algorithms
- Ensure model accuracy and performance
- Integrate AI capabilities into applications
- Drive AI innovation and research

### Blockchain Developer
- Design and implement blockchain solutions
- Develop smart contracts and DApps
- Ensure blockchain security and performance
- Integrate blockchain with traditional systems
- Drive blockchain innovation and adoption

### Enterprise Sales
- Develop B2B sales strategy
- Build corporate partnerships
- Create enterprise pricing models
- Drive customer acquisition and retention
- Ensure customer success and satisfaction

## Project Status

### Current Phase: MVP Development (Week 1-2)
- ✅ Revolutionary vision and strategy defined
- ✅ Market analysis and business model completed
- ✅ Technical architecture designed
- 🔄 Core platform development in progress
- ⏳ AI/ML model training and integration
- ⏳ Enterprise API development
- ⏳ Mobile application development
- ⏳ Testing and quality assurance

### Next Phase: Beta Launch (Week 3-4)
- Private beta with enterprise customers
- User feedback collection and iteration
- Performance optimization and scaling
- Security audit and compliance validation
- Documentation and training materials

### Future Roadmap
- **Phase 1** (Months 1-3): Core AI analytics and blockchain identity
- **Phase 2** (Months 4-6): Enterprise wellness and mobile apps
- **Phase 3** (Months 7-9): AR/VR experiences and advanced AI
- **Phase 4** (Months 10-12): Global expansion and ecosystem development

## Getting Started

### Prerequisites
- Go 1.21 or higher
- Docker and Docker Compose
- Kubernetes cluster (for production)
- AWS/Azure/GCP account (for cloud deployment)

### Quick Start
```bash
# Clone repository
git clone <repository-url>
cd chronoslife-ai

# Install dependencies
make deps

# Run development server
make dev

# Run tests
make test

# Build application
make build
```

### Development Setup
```bash
# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Initialize database
make migrate-up
make seed-db

# Start development services
docker-compose up -d

# Run AI model training (optional)
make train-models
```

## Communication and Collaboration

### Project Communication
- **Slack**: #chronoslife-dev, #chronoslife-ai, #chronoslife-ops
- **GitHub Issues**: Bug reports, feature requests, tasks
- **Confluence**: Documentation, specifications, meeting notes
- **Jira**: Project management and tracking

### Agent Coordination
- **Daily Standups**: 15-minute sync for all active agents
- **Weekly Planning**: Monday planning sessions for roadmap alignment
- **Technical Reviews**: Friday code and architecture reviews
- **Retrospectives**: Monthly process improvement sessions

### Decision Making
- **Technical Decisions**: Lead architect has final say
- **Business Decisions**: Product strategy has final say
- **Design Decisions**: Frontend UI has final say
- **Security Decisions**: DevOps and testing QA collaborate

This project represents a revolutionary transformation from a simple age calculator to a comprehensive AI-powered life analytics platform. The agent-based development approach enables parallel execution of complex, multi-domain tasks while maintaining coordination and quality standards.