package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-resty/resty/v2"
	"github.com/spf13/viper"
)

// MCP Server Structure
type MCPServer struct {
	config     *MCPConfig
	httpClient *resty.Client
	chronosAI  *ChronosLifeAI
}

// MCP Configuration
type MCPConfig struct {
	ServerPort       string            `mapstructure:"server_port"`
	AuthToken        string            `mapstructure:"auth_token"`
	AllowedOrigins   []string          `mapstructure:"allowed_origins"`
	RateLimit        int               `mapstructure:"rate_limit"`
	ChronosEndpoint  string            `mapstructure:"chronos_endpoint"`
	Metadata         map[string]string `mapstructure:"metadata"`
}

// MCP Request/Response Structures
type MCPRequest struct {
	JSONRPC string      `json:"jsonrpc"`
	Method  string      `json:"method"`
	Params  interface{} `json:"params"`
	ID      interface{} `json:"id"`
}

type MCPResponse struct {
	JSONRPC string      `json:"jsonrpc"`
	Result  interface{} `json:"result,omitempty"`
	Error   *MCPError   `json:"error,omitempty"`
	ID      interface{} `json:"id"`
}

type MCPError struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

// MCP Tool Definition
type MCPTool struct {
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	InputSchema map[string]interface{} `json:"inputSchema"`
}

// MCP Resource Definition
type MCPResource struct {
	URI         string                 `json:"uri"`
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	MimeType    string                 `json:"mimeType"`
}

// MCP Prompt Definition
type MCPPrompt struct {
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	Arguments   []PromptArgument      `json:"arguments"`
}

type PromptArgument struct {
	Name        string      `json:"name"`
	Description string      `json:"description"`
	Required    bool        `json:"required"`
	Type        string      `json:"type"`
	Default     interface{} `json:"default,omitempty"`
}

// ChronosLife AI Integration
type ChronosLifeAI struct {
	BaseURL    string
	AuthToken  string
	HTTPClient *resty.Client
}

// User Profile Structure
type UserProfile struct {
	ID           string    `json:"id"`
	FirstName    string    `json:"firstName"`
	LastName     string    `json:"lastName"`
	BirthDate    time.Time `json:"birthDate"`
	Email        string    `json:"email"`
	HealthScore  float64   `json:"healthScore"`
	LifeScore    float64   `json:"lifeScore"`
	PremiumUser  bool      `json:"premiumUser"`
	EnterpriseID string    `json:"enterpriseId,omitempty"`
}

// Health Data Structure
type HealthData struct {
	ID           string    `json:"id"`
	UserID       string    `json:"userId"`
	HeartRate    int       `json:"heartRate"`
	Steps        int       `json:"steps"`
	SleepHours   float64   `json:"sleepHours"`
	Weight       float64   `json:"weight"`
	RecordedAt   time.Time `json:"recordedAt"`
	DeviceSource string    `json:"deviceSource"`
}

// AI Prediction Request
type AIPredictionRequest struct {
	UserProfile  UserProfile  `json:"userProfile"`
	HealthData   []HealthData `json:"healthData,omitempty"`
	PredictionType string     `json:"predictionType"`
}

// AI Prediction Response
type AIPredictionResponse struct {
	LifeExpectancy float64            `json:"lifeExpectancy,omitempty"`
	HealthRisks    map[string]float64 `json:"healthRisks,omitempty"`
	Insights       []string          `json:"insights,omitempty"`
	Confidence     float64           `json:"confidence"`
}

func NewMCPServer(configPath string) (*MCPServer, error) {
	// Load configuration
	viper.SetConfigFile(configPath)
	if err := viper.ReadInConfig(); err != nil {
		return nil, fmt.Errorf("failed to read config file: %w", err)
	}

	var config MCPConfig
	if err := viper.Unmarshal(&config); err != nil {
		return nil, fmt.Errorf("failed to unmarshal config: %w", err)
	}

	// Initialize HTTP client
	httpClient := resty.New().
		SetTimeout(30 * time.Second).
		SetRetryCount(3).
		AddRetryCondition(func(r *resty.Response, err error) bool {
			return r.StatusCode() >= 500 || err != nil
		})

	// Initialize ChronosLife AI client
	chronosAI := &ChronosLifeAI{
		BaseURL:    config.ChronosEndpoint,
		AuthToken:  config.AuthToken,
		HTTPClient: httpClient,
	}

	return &MCPServer{
		config:     &config,
		httpClient: httpClient,
		chronosAI:  chronosAI,
	}, nil
}

