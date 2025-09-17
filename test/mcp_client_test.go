package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

// MCP Client for testing the server
type MCPClient struct {
	ServerURL string
	Client    *http.Client
}

type MCPTestRequest struct {
	JSONRPC string      `json:"jsonrpc"`
	Method  string      `json:"method"`
	Params  interface{} `json:"params"`
	ID      int         `json:"id"`
}

type MCPTestResponse struct {
	JSONRPC string      `json:"jsonrpc"`
	Result  interface{} `json:"result,omitempty"`
	Error   interface{} `json:"error,omitempty"`
	ID      int         `json:"id"`
}

func NewMCPClient(serverURL string) *MCPClient {
	return &MCPClient{
		ServerURL: serverURL,
		Client: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

func (c *MCPClient) Call(method string, params interface{}) (*MCPTestResponse, error) {
	req := MCPTestRequest{
		JSONRPC: "2.0",
		Method:  method,
		Params:  params,
		ID:      int(time.Now().Unix()),
	}

	reqBody, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	resp, err := c.Client.Post(c.ServerURL+"/mcp/v1", "application/json", bytes.NewReader(reqBody))
	if err != nil {
		return nil, fmt.Errorf("failed to make request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("unexpected status code: %d, body: %s", resp.StatusCode, string(body))
	}

	var testResp MCPTestResponse
	if err := json.NewDecoder(resp.Body).Decode(&testResp); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	return &testResp, nil
}

func (c *MCPClient) TestLifeExpectancy() error {
	fmt.Println("🧪 Testing Life Expectancy Prediction...")

	params := map[string]interface{}{
		"name": "predict_life_expectancy",
		"arguments": map[string]interface{}{
			"userProfile": map[string]interface{}{
				"id":          "test_user_123",
				"firstName":   "Test",
				"lastName":    "User",
				"email":       "test@example.com",
				"healthScore": 85.0,
				"lifeScore":   87.0,
				"premiumUser": true,
			},
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("life expectancy test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("life expectancy test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Life Expectancy Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestHealthRisks() error {
	fmt.Println("🧪 Testing Health Risks Analysis...")

	params := map[string]interface{}{
		"name": "analyze_health_risks",
		"arguments": map[string]interface{}{
			"userProfile": map[string]interface{}{
				"id":          "test_user_123",
				"healthScore": 75.0,
				"premiumUser": true,
			},
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("health risks test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("health risks test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Health Risks Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestLifeInsights() error {
	fmt.Println("🧪 Testing Life Insights Generation...")

	params := map[string]interface{}{
		"name": "generate_life_insights",
		"arguments": map[string]interface{}{
			"userProfile": map[string]interface{}{
				"id":          "test_user_123",
				"healthScore": 90.0,
				"premiumUser": true,
			},
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("life insights test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("life insights test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Life Insights Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestUserProfile() error {
	fmt.Println("🧪 Testing User Profile Creation...")

	params := map[string]interface{}{
		"name": "create_user_profile",
		"arguments": map[string]interface{}{
			"id":          "new_user_456",
			"firstName":   "New",
			"lastName":    "User",
			"email":       "newuser@example.com",
			"healthScore": 80.0,
			"lifeScore":   82.0,
			"premiumUser": false,
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("user profile test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("user profile test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ User Profile Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestHealthData() error {
	fmt.Println("🧪 Testing Health Data Addition...")

	params := map[string]interface{}{
		"name": "add_health_data",
		"arguments": map[string]interface{}{
			"userId":       "test_user_123",
			"heartRate":    72,
			"steps":        8500,
			"sleepHours":   7.5,
			"weight":       70.5,
			"deviceSource": "apple_watch",
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("health data test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("health data test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Health Data Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestBlockchainMilestone() error {
	fmt.Println("🧪 Testing Blockchain Milestone Creation...")

	params := map[string]interface{}{
		"name": "blockchain_create_milestone",
		"arguments": map[string]interface{}{
			"userId":    "test_user_123",
			"milestone": "30th Birthday Achievement",
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("blockchain milestone test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("blockchain milestone test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Blockchain Milestone Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestEnterpriseWellness() error {
	fmt.Println("🧪 Testing Enterprise Wellness Report...")

	params := map[string]interface{}{
		"name": "enterprise_wellness_report",
		"arguments": map[string]interface{}{
			"enterpriseId": "enterprise_789",
		},
	}

	resp, err := c.Call("tools/call", params)
	if err != nil {
		return fmt.Errorf("enterprise wellness test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("enterprise wellness test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Enterprise Wellness Test Passed: %v\n", resp.Result)
	return nil
}

func (c *MCPClient) TestResources() error {
	fmt.Println("🧪 Testing Resource Access...")

	// Test user profile resource
	params := map[string]interface{}{
		"uri": "chronoslife://user/profile",
	}

	resp, err := c.Call("resources/read", params)
	if err != nil {
		return fmt.Errorf("resource read test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("resource read test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Resource Access Test Passed\n")
	return nil
}

func (c *MCPClient) TestPrompts() error {
	fmt.Println("🧪 Testing Prompt Generation...")

	params := map[string]interface{}{
		"name": "life_analysis",
		"arguments": map[string]interface{}{
			"userId":     "test_user_123",
			"focusArea":  "health",
		},
	}

	resp, err := c.Call("prompts/get", params)
	if err != nil {
		return fmt.Errorf("prompt test failed: %w", err)
	}

	if resp.Error != nil {
		return fmt.Errorf("prompt test returned error: %v", resp.Error)
	}

	fmt.Printf("✅ Prompt Generation Test Passed\n")
	return nil
}

func (c *MCPClient) TestListTools() error {
	fmt.Println("🧪 Testing Tools Listing...")

	resp, err := http.Get(c.ServerURL + "/mcp/v1/tools")
	if err != nil {
		return fmt.Errorf("tools listing test failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("tools listing returned status: %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return fmt.Errorf("failed to read tools response: %w", err)
	}

	fmt.Printf("✅ Tools Listing Test Passed (%d tools available)\n", len(bytes.Split(body, `{"name":`))-1)
	return nil
}

func (c *MCPClient) TestHealthCheck() error {
	fmt.Println("🧪 Testing Health Check...")

	resp, err := http.Get(c.ServerURL + "/health")
	if err != nil {
		return fmt.Errorf("health check failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("health check returned status: %d", resp.StatusCode)
	}

	var health map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&health); err != nil {
		return fmt.Errorf("failed to decode health response: %w", err)
	}

	fmt.Printf("✅ Health Check Passed - Service: %s, Version: %s\n", health["service"], health["version"])
	return nil
}

func main() {
	fmt.Println("🚀 Starting ChronosLife AI MCP Server Integration Tests")
	fmt.Println("=====================================================")

	client := NewMCPClient("http://localhost:8081")

	// Test Suite
	tests := []func() error{
		client.TestHealthCheck,
		client.TestListTools,
		client.TestLifeExpectancy,
		client.TestHealthRisks,
		client.TestLifeInsights,
		client.TestUserProfile,
		client.TestHealthData,
		client.TestBlockchainMilestone,
		client.TestEnterpriseWellness,
		client.TestResources,
		client.TestPrompts,
	}

	passed := 0
	total := len(tests)

	for _, test := range tests {
		fmt.Println()
		if err := test(); err != nil {
			fmt.Printf("❌ Test Failed: %v\n", err)
		} else {
			passed++
		}
	}

	fmt.Println("\n" + strings.Repeat("=", 50))
	fmt.Printf("📊 Test Results: %d/%d tests passed (%.1f%%)\n", passed, total, float64(passed)/float64(total)*100)

	if passed == total {
		fmt.Println("🎉 All tests passed! MCP Server is ready for integration.")
	} else {
		fmt.Printf("⚠️  %d tests failed. Check the server logs for details.\n", total-passed)
	}
}