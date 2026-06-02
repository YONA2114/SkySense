
'use server';

import { deepseek } from "@/lib/deepseek";
import { z } from 'zod';

const SmartOutfitAdvisorInputSchema = z.object({
  temperature: z.number(),
  weatherCondition: z.string(),
  feelsLikeTemperature: z.number(),
  humidity: z.number(),
  windSpeed: z.number(),
  uvIndex: z.number(),
  rainProbability: z.number(),
  airQualityIndex: z.number().optional(),
  location: z.string(),
});
export type SmartOutfitAdvisorInput = z.infer<typeof SmartOutfitAdvisorInputSchema>;

const SmartOutfitAdvisorOutputSchema = z.object({
  clothingRecommendation: z.string(),
  activityWarning: z.string(),
});
export type SmartOutfitAdvisorOutput = z.infer<typeof SmartOutfitAdvisorOutputSchema>;

/**
 * Smart Outfit & Activity Advisor powered by DeepSeek.
 * Optimized for cinematic weather intelligence.
 */
export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  const fallback = { 
    clothingRecommendation: "Dress comfortably for the current local conditions.",
    activityWarning: "Standard caution is advised for outdoor activities." 
  };

  if (!process.env.DEEPSEEK_API_KEY) {
    return { 
      clothingRecommendation: "Please configure your DeepSeek API key to enable AI outfit advice.",
      activityWarning: "AI analysis is currently offline." 
    };
  }

  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a cinematic Smart Outfit & Activity Advisor for SkySense. 
          Provide stylish, specific clothing advice and health/safety activity warnings.
          
          CRITICAL: Your response MUST be a valid JSON object with exactly two keys: "clothingRecommendation" and "activityWarning".
          Example: {"clothingRecommendation": "A light trench coat...", "activityWarning": "High UV levels detected..."}`
        },
        {
          role: "user",
          content: `Weather Report for ${input.location}:
          - Temp: ${input.temperature}°C (Feels like ${input.feelsLikeTemperature}°C)
          - Condition: ${input.weatherCondition}
          - Humidity: ${input.humidity}%, Wind: ${input.windSpeed}km/h
          - UV: ${input.uvIndex}, Rain: ${input.rainProbability}%`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error("Empty response from AI engine");

    const parsed = JSON.parse(content);
    return {
      clothingRecommendation: parsed.clothingRecommendation || fallback.clothingRecommendation,
      activityWarning: parsed.activityWarning || fallback.activityWarning
    };
  } catch (error) {
    console.error("SmartOutfitAdvisor Connection Error:", error);
    return fallback;
  }
}
