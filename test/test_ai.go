package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math"
	"os"
	"strings"
	"sync"
	"time"
)

// ==================== COMPREHENSIVE TEST SUITE ====================

type TestResult struct {
	Name      string
	Status    string
	Duration  time.Duration
	Error     error
	Details   map[string]interface{}
	Provider  string
	Timestamp time.Time
}

type TestSuite struct {
	Name       string
	Results    []TestResult
	Config     *AIConfig
	Client     *AIInferenceClient
	AIEngine   *RealAIPredictionEngine
	MockEngine *MockAIPredictionEngine
	TestUsers  []UserProfile
	TestData   []HealthData
}

type PerformanceMetrics struct {
	AvgResponseTime time.Duration
	MinResponseTime time.Duration
	MaxResponseTime time.Duration
	SuccessRate     float64
	ErrorRate       float64
	Throughput      float64
	TotalRequests   int
	TotalDuration   time.Duration
	ProviderStats   map[string]map[string]interface{}
}

type SecurityTestResult struct {
	TestName       string
	Vulnerability  string
	Severity       string
	Description    string
	Recommendation string
	Found          bool
}

func NewTestSuite() *TestSuite {
	// Load AI configuration
	config, err := LoadAIConfig("ai_config.json")
	if err != nil {
		log.Printf("Failed to load AI config: %v", err)
		config = CreateDefaultAIConfig()
	}

	client := NewAIInferenceClient(config)
	aiEngine := NewRealAIPredictionEngine(client)
	mockEngine := NewMockAIPredictionEngine()

	// Create diverse test users
	testUsers := []UserProfile{
		{
			ID:          "test_young_healthy",
			FirstName:   "Alice",
			LastName:    "Young",
			BirthDate:   time.Now().AddDate(-25, 0, 0),
			Email:       "alice@example.com",
			HealthScore: 95.0,
			LifeScore:   92.0,
			PremiumUser: true,
		},
		{
			ID:          "test_middle_aged",
			FirstName:   "Bob",
			LastName:    "Middle",
			BirthDate:   time.Now().AddDate(-45, 0, 0),
			Email:       "bob@example.com",
			HealthScore: 75.0,
			LifeScore:   78.0,
			PremiumUser: false,
		},
		{
			ID:          "test_senior",
			FirstName:   "Carol",
			LastName:    "Senior",
			BirthDate:   time.Now().AddDate(-65, 0, 0),
			Email:       "carol@example.com",
			HealthScore: 65.0,
			LifeScore:   70.0,
			PremiumUser: true,
		},
		{
			ID:           "test_enterprise",
			FirstName:    "David",
			LastName:     "Enterprise",
			BirthDate:    time.Now().AddDate(-35, 0, 0),
			Email:        "david@company.com",
			HealthScore:  85.0,
			LifeScore:    88.0,
			PremiumUser:  true,
			EnterpriseID: "enterprise_123",
		},
	}

	// Create test health data
	testData := []HealthData{
		{
			ID:           "health_1",
			UserID:       "test_young_healthy",
			HeartRate:    65,
			Steps:        12000,
			SleepHours:   8.5,
			Weight:       65.0,
			RecordedAt:   time.Now().Add(-24 * time.Hour),
			DeviceSource: "Apple Watch",
		},
		{
			ID:           "health_2",
			UserID:       "test_middle_aged",
			HeartRate:    75,
			Steps:        8000,
			SleepHours:   7.0,
			Weight:       80.0,
			RecordedAt:   time.Now().Add(-12 * time.Hour),
			DeviceSource: "Fitbit",
		},
	}

	return &TestSuite{
		Name:       "ChronosLife AI Comprehensive Test Suite",
		Config:     config,
		Client:     client,
		AIEngine:   aiEngine,
		MockEngine: mockEngine,
		TestUsers:  testUsers,
		TestData:   testData,
		Results:    []TestResult{},
	}
}

// ==================== CORE AI FUNCTION TESTS ====================

