module chronoslife-ai

go 1.21

require (
	fyne.io/fyne/v2 v2.4.3
	github.com/mattn/go-sqlite3 v1.14.17
	
	// Core API Gateway and Microservices
	github.com/gin-gonic/gin v1.9.1
	github.com/grpc-ecosystem/grpc-gateway/v2 v2.18.0
	google.golang.org/grpc v1.58.3
	google.golang.org/protobuf v1.31.0
	
	// Database and Caching
	github.com/lib/pq v1.10.9
	github.com/go-redis/redis/v8 v8.11.5
	github.com/go-sql-driver/mysql v1.7.1
	gorm.io/gorm v1.25.4
	gorm.io/driver/postgres v1.5.2
	gorm.io/driver/sqlite v1.5.4
	
	// Message Queue and Real-time Processing
	github.com/confluentinc/confluent-kafka-go/v2 v2.2.0
	github.com/streadway/amqp v1.1.0
	github.com/nats-io/nats.go v1.30.0
	
	// Authentication and Security
	github.com/golang-jwt/jwt/v4 v4.5.0
	github.com/coreos/go-oidc/v3 v3.8.0
	github.com/ory/ladon v1.2.0
	github.com/go-ozzo/ozzo-validation/v4 v4.3.0
	golang.org/x/oauth2 v0.15.0
	
	// Configuration and Environment Management
	github.com/spf13/viper v1.17.0
	github.com/spf13/cobra v1.8.0
	
	// Monitoring and Observability
	github.com/prometheus/client_golang v1.16.0
	github.com/sirupsen/logrus v1.9.3
	github.com/newrelic/go-agent/v3 v3.24.0
	github.com/DataDog/datadog-go v4.8.3+incompatible
	go.uber.org/zap v1.26.0
	
	// Service Discovery and Load Balancing
	github.com/hashicorp/consul/api v1.25.1
	
	// Testing and Quality Assurance
	github.com/stretchr/testify v1.8.4
	github.com/golang/mock v1.6.0
	github.com/cosmtrek/air v1.48.0
	github.com/swaggo/swag v1.16.2
	github.com/swaggo/files v1.0.1
	github.com/swaggo/gin-swagger v1.6.0
	
	// AI/ML Integration (simplified)
	github.com/onsi/ginkgo v1.16.5
	github.com/onsi/gomega v1.27.10
	
	// Blockchain Integration (simplified for demo)
	
	// Data Processing
	github.com/go-gota/gota v0.10.0
	
	// HTTP Client and Utilities
	github.com/go-resty/resty/v2 v2.9.1
)