// MCP Server Endpoints
func (s *MCPServer) setupRoutes() *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery(), s.corsMiddleware(), s.rateLimitMiddleware())

	// MCP Protocol endpoints
	r.POST("/mcp/v1", s.handleMCPRequest)

	// Health check
	r.GET("/health", s.healthCheck)

	// MCP Discovery endpoints
	r.GET("/mcp/v1/tools", s.listTools)
	r.GET("/mcp/v1/resources", s.listResources)
	r.GET("/mcp/v1/prompts", s.listPrompts)

	return r
}

func (s *MCPServer) handleMCPRequest(c *gin.Context) {
	var req MCPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32700,
				Message: "Parse error",
			},
			ID: nil,
		})
		return
	}

	// Handle different MCP methods
	switch req.Method {
	case "tools/call":
		s.handleToolCall(c, req)
	case "resources/read":
		s.handleResourceRead(c, req)
	case "prompts/get":
		s.handlePromptGet(c, req)
	default:
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32601,
				Message: "Method not found",
			},
			ID: req.ID,
		})
	}
}

// Tool Call Handlers
func (s *MCPServer) handleToolCall(c *gin.Context, req MCPRequest) {
	params, ok := req.Params.(map[string]interface{})
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Invalid params",
			},
			ID: req.ID,
		})
		return
	}

	toolName, ok := params["name"].(string)
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Tool name required",
			},
			ID: req.ID,
		})
		return
	}

	arguments, ok := params["arguments"].(map[string]interface{})
	if !ok {
		arguments = make(map[string]interface{})
	}

	var result interface{}
	var err error

	switch toolName {
	case "predict_life_expectancy":
		result, err = s.predictLifeExpectancy(arguments)
	case "analyze_health_risks":
		result, err = s.analyzeHealthRisks(arguments)
	case "generate_life_insights":
		result, err = s.generateLifeInsights(arguments)
	case "create_user_profile":
		result, err = s.createUserProfile(arguments)
	case "add_health_data":
		result, err = s.addHealthData(arguments)
	case "blockchain_create_milestone":
		result, err = s.blockchainCreateMilestone(arguments)
	case "enterprise_wellness_report":
		result, err = s.enterpriseWellnessReport(arguments)
	default:
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32601,
				Message: "Unknown tool",
			},
			ID: req.ID,
		})
		return
	}

	if err != nil {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32603,
				Message: err.Error(),
			},
			ID: req.ID,
		})
		return
	}

	c.JSON(http.StatusOK, MCPResponse{
		JSONRPC: "2.0",
		Result:  result,
		ID:      req.ID,
	})
}

