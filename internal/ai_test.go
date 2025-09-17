package main

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"strings"
	"testing"
	"time"
)

// ==================== UNIT TESTS FOR AI INFERENCE CLIENT ====================

func TestLoadAIConfig(t *testing.T) {
	// Test loading valid config
	config, err := LoadAIConfig("ai_config.json")
	if err != nil {
		t.Fatalf("Failed to load AI config: %v", err)
	}

	// Validate config structure
	if config.DefaultProvider == "" {
		t.Error("Default provider should not be empty")
	}

	if config.RetryAttempts <= 0 {
		t.Error("Retry attempts should be positive")
	}

	if len(config.Providers) == 0 {
		t.Error("Providers should not be empty")
	}

	// Test specific providers
	expectedProviders := []string{"openai", "ollama", "vllm", "nvidia", "anthropic", "local_ai"}
	for _, provider := range expectedProviders {
		if _, exists := config.Providers[provider]; !exists {
			t.Errorf("Provider %s should exist", provider)
		}
	}
}

func TestCreateDefaultAIConfig(t *testing.T) {
	config := CreateDefaultAIConfig()

	// Validate default config
	if config.DefaultProvider != "ollama" {
		t.Errorf("Expected default provider 'ollama', got '%s'", config.DefaultProvider)
	}

	if config.RetryAttempts != 3 {
		t.Errorf("Expected retry attempts 3, got %d", config.RetryAttempts)
	}

	// Validate fallback chain
	expectedChain := []string{"ollama", "openai", "nvidia"}
	if len(config.FallbackChain) != len(expectedChain) {
		t.Errorf("Expected fallback chain length %d, got %d", len(expectedChain), len(config.FallbackChain))
	}

	for i, expected := range expectedChain {
		if config.FallbackChain[i] != expected {
			t.Errorf("Expected fallback chain[%d] = '%s', got '%s'", i, expected, config.FallbackChain[i])
		}
	}
}

func TestNewAIInferenceClient(t *testing.T) {
	config := CreateDefaultAIConfig()
	client := NewAIInferenceClient(config)

	if client == nil {
		t.Fatal("AI inference client should not be nil")
	}

	if client.config != config {
		t.Error("Client should store the provided config")
	}

	if client.httpClient == nil {
		t.Error("Client should have an HTTP client")
	}
}

func TestAIInferenceClient_GetAvailableProviders(t *testing.T) {
	config := CreateDefaultAIConfig()
	client := NewAIInferenceClient(config)

	providers := client.GetAvailableProviders()

	// Should only return enabled providers
	for _, provider := range providers {
		if !config.Providers[provider].Enabled {
			t.Errorf("Provider %s should not be in available list as it's disabled", provider)
		}
	}

	// Ollama should be enabled by default
	found := false
	for _, provider := range providers {
		if provider == "ollama" {
			found = true
			break
		}
	}

	if !found {
		t.Error("Ollama should be available by default")
	}
}

func TestAIInferenceClient_GetProvider(t *testing.T) {
	config := CreateDefaultAIConfig()
	client := NewAIInferenceClient(config)

	// Test getting default provider
	provider, err := client.getProvider("")
	if err != nil {
		t.Fatalf("Failed to get default provider: %v", err)
	}

	if provider.Name != "Ollama (Local)" {
		t.Errorf("Expected 'Ollama (Local)', got '%s'", provider.Name)
	}

	// Test getting specific provider
	provider, err = client.getProvider("ollama")
	if err != nil {
		t.Fatalf("Failed to get ollama provider: %v", err)
	}

	if provider.Name != "Ollama (Local)" {
		t.Errorf("Expected 'Ollama (Local)', got '%s'", provider.Name)
	}

	// Test getting disabled provider
	_, err = client.getProvider("openai")
	if err == nil {
		t.Error("Should fail to get disabled provider")
	}

	// Test getting non-existent provider
	_, err = client.getProvider("nonexistent")
	if err == nil {
		t.Error("Should fail to get non-existent provider")
	}
}

// ==================== UNIT TESTS FOR MOCK AI PREDICTION ENGINE ====================

