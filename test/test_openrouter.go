package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"strings"
	"time"
)

// TestOpenRouterIntegration provides comprehensive testing for OpenRouter integration
func TestOpenRouterIntegration() {
	log.Println("🧪 Starting OpenRouter Integration Test")
	log.Println("=" + strings.Repeat("=", 59))

	// Load AI configuration
	configManager := NewAIConfigurationManager("ai_config.json")
	if err := configManager.LoadConfiguration(); err != nil {
		log.Fatalf("❌ Failed to load AI configuration: %v", err)
	}
	log.Println("✅ AI configuration loaded successfully")

	// Create AI inference client
	client := NewAIInferenceClient(configManager.config).WithConfigurationManager(configManager)
	log.Println("✅ AI inference client created")

	// Test 1: Basic text completion
	log.Println("\n📝 Test 1: Basic Text Completion")
	testBasicTextCompletion(client)

	// Test 2: Model discovery
	log.Println("\n🔍 Test 2: Model Discovery")
	testModelDiscovery(client)

	// Test 3: Image analysis (if supported)
	log.Println("\n🖼️ Test 3: Image Analysis")
	testImageAnalysis(client)

	// Test 4: Provider statistics
	log.Println("\n📊 Test 4: Provider Statistics")
	testProviderStatistics(client)

	// Test 5: Error handling
	log.Println("\n⚠️ Test 5: Error Handling")
	testErrorHandling(client)

	log.Println("\n🎉 OpenRouter Integration Test Complete!")
	log.Println("=" + strings.Repeat("=", 59))
}

func testBasicTextCompletion(client *AIInferenceClient) {
	log.Println("Testing basic text completion with OpenRouter...")

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	prompt := "Hello! I'm testing the ChronosLife AI Platform. Please respond with a brief greeting."
	response, err := client.CallModel(ctx, prompt, "openrouter")

	if err != nil {
		log.Printf("❌ Basic text completion failed: %v", err)
		return
	}

	log.Printf("✅ Basic text completion successful")
	log.Printf("   Response: %s...", response[:min(100, len(response))])
	log.Printf("   Response length: %d characters", len(response))
}

func testModelDiscovery(client *AIInferenceClient) {
	log.Println("Testing OpenRouter model discovery...")

	models, err := client.GetOpenRouterModels()
	if err != nil {
		log.Printf("❌ Model discovery failed: %v", err)
		return
	}

	log.Printf("✅ Model discovery successful")
	log.Printf("   Total models available: %d", len(models))

	var freeModels, paidModels, imageModels int
	for _, model := range models {
		if model.IsFree {
			freeModels++
		} else {
			paidModels++
		}
		if model.SupportsImages {
			imageModels++
		}
	}

	log.Printf("   Free models: %d", freeModels)
	log.Printf("   Paid models: %d", paidModels)
	log.Printf("   Image-capable models: %d", imageModels)

	// Show first few models as examples
	maxExamples := 3
	if len(models) > 0 {
		log.Printf("   Example models:")
		for i := 0; i < min(maxExamples, len(models)); i++ {
			model := models[i]
			log.Printf("     - %s (Free: %t, Images: %t)", model.ID, model.IsFree, model.SupportsImages)
		}
	}
}

func testImageAnalysis(client *AIInferenceClient) {
	log.Println("Testing OpenRouter image analysis...")

	// Test image URL (same as the curl example)
	testImageUrl := "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"

	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	prompt := "What is in this image? Please describe what you see."
	imageUrls := []string{testImageUrl}

	response, err := client.CallModelWithImages(ctx, prompt, imageUrls, "openrouter")

	if err != nil {
		log.Printf("❌ Image analysis failed: %v", err)
		log.Printf("   This may be expected if the current model doesn't support images")
		return
	}

	log.Printf("✅ Image analysis successful")
	log.Printf("   Response: %s...", response[:min(200, len(response))])
	log.Printf("   Response length: %d characters", len(response))
}

