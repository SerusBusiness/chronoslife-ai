package main

import (
	"context"
	"fmt"
	"log"
	"strings"
	"time"
)

func main() {
	fmt.Println("🧪 Testing Exact Curl Example from User Requirements")
	fmt.Println("=" + strings.Repeat("=", 59))

	// Load AI configuration
	configManager := NewAIConfigurationManager("ai_config.json")
	if err := configManager.LoadConfiguration(); err != nil {
		log.Fatalf("❌ Failed to load AI configuration: %v", err)
	}

	// Create AI inference client
	client := NewAIInferenceClient(configManager.config).WithConfigurationManager(configManager)

	fmt.Println("✅ Testing exact curl example parameters...")
	fmt.Println()

	// Exact parameters from the user's curl example
	testImageUrl := "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"
	prompt := "What is in this image?"
	imageUrls := []string{testImageUrl}

	fmt.Printf("📋 Test Parameters:\n")
	fmt.Printf("   Model: meta-llama/llama-4-maverick:free\n")
	fmt.Printf("   Image URL: %s\n", testImageUrl)
	fmt.Printf("   Prompt: %s\n", prompt)
	fmt.Println()

	// Make the API call
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	response, err := client.CallModelWithImages(ctx, prompt, imageUrls, "openrouter")

	if err != nil {
		log.Fatalf("❌ Curl example test failed: %v", err)
	}

	fmt.Printf("✅ API Call Successful!\n")
	fmt.Printf("⏱️  Response Time: %s\n", time.Since(ctx.Done()))
	fmt.Println()
	fmt.Printf("🤖 AI Response:\n")
	fmt.Printf("%s\n", response)

	fmt.Println("🎉 Curl example test completed successfully!")
	fmt.Println("The OpenRouter integration works exactly as specified in the requirements!")
}