func TestMockAIPredictionEngine_PredictLifeExpectancy(t *testing.T) {
	engine := NewMockAIPredictionEngine()

	user := UserProfile{
		BirthDate:   time.Now().AddDate(-30, 0, 0),
		HealthScore: 75.0,
	}

	prediction, err := engine.PredictLifeExpectancy(user)
	if err != nil {
		t.Fatalf("Failed to predict life expectancy: %v", err)
	}

	// Validate prediction is reasonable
	age := time.Since(user.BirthDate).Hours() / 24 / 365.25
	if prediction < age+1 {
		t.Errorf("Prediction %.1f should be greater than current age %.1f", prediction, age)
	}

	if prediction > 120 {
		t.Errorf("Prediction %.1f seems unreasonably high", prediction)
	}

	// Test with different health scores
	healthyUser := UserProfile{
		BirthDate:   time.Now().AddDate(-30, 0, 0),
		HealthScore: 95.0,
	}

	unhealthyUser := UserProfile{
		BirthDate:   time.Now().AddDate(-30, 0, 0),
		HealthScore: 45.0,
	}

	healthyPrediction, _ := engine.PredictLifeExpectancy(healthyUser)
	unhealthyPrediction, _ := engine.PredictLifeExpectancy(unhealthyUser)

	if healthyPrediction <= unhealthyPrediction {
		t.Error("Healthy user should have higher life expectancy prediction")
	}
}

func TestMockAIPredictionEngine_PredictHealthRisk(t *testing.T) {
	engine := NewMockAIPredictionEngine()

	user := UserProfile{
		HealthScore: 75.0,
	}

	risks, err := engine.PredictHealthRisk(user, []HealthData{})
	if err != nil {
		t.Fatalf("Failed to predict health risks: %v", err)
	}

	// Validate risk categories
	expectedCategories := []string{"cardiovascular", "diabetes", "neurological", "respiratory"}
	for _, category := range expectedCategories {
		if _, exists := risks[category]; !exists {
			t.Errorf("Risk category '%s' should exist", category)
		}
	}

	// Validate probability ranges
	for risk, probability := range risks {
		if probability < 0 || probability > 1 {
			t.Errorf("Risk '%s' has invalid probability %.2f", risk, probability)
		}
	}

	// Test with different health scores
	healthyUser := UserProfile{
		HealthScore: 95.0,
	}

	unhealthyUser := UserProfile{
		HealthScore: 45.0,
	}

	healthyRisks, _ := engine.PredictHealthRisk(healthyUser, []HealthData{})
	unhealthyRisks, _ := engine.PredictHealthRisk(unhealthyUser, []HealthData{})

	// Unhealthy user should generally have higher risks
	healthyTotal := 0.0
	unhealthyTotal := 0.0

	for _, prob := range healthyRisks {
		healthyTotal += prob
	}

	for _, prob := range unhealthyRisks {
		unhealthyTotal += prob
	}

	if unhealthyTotal <= healthyTotal {
		t.Error("Unhealthy user should generally have higher total risk score")
	}
}

func TestMockAIPredictionEngine_GenerateLifeInsights(t *testing.T) {
	engine := NewMockAIPredictionEngine()

	user := UserProfile{
		FirstName:   "John",
		HealthScore: 87.2,
		LifeScore:   85.3,
	}

	insights, err := engine.GenerateLifeInsights(user)
	if err != nil {
		t.Fatalf("Failed to generate life insights: %v", err)
	}

	if len(insights) == 0 {
		t.Error("Should generate at least one insight")
	}

	if len(insights) > 10 {
		t.Error("Should not generate too many insights")
	}

	// Validate insights contain relevant information
	found := false
	for _, insight := range insights {
		if strings.Contains(insight, fmt.Sprintf("%.1f", user.HealthScore)) {
			found = true
			break
		}
	}

	if !found {
		t.Error("Insights should include health score information")
	}
}

// ==================== UNIT TESTS FOR HYBRID AI PREDICTION ENGINE ====================