// ChronosLife AI Tool Implementations
func (s *MCPServer) predictLifeExpectancy(args map[string]interface{}) (interface{}, error) {
	userProfile, err := s.parseUserProfile(args)
	if err != nil {
		return nil, err
	}

	// Simulate AI prediction (in real implementation, this would call the actual AI service)
	prediction := AIPredictionResponse{
		LifeExpectancy: 85.3 + (userProfile.HealthScore-75)*0.2,
		Confidence:     0.94,
	}

	return map[string]interface{}{
		"lifeExpectancy": prediction.LifeExpectancy,
		"confidence":     prediction.Confidence,
		"units":          "years",
		"timestamp":      time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) analyzeHealthRisks(args map[string]interface{}) (interface{}, error) {
	userProfile, err := s.parseUserProfile(args)
	if err != nil {
		return nil, err
	}

	// Simulate health risk analysis
	risks := map[string]float64{
		"cardiovascular": 0.15 * (2.0 - userProfile.HealthScore/100),
		"diabetes":       0.08 * (2.0 - userProfile.HealthScore/100),
		"neurological":   0.03 * (2.0 - userProfile.HealthScore/100),
		"respiratory":    0.06 * (2.0 - userProfile.HealthScore/100),
	}

	return map[string]interface{}{
		"healthRisks": risks,
		"overallRisk": (risks["cardiovascular"] + risks["diabetes"] + risks["neurological"] + risks["respiratory"]) / 4.0,
		"timestamp":   time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) generateLifeInsights(args map[string]interface{}) (interface{}, error) {
	userProfile, err := s.parseUserProfile(args)
	if err != nil {
		return nil, err
	}

	// Generate AI-powered insights
	insights := []string{
		fmt.Sprintf("Your current health optimization score is %.1f%%", userProfile.HealthScore),
		fmt.Sprintf("Based on your profile, consider focusing on %s", s.getPrimaryHealthFocus(userProfile)),
		"Regular exercise and balanced nutrition can improve life expectancy by 5-10 years",
		fmt.Sprintf("Your premium status gives you access to advanced AI health analytics"),
	}

	return map[string]interface{}{
		"insights":   insights,
		"categories": []string{"health", "lifestyle", "longevity", "wellness"},
		"timestamp":  time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) createUserProfile(args map[string]interface{}) (interface{}, error) {
	profile, err := s.parseUserProfile(args)
	if err != nil {
		return nil, err
	}

	// In a real implementation, this would save to database
	return map[string]interface{}{
		"userId":      profile.ID,
		"status":      "created",
		"healthScore": profile.HealthScore,
		"premiumUser": profile.PremiumUser,
		"timestamp":   time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) addHealthData(args map[string]interface{}) (interface{}, error) {
	healthData, err := s.parseHealthData(args)
	if err != nil {
		return nil, err
	}

	// In a real implementation, this would save to database
	return map[string]interface{}{
		"dataId":     healthData.ID,
		"userId":     healthData.UserID,
		"status":     "recorded",
		"metrics": map[string]interface{}{
			"heartRate": healthData.HeartRate,
			"steps":     healthData.Steps,
			"sleepHours": healthData.SleepHours,
			"weight":    healthData.Weight,
		},
		"timestamp": time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) blockchainCreateMilestone(args map[string]interface{}) (interface{}, error) {
	userID, ok := args["userId"].(string)
	if !ok {
		return nil, fmt.Errorf("userId required")
	}

	milestone, ok := args["milestone"].(string)
	if !ok {
		return nil, fmt.Errorf("milestone required")
	}

	// Simulate blockchain NFT creation
	tokenID := fmt.Sprintf("CL_%s_%d", userID, time.Now().Unix())
	value := 50.0 + float64(len(milestone))*10.0

	return map[string]interface{}{
		"tokenId":    tokenID,
		"milestone":  milestone,
		"value":      value,
		"currency":   "USD",
		"blockchain": "ChronosLife Chain",
		"timestamp":  time.Now().Format(time.RFC3339),
	}, nil
}

func (s *MCPServer) enterpriseWellnessReport(args map[string]interface{}) (interface{}, error) {
	enterpriseID, ok := args["enterpriseId"].(string)
	if !ok {
		return nil, fmt.Errorf("enterpriseId required")
	}

	// Simulate enterprise wellness report
	return map[string]interface{}{
		"enterpriseId": enterpriseID,
		"totalEmployees": 1000,
		"participationRate": 87.5,
		"averageHealthScore": 73.2,
		"costSavings": 1250000,
		"programEffectiveness": 92.3,
		"recommendations": []string{
			"Increase mental health support",
			"Expand fitness programs",
			"Implement stress management workshops",
		},
		"timestamp": time.Now().Format(time.RFC3339),
	}, nil
}

// Resource Read Handler
func (s *MCPServer) handleResourceRead(c *gin.Context, req MCPRequest) {
	params, ok := req.Params.(map[string]interface{})
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Invalid params",
			},
			ID: req.ID,
		})
		return
	}

	uri, ok := params["uri"].(string)
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "URI required",
			},
			ID: req.ID,
		})
		return
	}

	// Handle different resource URIs
	var content interface{}
	var mimeType string

	switch uri {
	case "chronoslife://user/profile":
		content = map[string]interface{}{
			"id":          "user_123",
			"name":        "Demo User",
			"healthScore": 87.2,
			"lifeScore":   85.3,
			"premiumUser": true,
		}
		mimeType = "application/json"
	case "chronoslife://health/summary":
		content = map[string]interface{}{
			"heartRate":    72,
			"steps":        8432,
			"sleepHours":   7.5,
			"weight":       70.5,
			"lastUpdated":  time.Now().Format(time.RFC3339),
		}
		mimeType = "application/json"
	default:
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Resource not found",
			},
			ID: req.ID,
		})
		return
	}

	c.JSON(http.StatusOK, MCPResponse{
		JSONRPC: "2.0",
		Result: map[string]interface{}{
			"contents": []map[string]interface{}{
				{
					"uri":      uri,
					"mimeType": mimeType,
					"text":     fmt.Sprintf("%v", content),
				},
			},
		},
		ID: req.ID,
	})
}