func (suite *TestSuite) TestLifeExpectancyPrediction() []TestResult {
	results := []TestResult{}

	fmt.Println("\n📊 Testing Life Expectancy Prediction")
	fmt.Println(strings.Repeat("=", 50))

	for _, user := range suite.TestUsers {
		testName := fmt.Sprintf("LifeExpectancy_%s", user.ID)
		start := time.Now()

		// Test real AI
		prediction, err := suite.AIEngine.PredictLifeExpectancy(user)
		duration := time.Since(start)

		result := TestResult{
			Name:      testName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"user_id":      user.ID,
				"age":          time.Since(user.BirthDate).Hours() / 24 / 365.25,
				"health_score": user.HealthScore,
				"prediction":   prediction,
			},
		}

		if err != nil {
			result.Status = "FAILED"
			result.Error = err
			fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: %.1f years (%v)\n", testName, prediction, duration)

			// Validate prediction reasonableness
			age := time.Since(user.BirthDate).Hours() / 24 / 365.25
			if prediction < age+1 || prediction > 120 {
				result.Status = "WARNING"
				result.Details["validation"] = "Prediction outside reasonable range"
			}
		}

		results = append(results, result)
	}

	return results
}

func (suite *TestSuite) TestHealthRiskAssessment() []TestResult {
	results := []TestResult{}

	fmt.Println("\n⚠️ Testing Health Risk Assessment")
	fmt.Println(strings.Repeat("=", 50))

	for _, user := range suite.TestUsers {
		testName := fmt.Sprintf("HealthRisk_%s", user.ID)
		start := time.Now()

		// Get user's health data
		userHealthData := []HealthData{}
		for _, data := range suite.TestData {
			if data.UserID == user.ID {
				userHealthData = append(userHealthData, data)
			}
		}

		risks, err := suite.AIEngine.PredictHealthRisks(user, userHealthData)
		duration := time.Since(start)

		result := TestResult{
			Name:      testName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"user_id":      user.ID,
				"health_score": user.HealthScore,
				"risks":        risks,
			},
		}

		if err != nil {
			result.Status = "FAILED"
			result.Error = err
			fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: %d risk categories (%v)\n", testName, len(risks), duration)

			// Validate risk probabilities
			for risk, probability := range risks {
				if probability < 0 || probability > 1 {
					result.Status = "WARNING"
					result.Details["validation"] = fmt.Sprintf("Invalid probability for %s: %.2f", risk, probability)
				}
			}
		}

		results = append(results, result)
	}

	return results
}

func (suite *TestSuite) TestWellnessRecommendations() []TestResult {
	results := []TestResult{}

	fmt.Println("\n💡 Testing Wellness Recommendations")
	fmt.Println(strings.Repeat("=", 50))

	for _, user := range suite.TestUsers {
		testName := fmt.Sprintf("Wellness_%s", user.ID)
		start := time.Now()

		recommendations, err := suite.AIEngine.GetWellnessRecommendations(user)
		duration := time.Since(start)

		result := TestResult{
			Name:      testName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"user_id":         user.ID,
				"recommendations": recommendations,
			},
		}

		if err != nil {
			result.Status = "FAILED"
			result.Error = err
			fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: %d categories (%v)\n", testName, len(recommendations), duration)

			// Validate recommendation structure
			requiredFields := []string{"priority_areas", "daily_habits", "motivational_message"}
			for _, field := range requiredFields {
				if _, exists := recommendations[field]; !exists {
					result.Status = "WARNING"
					result.Details["validation"] = fmt.Sprintf("Missing required field: %s", field)
				}
			}
		}

		results = append(results, result)
	}

	return results
}

// ==================== PROVIDER INTEGRATION TESTS ====================

func (suite *TestSuite) TestProviderConnections() []TestResult {
	results := []TestResult{}

	fmt.Println("\n🌐 Testing Provider Connections")
	fmt.Println(strings.Repeat("=", 50))

	providers := suite.Client.GetAvailableProviders()

	for _, providerName := range providers {
		testName := fmt.Sprintf("ProviderConnection_%s", providerName)
		start := time.Now()

		err := suite.Client.TestConnection(providerName)
		duration := time.Since(start)

		result := TestResult{
			Name:      testName,
			Provider:  providerName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"provider": providerName,
			},
		}

		if err != nil {
			result.Status = "FAILED"
			result.Error = err
			fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: Connected (%v)\n", testName, duration)
		}

		results = append(results, result)
	}

	return results
}