func TestHybridAIPredictionEngine(t *testing.T) {
	engine := NewHybridAIPredictionEngine()

	if engine == nil {
		t.Fatal("Hybrid prediction engine should not be nil")
	}

	if engine.mockAI == nil {
		t.Error("Should have mock AI engine")
	}

	if engine.enabled {
		t.Error("Should start disabled")
	}
}

func TestHybridAIPredictionEngine_InitializeRealAI(t *testing.T) {
	engine := NewHybridAIPredictionEngine()

	// Test with non-existent config file
	err := engine.InitializeRealAI("nonexistent_config.json")
	if err != nil {
		// Should not fail, should create default config
		t.Logf("Expected error with non-existent config: %v", err)
	}

	if engine.realAI == nil {
		t.Error("Should have real AI engine after initialization")
	}

	// Status should reflect whether real AI is available
	status := engine.GetStatus()
	if status != "Mock AI (Fallback Mode)" && status != "Real AI Inference (Connected)" {
		t.Errorf("Unexpected status: %s", status)
	}
}

// ==================== INTEGRATION TESTS ====================

func TestCompleteAIWorkflow(t *testing.T) {
	if testing.Short() {
		t.Skip("Skipping integration test in short mode")
	}

	// Create hybrid engine
	engine := NewHybridAIPredictionEngine()
	err := engine.InitializeRealAI("ai_config.json")
	if err != nil {
		t.Logf("AI initialization warning: %v", err)
	}

	// Test user
	user := UserProfile{
		ID:          "integration_test_user",
		FirstName:   "Integration",
		LastName:    "Test",
		BirthDate:   time.Now().AddDate(-35, 0, 0),
		Email:       "integration@test.com",
		HealthScore: 80.0,
		LifeScore:   82.0,
		PremiumUser: true,
	}

	// Test complete workflow
	t.Run("LifeExpectancy", func(t *testing.T) {
		prediction, err := engine.PredictLifeExpectancy(user)
		if err != nil {
			t.Errorf("Failed to predict life expectancy: %v", err)
		}

		age := time.Since(user.BirthDate).Hours() / 24 / 365.25
		if prediction < age+1 {
			t.Errorf("Prediction %.1f should be greater than current age %.1f", prediction, age)
		}
	})

	t.Run("HealthRisk", func(t *testing.T) {
		risks, err := engine.PredictHealthRisk(user, []HealthData{})
		if err != nil {
			t.Errorf("Failed to predict health risks: %v", err)
		}

		if len(risks) == 0 {
			t.Error("Should return some risk categories")
		}
	})

	t.Run("LifeInsights", func(t *testing.T) {
		insights, err := engine.GenerateLifeInsights(user)
		if err != nil {
			t.Errorf("Failed to generate life insights: %v", err)
		}

		if len(insights) == 0 {
			t.Error("Should generate some insights")
		}
	})
}

// ==================== PERFORMANCE TESTS ====================

func BenchmarkMockAIPredictionEngine_PredictLifeExpectancy(b *testing.B) {
	engine := NewMockAIPredictionEngine()
	user := UserProfile{
		BirthDate:   time.Now().AddDate(-30, 0, 0),
		HealthScore: 75.0,
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, err := engine.PredictLifeExpectancy(user)
		if err != nil {
			b.Fatalf("Benchmark failed: %v", err)
		}
	}
}

func BenchmarkMockAIPredictionEngine_PredictHealthRisk(b *testing.B) {
	engine := NewMockAIPredictionEngine()
	user := UserProfile{
		HealthScore: 75.0,
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, err := engine.PredictHealthRisk(user, []HealthData{})
		if err != nil {
			b.Fatalf("Benchmark failed: %v", err)
		}
	}
}

func BenchmarkAIInferenceClient_GetAvailableProviders(b *testing.B) {
	config := CreateDefaultAIConfig()
	client := NewAIInferenceClient(config)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_ = client.GetAvailableProviders()
	}
}

// ==================== PROPERTY-BASED TESTS ====================

