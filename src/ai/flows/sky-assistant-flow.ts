'use server';

/**
 * @fileOverview A resilient SkySense Assistant with intelligent local fallback.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SkyAssistantInputSchema = z.object({
  message: z.string().describe('The message from the user.'),
  context: z.string().optional().describe('Optional context about the current weather view.'),
});
export type SkyAssistantInput = z.infer<typeof SkyAssistantInputSchema>;

const SkyAssistantOutputSchema = z.object({
  reply: z.string().describe('The AI assistant reply.'),
  isLimited: z.boolean().default(false).describe('Whether the response came from the fallback system.'),
});
export type SkyAssistantOutput = z.infer<typeof SkyAssistantOutputSchema>;

const prompt = ai.definePrompt({
  name: 'skyAssistantPrompt',
  model: 'googleai/gemini-2.0-flash',
  input: { schema: SkyAssistantInputSchema },
  output: { schema: SkyAssistantOutputSchema },
  system: `You are the SkySense Virtual Assistant, a premium, cinematic weather expert. 
  Your tone is sophisticated, helpful, and slightly futuristic.
  Provide insightful answers about weather, atmospheric conditions, and related topics.`,
  prompt: `User Message: {{{message}}}
  {{#if context}}Context: {{{context}}}{{/if}}`,
});

const skyAssistantFlow = ai.defineFlow(
  {
    name: 'skyAssistantFlow',
    inputSchema: SkyAssistantInputSchema,
    outputSchema: SkyAssistantOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      if (output) return { ...output, isLimited: false };
    } catch (error) {
      console.warn("SkyAssistant Quota/Error: Activating Local Intelligence.");
    }
    
    const msg = input.message.toLowerCase();
    
    // Intent Detection Logic
    if (msg.includes("weather") || msg.includes("forecast")) {
      return { 
        reply: "Atmospheric AI is currently recalibrating, but your dashboard is still receiving live telemetry. You can view the 24-hour and 7-day trends directly on the main interface.",
        isLimited: true
      };
    }

    if (msg.match(/\b(hi|hello|hey|yo|greetings)\b/)) {
      return {
        reply: "SkySense protocol active. I am currently running on localized atmospheric logic due to high server demand, but I remain at your service for dashboard navigation.",
        isLimited: true
      };
    }

    if (msg.includes("temp") || msg.includes("hot") || msg.includes("cold")) {
      return {
        reply: "Real-time thermal sensors are active. Please refer to the primary display for the most accurate current temperature and 'feels like' index.",
        isLimited: true
      };
    }

    const fallbacks = [
      "Neural weather core is temporarily limited. Atmospheric monitoring remains operational.",
      "My advanced conversational systems are in low-power mode, but the SkySense Oracle is still processing live data.",
      "Recalibrating atmospheric intelligence. Standard weather telemetry is still available on your dashboard.",
      "High-altitude data sync in progress. My responses are limited to core functions at this moment."
    ];
    
    return { 
      reply: fallbacks[Math.floor(Math.random() * fallbacks.length)],
      isLimited: true
    };
  }
);

export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  return skyAssistantFlow(input);
}