func (suite *TestSuite) TestProviderFallback() []TestResult {
	results := []TestResult{}

	fmt.Println("\n🔄 Testing Provider Fallback Mechanism")
	fmt.Println(strings.Repeat("=", 50))

	// Test fallback chain
	fallbackChain := suite.Config.FallbackChain
	testPrompt := "Hello, respond with 'test successful'"

	for i, providerName := range fallbackChain {
		testName := fmt.Sprintf("Fallback_%d_%s", i+1, providerName)
		start := time.Now()

		// Try to call with specific provider
		response, err := suite.Client.CallModel(context.Background(), testPrompt, providerName)
		duration := time.Since(start)

		result := TestResult{
			Name:      testName,
			Provider:  providerName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"provider":       providerName,
				"fallback_order": i + 1,
				"response":       response,
			},
		}

		if err != nil {
			result.Status = "FAILED"
			result.Error = err
			fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: Success (%v)\n", testName, duration)

			// Stop on first successful fallback
			break
		}

		results = append(results, result)
	}

	return results
}

// ==================== PERFORMANCE BENCHMARKING ====================

func (suite *TestSuite) RunPerformanceBenchmark() PerformanceMetrics {
	fmt.Println("\n🚀 Running Performance Benchmark")
	fmt.Println(strings.Repeat("=", 50))

	metrics := PerformanceMetrics{
		ProviderStats: make(map[string]map[string]interface{}),
	}

	// Test parameters
	concurrentRequests := 10
	requestsPerProvider := 20
	testUsers := suite.TestUsers[:2] // Use first 2 users for testing

	var wg sync.WaitGroup
	var mutex sync.Mutex
	totalStartTime := time.Now()

	for _, provider := range suite.Client.GetAvailableProviders() {
		providerMetrics := map[string]interface{}{
			"requests":   0,
			"successes":  0,
			"failures":   0,
			"total_time": time.Duration(0),
			"min_time":   time.Duration(math.MaxInt64),
			"max_time":   time.Duration(0),
			"responses":  []time.Duration{},
		}

		for i := 0; i < requestsPerProvider; i++ {
			wg.Add(1)
			go func(p string, user UserProfile) {
				defer wg.Done()

				start := time.Now()
				_, err := suite.AIEngine.PredictLifeExpectancy(user)
				duration := time.Since(start)

				mutex.Lock()
				defer mutex.Unlock()

				metrics.TotalRequests++
				providerMetrics["requests"] = providerMetrics["requests"].(int) + 1
				providerMetrics["total_time"] = providerMetrics["total_time"].(time.Duration) + duration
				providerMetrics["responses"] = append(providerMetrics["responses"].([]time.Duration), duration)

				if err != nil {
					providerMetrics["failures"] = providerMetrics["failures"].(int) + 1
					metrics.ErrorRate++
				} else {
					providerMetrics["successes"] = providerMetrics["successes"].(int) + 1
					metrics.SuccessRate++
				}

				// Update min/max
				if duration < providerMetrics["min_time"].(time.Duration) {
					providerMetrics["min_time"] = duration
				}
				if duration > providerMetrics["max_time"].(time.Duration) {
					providerMetrics["max_time"] = duration
				}
			}(provider, testUsers[i%len(testUsers)])

			if (i+1)%concurrentRequests == 0 {
				wg.Wait()
			}
		}
	}

	wg.Wait()
	metrics.TotalDuration = time.Since(totalStartTime)

	// Calculate aggregate metrics
	var totalResponseTime time.Duration
	var responseTimes []time.Duration

	for _, metrics := range metrics.ProviderStats {
		if responses, ok := metrics["responses"].([]time.Duration); ok {
			responseTimes = append(responseTimes, responses...)
			for _, rt := range responses {
				totalResponseTime += rt
			}
		}
	}

	if len(responseTimes) > 0 {
		metrics.AvgResponseTime = totalResponseTime / time.Duration(len(responseTimes))
		metrics.MinResponseTime = responseTimes[0]
		metrics.MaxResponseTime = responseTimes[0]

		for _, rt := range responseTimes {
			if rt < metrics.MinResponseTime {
				metrics.MinResponseTime = rt
			}
			if rt > metrics.MaxResponseTime {
				metrics.MaxResponseTime = rt
			}
		}
	}

	if metrics.TotalRequests > 0 {
		metrics.SuccessRate = (metrics.SuccessRate / float64(metrics.TotalRequests)) * 100
		metrics.ErrorRate = (metrics.ErrorRate / float64(metrics.TotalRequests)) * 100
		metrics.Throughput = float64(metrics.TotalRequests) / metrics.TotalDuration.Seconds()
	}

	// Print results
	fmt.Printf("📊 Performance Results:\n")
	fmt.Printf("   Total Requests: %d\n", metrics.TotalRequests)
	fmt.Printf("   Success Rate: %.2f%%\n", metrics.SuccessRate)
	fmt.Printf("   Avg Response Time: %v\n", metrics.AvgResponseTime)
	fmt.Printf("   Min Response Time: %v\n", metrics.MinResponseTime)
	fmt.Printf("   Max Response Time: %v\n", metrics.MaxResponseTime)
	fmt.Printf("   Throughput: %.2f req/s\n", metrics.Throughput)

	return metrics
}

