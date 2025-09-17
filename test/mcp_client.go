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
		client.TestLifeExpectancy,
		client.TestHealthRisks,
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