func TestMockAIPredictionEngine_PredictLifeExpectancy_Property(t *testing.T) {
	// Property: Life expectancy should always be greater than current age
	// and within reasonable bounds

	engine := NewMockAIPredictionEngine()

	property := func(age int, healthScore float64) bool {
		if age < 0 || age > 120 {
			return true // Skip invalid inputs
		}

		if healthScore < 0 || healthScore > 100 {
			return true // Skip invalid inputs
		}

		user := UserProfile{
			BirthDate:   time.Now().AddDate(-age, 0, 0),
			HealthScore: healthScore,
		}

		prediction, err := engine.PredictLifeExpectancy(user)
		if err != nil {
			return false
		}

		// Prediction should be reasonable
		return prediction > float64(age) && prediction <= 120
	}

	// Test with various combinations
	testCases := []struct {
		age         int
		healthScore float64
	}{
		{20, 95.0},
		{30, 75.0},
		{50, 85.0},
		{70, 65.0},
		{40, 50.0},
	}

	for _, tc := range testCases {
		if !property(tc.age, tc.healthScore) {
			t.Errorf("Property failed for age=%d, healthScore=%.1f", tc.age, tc.healthScore)
		}
	}
}

// ==================== ERROR HANDLING TESTS ====================

func TestAIInferenceClient_ErrorHandling(t *testing.T) {
	config := CreateDefaultAIConfig()
	client := NewAIInferenceClient(config)

	// Test with invalid provider
	_, err := client.CallModel(context.Background(), "test", "invalid_provider")
	if err == nil {
		t.Error("Should fail with invalid provider")
	}

	// Test with empty prompt
	_, err = client.CallModel(context.Background(), "", "")
	if err == nil {
		t.Error("Should fail with empty prompt")
	}
}

func TestMockAIPredictionEngine_ErrorHandling(t *testing.T) {
	engine := NewMockAIPredictionEngine()

	// Test with extreme values
	extremeUser := UserProfile{
		BirthDate:   time.Now().AddDate(-150, 0, 0), // Very old
		HealthScore: 150.0,                          // Very high health score
	}

	prediction, err := engine.PredictLifeExpectancy(extremeUser)
	if err != nil {
		t.Errorf("Should handle extreme values gracefully: %v", err)
	}

	if prediction <= 0 {
		t.Error("Should still return positive prediction")
	}
}

// ==================== CONFIGURATION VALIDATION TESTS ====================

func TestAIConfigValidation(t *testing.T) {
	// Test empty config
	emptyConfig := &AIConfig{}
	client := NewAIInferenceClient(emptyConfig)

	providers := client.GetAvailableProviders()
	if len(providers) != 0 {
		t.Error("Empty config should have no available providers")
	}

	// Test config with no enabled providers
	noProvidersConfig := &AIConfig{
		Providers: map[string]AIProvider{
			"test": {
				Enabled: false,
			},
		},
	}

	client = NewAIInferenceClient(noProvidersConfig)
	providers = client.GetAvailableProviders()
	if len(providers) != 0 {
		t.Error("Config with no enabled providers should have no available providers")
	}
}

// ==================== HELPER FUNCTIONS ====================

func createTestUser(age int, healthScore, lifeScore float64) UserProfile {
	return UserProfile{
		ID:          fmt.Sprintf("test_user_%d", age),
		FirstName:   "Test",
		LastName:    "User",
		BirthDate:   time.Now().AddDate(-age, 0, 0),
		Email:       fmt.Sprintf("test%d@example.com", age),
		HealthScore: healthScore,
		LifeScore:   lifeScore,
		PremiumUser: true,
	}
}

func createTestHealthData(userID string) HealthData {
	return HealthData{
		ID:           fmt.Sprintf("health_%s", userID),
		UserID:       userID,
		HeartRate:    70 + rand.Intn(30),
		Steps:        5000 + rand.Intn(10000),
		SleepHours:   6.0 + rand.Float64()*4.0,
		Weight:       60.0 + rand.Float64()*40.0,
		RecordedAt:   time.Now().Add(-time.Duration(rand.Intn(24)) * time.Hour),
		DeviceSource: "Test Device",
	}
}

// ==================== JSON SERIALIZATION TESTS ====================