// ==================== SECURITY AND PRIVACY TESTS ====================

func (suite *TestSuite) RunSecurityTests() []SecurityTestResult {
	results := []SecurityTestResult{}

	fmt.Println("\n🔒 Running Security Tests")
	fmt.Println(strings.Repeat("=", 50))

	// Test 1: Input validation
	results = append(results, suite.testInputValidation())

	// Test 2: Data privacy
	results = append(results, suite.testDataPrivacy())

	// Test 3: API key security
	results = append(results, suite.testAPIKeySecurity())

	// Test 4: Rate limiting simulation
	results = append(results, suite.testRateLimiting())

	return results
}

func (suite *TestSuite) testInputValidation() SecurityTestResult {
	fmt.Println("🔍 Testing Input Validation...")

	maliciousInputs := []string{
		"<script>alert('xss')</script>",
		"'); DROP TABLE users; --",
		"{\"__proto__\": {\"malicious\": true}}",
		"../../../etc/passwd",
		"javascript:alert(document.cookie)",
	}

	vulnerabilityFound := false
	for _, input := range maliciousInputs {
		testUser := suite.TestUsers[0]
		testUser.FirstName = input

		_, err := suite.AIEngine.PredictLifeExpectancy(testUser)
		if err == nil {
			vulnerabilityFound = true
			fmt.Printf("⚠️  Potential vulnerability with input: %s\n", input)
			break
		}
	}

	return SecurityTestResult{
		TestName:       "Input Validation",
		Vulnerability:  "Malicious Input Handling",
		Severity:       "High",
		Description:    "Testing system resistance to common injection attacks",
		Recommendation: "Implement proper input sanitization and validation",
		Found:          vulnerabilityFound,
	}
}

func (suite *TestSuite) testDataPrivacy() SecurityTestResult {
	fmt.Println("🔍 Testing Data Privacy...")

	// Check if sensitive data is logged or exposed
	privacyIssues := []string{}

	// Test with sensitive PII
	sensitiveUser := UserProfile{
		ID:          "user_with_ssn",
		FirstName:   "John",
		LastName:    "Doe",
		BirthDate:   time.Now().AddDate(-30, 0, 0),
		Email:       "john.doe+ssn-123-45-6789@example.com",
		HealthScore: 75.0,
		LifeScore:   80.0,
		PremiumUser: true,
	}

	_, err := suite.AIEngine.PredictLifeExpectancy(sensitiveUser)
	if err != nil {
		privacyIssues = append(privacyIssues, "Error handling sensitive data")
	}

	// Check if sensitive data is in configuration
	for _, provider := range suite.Config.Providers {
		if provider.APIKey != "" && provider.APIKey != "YOUR_"+strings.ToUpper(provider.Name)+"_API_KEY_HERE" {
			privacyIssues = append(privacyIssues, fmt.Sprintf("API key exposed in config for %s", provider.Name))
		}
	}

	return SecurityTestResult{
		TestName:       "Data Privacy",
		Vulnerability:  "PII Exposure",
		Severity:       "Critical",
		Description:    "Testing protection of personally identifiable information",
		Recommendation: "Implement data masking and secure configuration management",
		Found:          len(privacyIssues) > 0,
	}
}

