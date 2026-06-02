
'use server';
/**
 * @fileOverview A Smart Outfit & Activity Advisor AI agent powered by DeepSeek.
 *
 * - smartOutfitAdvisor - A function that provides personalized clothing recommendations and activity warnings.
 * - SmartOutfitAdvisorInput - The input type for the smartOutfitAdvisor function.
 * - SmartOutfitAdvisorOutput - The return type for the smartOutfitAdvisor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartOutfitAdvisorInputSchema = z.object({
  temperature: z.number().describe('Current temperature in Celsius.'),
  weatherCondition: z.string().describe('A brief description of the current weather condition (e.g., "Sunny", "Light Rain", "Cloudy", "Snow").'),
  feelsLikeTemperature: z.number().describe('"Feels like" temperature in Celsius.'),
  humidity: z.number().describe('Current humidity in percentage (0-100).'),
  windSpeed: z.number().describe('Current wind speed in km/h.'),
  uvIndex: z.number().describe('Current UV Index (0-11+).'),
  rainProbability: z.number().describe('Probability of rain in percentage (0-100).'),
  airQualityIndex: z.number().optional().describe('Current Air Quality Index, if available.'),
  location: z.string().describe('The user\'s current location (e.g., "London", "New York City").'),
});
export type SmartOutfitAdvisorInput = z.infer<typeof SmartOutfitAdvisorInputSchema>;

const SmartOutfitAdvisorOutputSchema = z.object({
  clothingRecommendation: z.string().describe('A detailed recommendation for appropriate clothing based on the weather.'),
  activityWarning: z.string().describe('Warnings or advice for outdoor activities based on the weather conditions.'),
});
export type SmartOutfitAdvisorOutput = z.infer<typeof SmartOutfitAdvisorOutputSchema>;

export async function smartOutfitAdvisor(input: SmartOutfitAdvisorInput): Promise<SmartOutfitAdvisorOutput> {
  return smartOutfitAdvisorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartOutfitAdvisorPrompt',
  model: 'openai/deepseek-chat',
  input: {schema: SmartOutfitAdvisorInputSchema},
  output: {schema: SmartOutfitAdvisorOutputSchema},
  prompt: `You are a Smart Outfit & Activity Advisor for the SkySense weather app. Your goal is to provide users with personalized clothing recommendations and activity warnings based on current weather conditions. Be helpful, concise, and provide actionable advice.

Here are the current weather conditions for {{{location}}}:
Temperature: {{{temperature}}}°C
Feels like: {{{feelsLikeTemperature}}}°C
Weather Condition: {{{weatherCondition}}}
Humidity: {{{humidity}}}%
Wind Speed: {{{windSpeed}}} km/h
UV Index: {{{uvIndex}}}
Rain Probability: {{{rainProbability}}}%
{{#if airQualityIndex}}Air Quality Index: {{{airQualityIndex}}}{{/if}}

Based on these conditions, please provide:
1. A detailed clothing recommendation.
2. Any relevant warnings or advice for outdoor activities.`,
});

const smartOutfitAdvisorFlow = ai.defineFlow(
  {
    name: 'smartOutfitAdvisorFlow',
    inputSchema: SmartOutfitAdvisorInputSchema,
    outputSchema: SmartOutfitAdvisorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
