
'use server';

/**
 * @fileOverview Smart Outfit & Activity Advisor powered by Gemini.
 *
 * - smartOutfitAdvisor - A function that provides clothing and activity recommendations.
 * - SmartOutfitAdvisorInput - The input type for the function.
 * - SmartOutfitAdvisorOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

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
});
export type SmartOutfitAdvisorOutput = z.infer<typeof SmartOutfitAdvisorOutputSchema>;

const prompt = ai.definePrompt({
  name: 'smartOutfitAdvisorPrompt',
  model: googleAI('gemini-2.0-flash'),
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
    const { output } = await prompt(input);
    if (!output) {
      return { 
        clothingRecommendation: "Dress comfortably for the local conditions in your area.",
        activityWarning: "Standard atmospheric caution is advised for all outdoor pursuits." 
      };
    }
    return output;
  }
);

export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  return smartOutfitAdvisorFlow(input);
}