func testProviderStatistics(client *AIInferenceClient) {
	log.Println("Testing OpenRouter provider statistics...")

	stats, err := client.GetOpenRouterProviderStats()
	if err != nil {
		log.Printf("❌ Provider statistics failed: %v", err)
		return
	}

	log.Printf("✅ Provider statistics retrieved successfully")

	// Pretty print the stats
	statsJSON, err := json.MarshalIndent(stats, "   ", "  ")
	if err != nil {
		log.Printf("❌ Failed to marshal stats: %v", err)
		return
	}

	log.Printf("   Statistics:\n   %s", string(statsJSON))
}

func testErrorHandling(client *AIInferenceClient) {
	log.Println("Testing OpenRouter error handling...")

	// Test 1: Invalid model
	log.Println("   Testing invalid model...")
	originalConfig := client.config

	// Create a deep copy of the config
	testConfig := *originalConfig
	testConfig.Providers = make(map[string]AIProvider)
	for k, v := range originalConfig.Providers {
		providerCopy := v
		testConfig.Providers[k] = providerCopy
	}

	provider := testConfig.Providers["openrouter"]
	provider.Model = "invalid-model-name-that-does-not-exist"
	testConfig.Providers["openrouter"] = provider
	client.config = &testConfig

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	_, err := client.CallModel(ctx, "test", "openrouter")
	if err != nil {
		log.Printf("   ✅ Invalid model error handled correctly: %v", err)
	} else {
		log.Printf("   ❌ Invalid model should have failed but didn't")
	}

	// Test 2: Empty prompt
	log.Println("   Testing empty prompt...")
	client.config = originalConfig // Restore original config
	_, err = client.CallModel(ctx, "", "openrouter")
	if err != nil {
		log.Printf("   ✅ Empty prompt error handled correctly: %v", err)
	} else {
		log.Printf("   ⚠️ Empty prompt succeeded (this may be acceptable)")
	}

	// Test 3: Context timeout
	log.Println("   Testing context timeout...")
	ctx, cancel = context.WithTimeout(context.Background(), 1*time.Nanosecond)
	defer cancel()
	time.Sleep(1 * time.Millisecond) // Ensure timeout occurs

	_, err = client.CallModel(ctx, "test", "openrouter")
	if err != nil {
		log.Printf("   ✅ Context timeout error handled correctly: %v", err)
	} else {
		log.Printf("   ❌ Context timeout should have failed but didn't")
	}
}

// testOpenRouterCurlExample tests the exact curl example provided by the user
func testOpenRouterCurlExample() {
	log.Println("🧪 Testing OpenRouter Curl Example")
	log.Println("=" + strings.Repeat("=", 59))

	configManager := NewAIConfigurationManager("ai_config.json")
	if err := configManager.LoadConfiguration(); err != nil {
		log.Fatalf("❌ Failed to load AI configuration: %v", err)
	}

	client := NewAIInferenceClient(configManager.config).WithConfigurationManager(configManager)

	// Exact parameters from the curl example
	testImageUrl := "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"
	prompt := "What is in this image?"
	imageUrls := []string{testImageUrl}

	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	response, err := client.CallModelWithImages(ctx, prompt, imageUrls, "openrouter")

	if err != nil {
		log.Fatalf("❌ Curl example test failed: %v", err)
	}

	log.Printf("✅ Curl example test successful!")
	log.Printf("   Model: meta-llama/llama-4-maverick:free")
	log.Printf("   Image URL: %s", testImageUrl)
	log.Printf("   Prompt: %s", prompt)
	log.Printf("   Response: %s", response)
}

func main() {
	// Run the comprehensive test
	TestOpenRouterIntegration()

	// Run the specific curl example test
	fmt.Println("\n" + strings.Repeat("=", 60))
	testOpenRouterCurlExample()
}