func (suite *TestSuite) testAPIKeySecurity() SecurityTestResult {
	fmt.Println("🔍 Testing API Key Security...")

	securityIssues := []string{}

	// Check for hardcoded API keys
	for _, provider := range suite.Config.Providers {
		if provider.APIKey != "" &&
			provider.APIKey != "YOUR_"+strings.ToUpper(provider.Name)+"_API_KEY_HERE" &&
			!strings.Contains(provider.APIKey, "YOUR_") {
			securityIssues = append(securityIssues, fmt.Sprintf("Hardcoded API key for %s", provider.Name))
		}
	}

	// Check for API key in URLs
	for _, provider := range suite.Config.Providers {
		if strings.Contains(provider.BaseURL, "api_key") ||
			strings.Contains(provider.BaseURL, "secret") ||
			strings.Contains(provider.BaseURL, "token") {
			securityIssues = append(securityIssues, fmt.Sprintf("API key in URL for %s", provider.Name))
		}
	}

	return SecurityTestResult{
		TestName:       "API Key Security",
		Vulnerability:  "API Key Exposure",
		Severity:       "Critical",
		Description:    "Testing for exposed API keys and secrets",
		Recommendation: "Use environment variables or secret management for API keys",
		Found:          len(securityIssues) > 0,
	}
}

func (suite *TestSuite) testRateLimiting() SecurityTestResult {
	fmt.Println("🔍 Testing Rate Limiting Simulation...")

	// Simulate rapid requests
	requestCount := 50
	successCount := 0
	errorCount := 0

	testUser := suite.TestUsers[0]

	for i := 0; i < requestCount; i++ {
		_, err := suite.AIEngine.PredictLifeExpectancy(testUser)
		if err != nil {
			errorCount++
		} else {
			successCount++
		}
	}

	rateLimitingDetected := errorCount > (requestCount / 2)

	return SecurityTestResult{
		TestName:       "Rate Limiting",
		Vulnerability:  "Missing Rate Limiting",
		Severity:       "Medium",
		Description:    fmt.Sprintf("Rapid request test: %d/%d failed", errorCount, requestCount),
		Recommendation: "Implement rate limiting to prevent abuse",
		Found:          !rateLimitingDetected,
	}
}

// ==================== ERROR HANDLING AND EDGE CASES ====================

func (suite *TestSuite) TestErrorHandling() []TestResult {
	results := []TestResult{}

	fmt.Println("\n🛠️ Testing Error Handling")
	fmt.Println(strings.Repeat("=", 50))

	// Test 1: Invalid user profile
	invalidUser := UserProfile{
		ID:          "",
		BirthDate:   time.Time{}, // Invalid birth date
		HealthScore: -10,         // Invalid health score
	}

	testName := "InvalidUserProfile"
	start := time.Now()
	_, err := suite.AIEngine.PredictLifeExpectancy(invalidUser)
	duration := time.Since(start)

	result := TestResult{
		Name:      testName,
		Duration:  duration,
		Timestamp: time.Now(),
		Details: map[string]interface{}{
			"error": fmt.Sprintf("%v", err),
		},
	}

	if err != nil {
		result.Status = "PASSED"
		fmt.Printf("✅ %s: Properly handled invalid input (%v)\n", testName, duration)
	} else {
		result.Status = "FAILED"
		fmt.Printf("❌ %s: Should have failed but didn't (%v)\n", testName, duration)
	}

	results = append(results, result)

	// Test 2: Empty configuration
	emptyConfig := &AIConfig{}
	emptyClient := NewAIInferenceClient(emptyConfig)

	testName = "EmptyConfiguration"
	start = time.Now()
	providers := emptyClient.GetAvailableProviders()
	duration = time.Since(start)

	result = TestResult{
		Name:      testName,
		Duration:  duration,
		Timestamp: time.Now(),
		Details: map[string]interface{}{
			"providers": providers,
		},
	}

	if len(providers) == 0 {
		result.Status = "PASSED"
		fmt.Printf("✅ %s: Properly handled empty config (%v)\n", testName, duration)
	} else {
		result.Status = "FAILED"
		fmt.Printf("❌ %s: Should have no providers but found %d (%v)\n", testName, len(providers), duration)
	}

	results = append(results, result)

	// Test 3: Network timeout simulation
	if len(suite.Client.GetAvailableProviders()) > 0 {
		// Create a client with very short timeout
		shortTimeoutConfig := *suite.Config
		shortTimeoutConfig.RetryAttempts = 1
		for name := range shortTimeoutConfig.Providers {
			provider := shortTimeoutConfig.Providers[name]
			provider.Timeout = 1 // 1ms timeout
			shortTimeoutConfig.Providers[name] = provider
		}

		shortTimeoutClient := NewAIInferenceClient(&shortTimeoutConfig)

		testName = "NetworkTimeout"
		start = time.Now()
		_, err = shortTimeoutClient.CallModel(context.Background(), "test", "")
		duration = time.Since(start)

		result = TestResult{
			Name:      testName,
			Duration:  duration,
			Timestamp: time.Now(),
			Details: map[string]interface{}{
				"error": fmt.Sprintf("%v", err),
			},
		}

		if err != nil {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: Properly handled timeout (%v)\n", testName, duration)
		} else {
			result.Status = "FAILED"
			fmt.Printf("❌ %s: Should have timed out but didn't (%v)\n", testName, duration)
		}

		results = append(results, result)
	}

	return results
}

