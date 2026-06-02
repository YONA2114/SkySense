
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
 */
export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  if (!process.env.DEEPSEEK_API_KEY) {
    return { 
      clothingRecommendation: "Please configure your DeepSeek API key.",
      activityWarning: "AI analysis is currently offline." 
    };
  }

  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a Smart Outfit & Activity Advisor for the SkySense weather app. 
          Your goal is to provide personalized clothing recommendations and activity warnings based on current weather.
          Be helpful, concise, and provide actionable advice.
          IMPORTANT: You MUST return a JSON object with keys "clothingRecommendation" and "activityWarning".`
        },
        {
          role: "user",
          content: `Location: ${input.location}
          Temperature: ${input.temperature}°C (Feels like: ${input.feelsLikeTemperature}°C)
          Condition: ${input.weatherCondition}
          Humidity: ${input.humidity}%
          Wind: ${input.windSpeed} km/h
          UV: ${input.uvIndex}
          Rain Prob: ${input.rainProbability}%
          ${input.airQualityIndex ? `AQI: ${input.airQualityIndex}` : ''}`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error("No response from DeepSeek");

    return JSON.parse(content) as SmartOutfitAdvisorOutput;
  } catch (error) {
    console.error("SmartOutfitAdvisor Error:", error);
    return { 
      clothingRecommendation: "Check your local conditions for the best clothing choice.",
      activityWarning: "Be careful when heading outdoors. AI analysis is temporarily unavailable."
    };
  }
}