// Prompt Get Handler
func (s *MCPServer) handlePromptGet(c *gin.Context, req MCPRequest) {
	params, ok := req.Params.(map[string]interface{})
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Invalid params",
			},
			ID: req.ID,
		})
		return
	}

	name, ok := params["name"].(string)
	if !ok {
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Prompt name required",
			},
			ID: req.ID,
		})
		return
	}

	arguments, ok := params["arguments"].(map[string]interface{})
	if !ok {
		arguments = make(map[string]interface{})
	}

	var description string
	var messages []map[string]interface{}

	switch name {
	case "life_analysis":
		description = "Comprehensive life analysis and health insights"
		messages = s.generateLifeAnalysisPrompt(arguments)
	case "wellness_recommendations":
		description = "Personalized wellness and lifestyle recommendations"
		messages = s.generateWellnessRecommendationsPrompt(arguments)
	case "longevity_planning":
		description = "Long-term health and longevity planning"
		messages = s.generateLongevityPlanningPrompt(arguments)
	default:
		c.JSON(http.StatusOK, MCPResponse{
			JSONRPC: "2.0",
			Error: &MCPError{
				Code:    -32602,
				Message: "Prompt not found",
			},
			ID: req.ID,
		})
		return
	}

	c.JSON(http.StatusOK, MCPResponse{
		JSONRPC: "2.0",
		Result: map[string]interface{}{
			"description": description,
			"messages":    messages,
		},
		ID: req.ID,
	})
}

// Discovery Endpoints
func (s *MCPServer) listTools(c *gin.Context) {
	tools := []MCPTool{
		{
			Name:        "predict_life_expectancy",
			Description: "Predict life expectancy based on user profile and health data",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"userProfile": map[string]interface{}{
						"type": "object",
						"properties": map[string]interface{}{
							"id":           map[string]interface{}{"type": "string"},
							"healthScore":  map[string]interface{}{"type": "number"},
							"lifeScore":    map[string]interface{}{"type": "number"},
							"premiumUser":  map[string]interface{}{"type": "boolean"},
						},
						"required": []string{"id", "healthScore", "lifeScore"},
					},
				},
				"required": []string{"userProfile"},
			},
		},
		{
			Name:        "analyze_health_risks",
			Description: "Analyze health risks and provide risk assessment",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"userProfile": map[string]interface{}{
						"type": "object",
						"properties": map[string]interface{}{
							"id":           map[string]interface{}{"type": "string"},
							"healthScore":  map[string]interface{}{"type": "number"},
							"premiumUser":  map[string]interface{}{"type": "boolean"},
						},
						"required": []string{"id", "healthScore"},
					},
				},
				"required": []string{"userProfile"},
			},
		},
		{
			Name:        "generate_life_insights",
			Description: "Generate AI-powered life insights and recommendations",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"userProfile": map[string]interface{}{
						"type": "object",
						"properties": map[string]interface{}{
							"id":           map[string]interface{}{"type": "string"},
							"healthScore":  map[string]interface{}{"type": "number"},
							"premiumUser":  map[string]interface{}{"type": "boolean"},
						},
						"required": []string{"id", "healthScore"},
					},
				},
				"required": []string{"userProfile"},
			},
		},
		{
			Name:        "create_user_profile",
			Description: "Create a new user profile in the ChronosLife AI system",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"id":           map[string]interface{}{"type": "string"},
					"firstName":    map[string]interface{}{"type": "string"},
					"lastName":     map[string]interface{}{"type": "string"},
					"email":        map[string]interface{}{"type": "string"},
					"healthScore":  map[string]interface{}{"type": "number"},
					"lifeScore":    map[string]interface{}{"type": "number"},
					"premiumUser":  map[string]interface{}{"type": "boolean"},
				},
				"required": []string{"id", "firstName", "email", "healthScore", "lifeScore"},
			},
		},
		{
			Name:        "add_health_data",
			Description: "Add health data metrics for a user",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"userId":       map[string]interface{}{"type": "string"},
					"heartRate":    map[string]interface{}{"type": "integer"},
					"steps":        map[string]interface{}{"type": "integer"},
					"sleepHours":   map[string]interface{}{"type": "number"},
					"weight":       map[string]interface{}{"type": "number"},
					"deviceSource": map[string]interface{}{"type": "string"},
				},
				"required": []string{"userId", "heartRate", "steps", "sleepHours", "weight"},
			},
		},
		{
			Name:        "blockchain_create_milestone",
			Description: "Create a blockchain milestone NFT for achievements",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"userId":    map[string]interface{}{"type": "string"},
					"milestone": map[string]interface{}{"type": "string"},
				},
				"required": []string{"userId", "milestone"},
			},
		},
		{
			Name:        "enterprise_wellness_report",
			Description: "Generate enterprise wellness program reports",
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"enterpriseId": map[string]interface{}{"type": "string"},
				},
				"required": []string{"enterpriseId"},
			},
		},
	}

	c.JSON(http.StatusOK, tools)
}

