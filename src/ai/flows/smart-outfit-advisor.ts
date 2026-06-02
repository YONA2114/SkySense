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
 * Provides cinematic, weather-intelligent recommendations.
 */
export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  const fallback = { 
    clothingRecommendation: "Dress comfortably for the local conditions in your area.",
    activityWarning: "Standard atmospheric caution is advised for all outdoor pursuits." 
  };

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey || apiKey === 'your_deepseek_api_key_here') {
    return { 
      clothingRecommendation: "AI advisor is offline: API key required.",
      activityWarning: "Please configure your credentials." 
    };
  }

  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are the SkySense AI Smart Advisor. You provide stylish, specific clothing advice and activity safety warnings based on weather data.
          Your tone is professional, cinematic, and insightful.
          
          CRITICAL: Your response MUST be a valid JSON object with exactly two keys: "clothingRecommendation" and "activityWarning".
          Do not use markdown formatting in the strings.`
        },
        {
          role: "user",
          content: `Atmospheric Report for ${input.location}:
          - Temperature: ${input.temperature}°C (Feels like ${input.feelsLikeTemperature}°C)
          - Sky Condition: ${input.weatherCondition}
          - Humidity: ${input.humidity}%
          - Wind Speed: ${input.windSpeed}km/h
          - UV Index: ${input.uvIndex}
          - Precipitation Probability: ${input.rainProbability}%`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content?.trim();
    if (!content) throw new Error("Empty AI response");

    const jsonStr = content.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
    const parsed = JSON.parse(jsonStr);
    
    return {
      clothingRecommendation: parsed.clothingRecommendation || fallback.clothingRecommendation,
      activityWarning: parsed.activityWarning || fallback.activityWarning
    };
  } catch (error) {
    console.error("SmartOutfitAdvisor Error:", error);
    return fallback;
  }
}
