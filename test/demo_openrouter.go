package main

import (
	"context"
	"fmt"
	"log"
	"strings"
	"time"
)

func main() {
	fmt.Println("🚀 OpenRouter Integration Demo for ChronosLife AI Platform")
	fmt.Println("=" + strings.Repeat("=", 59))

	// Load AI configuration
	configManager := NewAIConfigurationManager("ai_config.json")
	if err := configManager.LoadConfiguration(); err != nil {
		log.Fatalf("❌ Failed to load AI configuration: %v", err)
	}

	// Create AI inference client
	client := NewAIInferenceClient(configManager.config).WithConfigurationManager(configManager)

	fmt.Println("✅ OpenRouter integration initialized successfully!")
	fmt.Println()

	// Demo 1: Basic text interaction
	fmt.Println("📝 Demo 1: Basic Text Interaction")
	fmt.Println("-" + strings.Repeat("-", 39))

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	prompt := "Hello! I'm using the ChronosLife AI Platform with OpenRouter integration. " +
		"Can you tell me about the benefits of AI-powered life analytics?"

	response, err := client.CallModel(ctx, prompt, "openrouter")
	if err != nil {
		log.Printf("❌ Text interaction failed: %v", err)
	} else {
		fmt.Printf("🤖 AI Response: %s\n\n", response)
	}

	// Demo 2: Image analysis (using the exact curl example)
	fmt.Println("🖼️ Demo 2: Image Analysis")
	fmt.Println("-" + strings.Repeat("-", 39))

	testImageUrl := "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"
	imagePrompt := "What is in this image? Please provide a detailed description."
	imageUrls := []string{testImageUrl}

	ctx2, cancel2 := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel2()

	imageResponse, err := client.CallModelWithImages(ctx2, imagePrompt, imageUrls, "openrouter")
	if err != nil {
		log.Printf("❌ Image analysis failed: %v", err)
	} else {
		fmt.Printf("🖼️ Image URL: %s\n", testImageUrl)
		fmt.Printf("🤖 AI Analysis: %s\n\n", imageResponse)
	}

	// Demo 3: Life expectancy prediction (simulated)
	fmt.Println("🔮 Demo 3: Life Analytics Simulation")
	fmt.Println("-" + strings.Repeat("-", 39))

	lifePrompt := `I'm building an AI-powered life analytics platform. 
	As an expert in longevity and health analytics, what are the key factors 
	that influence life expectancy and how can AI help people live longer, 
	healthier lives? Please provide actionable insights.`

	ctx3, cancel3 := context.WithTimeout(context.Background(), 45*time.Second)
	defer cancel3()

	lifeResponse, err := client.CallModel(ctx3, lifePrompt, "openrouter")
	if err != nil {
		log.Printf("❌ Life analytics failed: %v", err)
	} else {
		fmt.Printf("🧠 AI Life Analytics Insights: %s\n", lifeResponse)
	}

	// Get provider stats
	fmt.Println("\n📊 OpenRouter Provider Statistics")
	fmt.Println("-" + strings.Repeat("-", 39))

	stats, err := client.GetOpenRouterProviderStats()
	if err != nil {
		log.Printf("❌ Failed to get provider stats: %v", err)
	} else {
		fmt.Printf("✅ Provider: %s\n", stats["provider_name"])
		fmt.Printf("✅ Model: %s\n", stats["model"])
		fmt.Printf("✅ Status: %s\n", stats["connection_status"])
		fmt.Printf("✅ Image Support: %s\n", stats["image_support"])
		fmt.Printf("✅ Cost per 1K tokens: $%.4f\n", stats["cost_per_1k_tokens"])
	}

	fmt.Println("\n🎉 OpenRouter Integration Demo Complete!")
	fmt.Println("The ChronosLife AI Platform is now successfully integrated with OpenRouter!")
}