func (s *MCPServer) listResources(c *gin.Context) {
	resources := []MCPResource{
		{
			URI:         "chronoslife://user/profile",
			Name:        "User Profile",
			Description: "Complete user profile with health and life metrics",
			MimeType:    "application/json",
		},
		{
			URI:         "chronoslife://health/summary",
			Name:        "Health Summary",
			Description: "Current health metrics and summary",
			MimeType:    "application/json",
		},
		{
			URI:         "chronoslife://ai/predictions",
			Name:        "AI Predictions",
			Description: "AI-powered predictions and insights",
			MimeType:    "application/json",
		},
	}

	c.JSON(http.StatusOK, resources)
}

func (s *MCPServer) listPrompts(c *gin.Context) {
	prompts := []MCPPrompt{
		{
			Name:        "life_analysis",
			Description: "Comprehensive life analysis and health insights",
			Arguments: []PromptArgument{
				{
					Name:        "userId",
					Description: "User ID for analysis",
					Required:    true,
					Type:        "string",
				},
				{
					Name:        "focusArea",
					Description: "Area of focus (health, career, relationships)",
					Required:    false,
					Type:        "string",
					Default:     "health",
				},
			},
		},
		{
			Name:        "wellness_recommendations",
			Description: "Personalized wellness and lifestyle recommendations",
			Arguments: []PromptArgument{
				{
					Name:        "userId",
					Description: "User ID for recommendations",
					Required:    true,
					Type:        "string",
				},
				{
					Name:        "timeframe",
					Description: "Timeframe for recommendations (week, month, year)",
					Required:    false,
					Type:        "string",
					Default:     "month",
				},
			},
		},
		{
			Name:        "longevity_planning",
			Description: "Long-term health and longevity planning",
			Arguments: []PromptArgument{
				{
					Name:        "userId",
					Description: "User ID for longevity planning",
					Required:    true,
					Type:        "string",
				},
				{
					Name:        "targetAge",
					Description: "Target age for longevity planning",
					Required:    false,
					Type:        "integer",
					Default:     90,
				},
			},
		},
	}

	c.JSON(http.StatusOK, prompts)
}

// Helper Functions
func (s *MCPServer) parseUserProfile(args map[string]interface{}) (*UserProfile, error) {
	profileMap, ok := args["userProfile"].(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("userProfile required and must be an object")
	}

	profile := &UserProfile{
		ID:          s.getStringField(profileMap, "id"),
		FirstName:   s.getStringField(profileMap, "firstName"),
		LastName:    s.getStringField(profileMap, "lastName"),
		Email:       s.getStringField(profileMap, "email"),
		HealthScore: s.getFloatField(profileMap, "healthScore"),
		LifeScore:   s.getFloatField(profileMap, "lifeScore"),
		PremiumUser: s.getBoolField(profileMap, "premiumUser"),
	}

	if profile.ID == "" {
		return nil, fmt.Errorf("userProfile.id required")
	}

	return profile, nil
}

func (s *MCPServer) parseHealthData(args map[string]interface{}) (*HealthData, error) {
	data := &HealthData{
		ID:           s.generateID(),
		UserID:       s.getStringField(args, "userId"),
		HeartRate:    s.getIntField(args, "heartRate"),
		Steps:        s.getIntField(args, "steps"),
		SleepHours:   s.getFloatField(args, "sleepHours"),
		Weight:       s.getFloatField(args, "weight"),
		DeviceSource: s.getStringField(args, "deviceSource"),
		RecordedAt:   time.Now(),
	}

	if data.UserID == "" {
		return nil, fmt.Errorf("userId required")
	}

	return data, nil
}

func (s *MCPServer) getStringField(m map[string]interface{}, key string) string {
	if val, ok := m[key].(string); ok {
		return val
	}
	return ""
}

func (s *MCPServer) getIntField(m map[string]interface{}, key string) int {
	if val, ok := m[key].(float64); ok {
		return int(val)
	}
	if val, ok := m[key].(int); ok {
		return val
	}
	return 0
}