// ==================== INTEGRATION TESTS ====================

func (suite *TestSuite) TestIntegration() []TestResult {
	results := []TestResult{}

	fmt.Println("\n🔗 Testing System Integration")
	fmt.Println(strings.Repeat("=", 50))

	// Test 1: Complete workflow
	testName := "CompleteWorkflow"
	start := time.Now()

	// Simulate complete user journey
	user := suite.TestUsers[0]

	// Life expectancy
	lifeExp, err1 := suite.AIEngine.PredictLifeExpectancy(user)

	// Health risks
	risks, err2 := suite.AIEngine.PredictHealthRisks(user, []HealthData{})

	// Wellness recommendations
	recommendations, err3 := suite.AIEngine.GetWellnessRecommendations(user)

	duration := time.Since(start)

	result := TestResult{
		Name:      testName,
		Duration:  duration,
		Timestamp: time.Now(),
		Details: map[string]interface{}{
			"life_expectancy": lifeExp,
			"health_risks":    risks,
			"recommendations": recommendations,
		},
	}

	if err1 != nil || err2 != nil || err3 != nil {
		result.Status = "FAILED"
		result.Error = fmt.Errorf("Workflow failed: %v, %v, %v", err1, err2, err3)
		fmt.Printf("❌ %s: %v (%v)\n", testName, result.Error, duration)
	} else {
		result.Status = "PASSED"
		fmt.Printf("✅ %s: Complete workflow successful (%v)\n", testName, duration)
	}

	results = append(results, result)

	// Test 2: Mock vs Real AI consistency
	testName = "MockVsRealConsistency"
	start = time.Now()

	mockLifeExp, _ := suite.MockEngine.PredictLifeExpectancy(user)
	realLifeExp, err := suite.AIEngine.PredictLifeExpectancy(user)
	duration = time.Since(start)

	result = TestResult{
		Name:      testName,
		Duration:  duration,
		Timestamp: time.Now(),
		Details: map[string]interface{}{
			"mock_prediction": mockLifeExp,
			"real_prediction": realLifeExp,
			"difference":      math.Abs(mockLifeExp - realLifeExp),
		},
	}

	if err != nil {
		result.Status = "FAILED"
		result.Error = err
		fmt.Printf("❌ %s: %v (%v)\n", testName, err, duration)
	} else {
		difference := math.Abs(mockLifeExp - realLifeExp)
		if difference > 20 { // Allow reasonable difference
			result.Status = "WARNING"
			fmt.Printf("⚠️  %s: Large difference between mock and real: %.1f years (%v)\n", testName, difference, duration)
		} else {
			result.Status = "PASSED"
			fmt.Printf("✅ %s: Reasonable consistency (%.1f years difference) (%v)\n", testName, difference, duration)
		}
	}

	results = append(results, result)

	return results
}

// ==================== REPORT GENERATION ====================

func (suite *TestSuite) GenerateReport() {
	fmt.Println("\n📊 Generating Test Report")
	fmt.Println(strings.Repeat("=", 50))

	// Count results by status
	statusCounts := make(map[string]int)
	totalDuration := time.Duration(0)

	for _, result := range suite.Results {
		statusCounts[result.Status]++
		totalDuration += result.Duration
	}

	fmt.Printf("\n📈 Test Summary:\n")
	fmt.Printf("   Total Tests: %d\n", len(suite.Results))
	fmt.Printf("   Passed: %d\n", statusCounts["PASSED"])
	fmt.Printf("   Failed: %d\n", statusCounts["FAILED"])
	fmt.Printf("   Warnings: %d\n", statusCounts["WARNING"])
	fmt.Printf("   Total Duration: %v\n", totalDuration)

	if len(suite.Results) > 0 {
		avgDuration := totalDuration / time.Duration(len(suite.Results))
		fmt.Printf("   Average Duration: %v\n", avgDuration)
	}

	// Save detailed report
	report := map[string]interface{}{
		"test_suite":     suite.Name,
		"timestamp":      time.Now(),
		"total_tests":    len(suite.Results),
		"status_counts":  statusCounts,
		"total_duration": totalDuration.String(),
		"results":        suite.Results,
	}

	reportData, err := json.MarshalIndent(report, "", "  ")
	if err != nil {
		log.Printf("Failed to generate report: %v", err)
		return
	}

	reportFile := fmt.Sprintf("ai_test_report_%s.json", time.Now().Format("20060102_150405"))
	if err := os.WriteFile(reportFile, reportData, 0644); err != nil {
		log.Printf("Failed to save report: %v", err)
	} else {
		fmt.Printf("📄 Detailed report saved to: %s\n", reportFile)
	}
}