func TestAIConfig_JSONSerialization(t *testing.T) {
	config := CreateDefaultAIConfig()

	// Serialize to JSON
	jsonData, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		t.Fatalf("Failed to marshal config: %v", err)
	}

	// Deserialize back
	var deserializedConfig AIConfig
	err = json.Unmarshal(jsonData, &deserializedConfig)
	if err != nil {
		t.Fatalf("Failed to unmarshal config: %v", err)
	}

	// Verify all fields match
	if deserializedConfig.DefaultProvider != config.DefaultProvider {
		t.Errorf("Default provider mismatch: got %s, want %s",
			deserializedConfig.DefaultProvider, config.DefaultProvider)
	}

	if deserializedConfig.RetryAttempts != config.RetryAttempts {
		t.Errorf("Retry attempts mismatch: got %d, want %d",
			deserializedConfig.RetryAttempts, config.RetryAttempts)
	}

	if len(deserializedConfig.Providers) != len(config.Providers) {
		t.Errorf("Providers count mismatch: got %d, want %d",
			len(deserializedConfig.Providers), len(config.Providers))
	}
}

func TestUserProfile_JSONSerialization(t *testing.T) {
	user := createTestUser(30, 80.0, 85.0)

	// Serialize to JSON
	jsonData, err := json.Marshal(user)
	if err != nil {
		t.Fatalf("Failed to marshal user profile: %v", err)
	}

	// Deserialize back
	var deserializedUser UserProfile
	err = json.Unmarshal(jsonData, &deserializedUser)
	if err != nil {
		t.Fatalf("Failed to unmarshal user profile: %v", err)
	}

	// Verify key fields match
	if deserializedUser.ID != user.ID {
		t.Errorf("ID mismatch: got %s, want %s", deserializedUser.ID, user.ID)
	}

	if deserializedUser.FirstName != user.FirstName {
		t.Errorf("FirstName mismatch: got %s, want %s",
			deserializedUser.FirstName, user.FirstName)
	}

	if math.Abs(deserializedUser.HealthScore-user.HealthScore) > 0.001 {
		t.Errorf("HealthScore mismatch: got %f, want %f",
			deserializedUser.HealthScore, user.HealthScore)
	}
}

// ==================== CONCURRENCY TESTS ====================

func TestConcurrentAIUsage(t *testing.T) {
	if testing.Short() {
		t.Skip("Skipping concurrency test in short mode")
	}

	engine := NewMockAIPredictionEngine()
	user := createTestUser(30, 80.0, 85.0)

	// Test concurrent access
	const numGoroutines = 10
	const numRequests = 5

	results := make(chan float64, numGoroutines*numRequests)
	errors := make(chan error, numGoroutines*numRequests)

	for i := 0; i < numGoroutines; i++ {
		go func() {
			for j := 0; j < numRequests; j++ {
				prediction, err := engine.PredictLifeExpectancy(user)
				if err != nil {
					errors <- err
				} else {
					results <- prediction
				}
			}
		}()
	}

	// Collect results
	successCount := 0
	errorCount := 0

	for i := 0; i < numGoroutines*numRequests; i++ {
		select {
		case result := <-results:
			successCount++
			if result <= 0 {
				t.Errorf("Invalid prediction: %f", result)
			}
		case err := <-errors:
			errorCount++
			t.Errorf("Concurrent error: %v", err)
		}
	}

	if successCount == 0 {
		t.Error("No successful predictions in concurrent test")
	}

	t.Logf("Concurrent test: %d successful, %d errors", successCount, errorCount)
}

// ==================== BENCHMARK HELPER ====================

func BenchmarkAISystem_Overall(b *testing.B) {
	engine := NewMockAIPredictionEngine()
	user := createTestUser(30, 80.0, 85.0)
	healthData := createTestHealthData(user.ID)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		// Complete AI workflow
		_, err1 := engine.PredictLifeExpectancy(user)
		_, err2 := engine.PredictHealthRisk(user, []HealthData{healthData})
		_, err3 := engine.GenerateLifeInsights(user)

		if err1 != nil || err2 != nil || err3 != nil {
			b.Fatalf("Benchmark failed: %v, %v, %v", err1, err2, err3)
		}
	}
}