func (s *MCPServer) getFloatField(m map[string]interface{}, key string) float64 {
	if val, ok := m[key].(float64); ok {
		return val
	}
	return 0.0
}

func (s *MCPServer) getBoolField(m map[string]interface{}, key string) bool {
	if val, ok := m[key].(bool); ok {
		return val
	}
	return false
}

func (s *MCPServer) generateID() string {
	return fmt.Sprintf("cl_%d", time.Now().UnixNano())
}

func (s *MCPServer) getPrimaryHealthFocus(profile *UserProfile) string {
	if profile.HealthScore < 60 {
		return "fundamental health improvements and regular medical checkups"
	} else if profile.HealthScore < 80 {
		return "consistent exercise routine and nutritional optimization"
	} else {
		return "advanced performance optimization and preventive care"
	}
}

func (s *MCPServer) generateLifeAnalysisPrompt(args map[string]interface{}) []map[string]interface{} {
	userId := s.getStringField(args, "userId")
	focusArea := s.getStringField(args, "focusArea")
	if focusArea == "" {
		focusArea = "health"
	}

	return []map[string]interface{}{
		{
			"role": "system",
			"content": fmt.Sprintf("You are a ChronosLife AI expert specializing in %s analysis. Provide comprehensive insights for user %s.", focusArea, userId),
		},
		{
			"role": "user",
			"content": fmt.Sprintf("Please provide a comprehensive life analysis focusing on %s for user %s. Include health metrics, lifestyle recommendations, and personalized insights.", focusArea, userId),
		},
	}
}

func (s *MCPServer) generateWellnessRecommendationsPrompt(args map[string]interface{}) []map[string]interface{} {
	userId := s.getStringField(args, "userId")
	timeframe := s.getStringField(args, "timeframe")
	if timeframe == "" {
		timeframe = "month"
	}

	return []map[string]interface{}{
		{
			"role": "system",
			"content": "You are a ChronosLife AI wellness expert providing personalized recommendations.",
		},
		{
			"role": "user",
			"content": fmt.Sprintf("Please provide personalized wellness recommendations for user %s for the next %s. Include exercise, nutrition, sleep, and stress management recommendations.", userId, timeframe),
		},
	}
}

func (s *MCPServer) generateLongevityPlanningPrompt(args map[string]interface{}) []map[string]interface{} {
	userId := s.getStringField(args, "userId")
	targetAge := s.getIntField(args, "targetAge")
	if targetAge == 0 {
		targetAge = 90
	}

	return []map[string]interface{}{
		{
			"role": "system",
			"content": "You are a ChronosLife AI longevity planning expert specializing in long-term health optimization.",
		},
		{
			"role": "user",
			"content": fmt.Sprintf("Please create a comprehensive longevity plan for user %s targeting age %d. Include health strategies, preventive care, and lifestyle optimization recommendations.", userId, targetAge),
		},
	}
}

// Middleware
func (s *MCPServer) corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
		c.Header("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(200)
			return
		}

		c.Next()
	}
}

func (s *MCPServer) rateLimitMiddleware() gin.HandlerFunc {
	return gin.HandlerFunc(func(c *gin.Context) {
		c.Next()
	})
}

func (s *MCPServer) healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, map[string]interface{}{
		"status":    "healthy",
		"service":   "ChronosLife AI MCP Server",
		"version":   "1.0.0",
		"timestamp": time.Now().Format(time.RFC3339),
		"endpoints": []string{
			"/mcp/v1",
			"/health",
			"/mcp/v1/tools",
			"/mcp/v1/resources",
			"/mcp/v1/prompts",
		},
	})
}

// Start Server
func (s *MCPServer) Start(port string) error {
	r := s.setupRoutes()
	log.Printf("🚀 ChronosLife AI MCP Server starting on port %s", port)
	log.Printf("🔗 MCP Endpoint: http://localhost:%s/mcp/v1", port)
	log.Printf("📊 Tools Available: 7")
	log.Printf("📚 Resources Available: 3")
	log.Printf("💬 Prompts Available: 3")
	return r.Run(":" + port)
}

func main() {
	configPath := "configs/mcp_server.json"
	if len(os.Args) > 1 {
		configPath = os.Args[1]
	}

	server, err := NewMCPServer(configPath)
	if err != nil {
		log.Fatalf("Failed to create MCP server: %v", err)
	}

	port := "8081"
	if server.config.ServerPort != "" {
		port = server.config.ServerPort
	}

	if err := server.Start(port); err != nil {
		log.Fatalf("Failed to start MCP server: %v", err)
	}
}