// ==================== MAIN TEST EXECUTION ====================

func runComprehensiveTests() {
	fmt.Println("🧪 ChronosLife AI Platform - Comprehensive Test Suite")
	fmt.Println("=====================================================")

	// Initialize test suite
	suite := NewTestSuite()

	// Show test configuration
	fmt.Printf("\n⚙️  Test Configuration:\n")
	fmt.Printf("   Default Provider: %s\n", suite.Config.DefaultProvider)
	fmt.Printf("   Available Providers: %d\n", len(suite.Client.GetAvailableProviders()))
	fmt.Printf("   Test Users: %d\n", len(suite.TestUsers))
	fmt.Printf("   Test Data Points: %d\n", len(suite.TestData))

	// Run all test categories
	fmt.Println("\n🚀 Starting Comprehensive Test Suite...")

	// Core AI function tests
	suite.Results = append(suite.Results, suite.TestLifeExpectancyPrediction()...)
	suite.Results = append(suite.Results, suite.TestHealthRiskAssessment()...)
	suite.Results = append(suite.Results, suite.TestWellnessRecommendations()...)

	// Provider integration tests
	suite.Results = append(suite.Results, suite.TestProviderConnections()...)
	suite.Results = append(suite.Results, suite.TestProviderFallback()...)

	// Performance benchmarking
	performanceMetrics := suite.RunPerformanceBenchmark()

	// Security tests
	securityResults := suite.RunSecurityTests()

	// Error handling tests
	suite.Results = append(suite.Results, suite.TestErrorHandling()...)

	// Integration tests
	suite.Results = append(suite.Results, suite.TestIntegration()...)

	// Generate comprehensive report
	suite.GenerateReport()

	// Print security summary
	fmt.Println("\n🔒 Security Test Summary:")
	securityCount := make(map[string]int)
	for _, result := range securityResults {
		if result.Found {
			securityCount[result.Severity]++
			fmt.Printf("   ⚠️  %s: %s\n", result.Severity, result.TestName)
		}
	}

	if len(securityCount) == 0 {
		fmt.Println("   ✅ No security vulnerabilities detected")
	} else {
		fmt.Printf("   🚨 Found %d security issues\n", len(securityCount))
	}

	// Print performance summary
	fmt.Println("\n📊 Performance Summary:")
	fmt.Printf("   🚀 Throughput: %.2f requests/second\n", performanceMetrics.Throughput)
	fmt.Printf("   ⚡ Average Response Time: %v\n", performanceMetrics.AvgResponseTime)
	fmt.Printf("   📈 Success Rate: %.2f%%\n", performanceMetrics.SuccessRate)

	// Final verdict
	fmt.Println("\n🎯 Test Suite Complete!")

	// Count final results
	passed := 0
	failed := 0
	warnings := 0

	for _, result := range suite.Results {
		switch result.Status {
		case "PASSED":
			passed++
		case "FAILED":
			failed++
		case "WARNING":
			warnings++
		}
	}

	fmt.Printf("   ✅ Passed: %d\n", passed)
	fmt.Printf("   ❌ Failed: %d\n", failed)
	fmt.Printf("   ⚠️  Warnings: %d\n", warnings)

	if failed == 0 {
		fmt.Println("🎉 All tests passed! AI system is ready for production.")
	} else if failed < len(suite.Results)/10 {
		fmt.Println("✅ Most tests passed. AI system is generally reliable.")
	} else {
		fmt.Println("⚠️  Multiple tests failed. Please review and fix issues before deployment.")
	}

	fmt.Println("\n🚀 Test execution complete!")
}

func main() {
	runComprehensiveTests()
}
