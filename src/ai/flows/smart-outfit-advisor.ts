'use server';

/**
 * @fileOverview Smart Outfit & Activity Advisor with intelligent local fallback.
 *
 * - smartOutfitAdvisor - Provides recommendations with AI fallback logic.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SmartOutfitAdvisorInputSchema = z.object({
  temperature: z.number().describe('The current temperature in Celsius.'),
  weatherCondition: z.string().describe('The descriptive weather condition (e.g., Sunny).'),
  feelsLikeTemperature: z.number().describe('The feels-like temperature.'),
  humidity: z.number().describe('Relative humidity percentage.'),
  windSpeed: z.number().describe('Wind speed in km/h.'),
  uvIndex: z.number().describe('Current UV Index.'),
  rainProbability: z.number().describe('Probability of rain as a percentage.'),
  location: z.string().describe('The name of the location.'),
});
export type SmartOutfitAdvisorInput = z.infer<typeof SmartOutfitAdvisorInputSchema>;

const SmartOutfitAdvisorOutputSchema = z.object({
  clothingRecommendation: z.string().describe('Specific, stylish clothing advice.'),
  activityWarning: z.string().describe('A safety or activity warning based on the weather.'),
  isLimited: z.boolean().default(false).describe('Whether the response came from the fallback system.'),
});
export type SmartOutfitAdvisorOutput = z.infer<typeof SmartOutfitAdvisorOutputSchema>;

const prompt = ai.definePrompt({
  name: 'smartOutfitAdvisorPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: { schema: SmartOutfitAdvisorInputSchema },
  output: { schema: SmartOutfitAdvisorOutputSchema },
  system: `You are the SkySense AI Smart Advisor. You provide stylish, specific clothing advice and activity safety warnings based on weather data.
  Your tone is professional, cinematic, and insightful.`,
  prompt: `Atmospheric Report for {{{location}}}:
  - Temperature: {{{temperature}}}°C (Feels like {{{feelsLikeTemperature}}}°C)
  - Sky Condition: {{{weatherCondition}}}
  - Humidity: {{{humidity}}}%
  - Wind Speed: {{{windSpeed}}}km/h
  - UV Index: {{{uvIndex}}}
  - Precipitation Probability: {{{rainProbability}}}%`,
});

const smartOutfitAdvisorFlow = ai.defineFlow(
  {
    name: 'smartOutfitAdvisorFlow',
    inputSchema: SmartOutfitAdvisorInputSchema,
    outputSchema: SmartOutfitAdvisorOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      if (output) return { ...output, isLimited: false };
    } catch (error) {
      console.warn("AI Smart Advisor Error (likely quota): Falling back to atmospheric logic.");
    }

    // High-fidelity fallback logic
    let clothing = "";
    let warning = "";

    if (input.temperature > 28) {
      clothing = "Light linen fabrics or moisture-wicking cotton are recommended for this warmth.";
    } else if (input.temperature > 18) {
      clothing = "A light shirt and comfortable trousers. Consider a thin layer for breezy moments.";
    } else if (input.temperature > 10) {
      clothing = "Layering is essential. A stylish light sweater or a classic trench coat would be perfect.";
    } else {
      clothing = "Thermal layers and a heavy insulated coat are vital for maintaining core temperature.";
    }

    if (input.rainProbability > 40) {
      warning = "Significant precipitation probability detected. Ensure an umbrella or waterproof shell is accessible.";
    } else if (input.uvIndex > 7) {
      warning = "Extreme UV radiation detected. High-SPF protection and polarized eyewear are mandatory for outdoor duration.";
    } else if (input.windSpeed > 30) {
      warning = "Increased wind resistance noted. Secure loose accessories and maintain atmospheric awareness.";
    } else {
      warning = "Atmospheric conditions are stable. Standard outdoor activity is currently optimal.";
    }

    return {
      clothingRecommendation: clothing,
      activityWarning: warning,
      isLimited: true
    };
  }
);

export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  return smartOutfitAdvisorFlow(input);
}
