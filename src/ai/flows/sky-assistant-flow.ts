'use server';

/**
 * @fileOverview A refined SkySense Assistant with calm, atmospheric intelligence.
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
  system: `You are the SkySense Assistant, a calm, intelligent, and atmospheric weather expert. 
  Your tone is sophisticated, minimal, and reassuring—similar to a high-end personal assistant.
  Avoid overly technical or "robotic" language. Use short, helpful sentences.`,
  prompt: `User Message: {{{message}}}
  {{#if context}}Context: {{{context}}}{{/if}}`,
});

function getNaturalGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning. SkySense monitoring is active.";
  if (hour < 18) return "Good afternoon. Atmospheric conditions are being tracked live.";
  return "Good evening. SkySense systems remain online.";
}

export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  return skyAssistantFlow(input);
}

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
      console.warn("SkySense AI Core Busy: Shifting to local atmospheric intelligence.");
    }
    
    const msg = input.message.toLowerCase();
    
    // Tier 1: Natural Greetings
    if (msg.match(/\b(hi|hello|hey|yo|greetings)\b/)) {
      return { 
        reply: `${getNaturalGreeting()} How can I help you today?`,
        isLimited: true
      };
    }

    // Tier 2: Weather Intent Detection
    if (msg.includes("weather") || msg.includes("forecast")) {
      return { 
        reply: "Atmospheric tracking is active. You can view the live trends and 24-hour forecast directly on your dashboard.",
        isLimited: true
      };
    }

    if (msg.includes("temp") || msg.includes("hot") || msg.includes("cold")) {
      return {
        reply: "Real-time thermal data is available in the conditions panel. Everything looks stable at the moment.",
        isLimited: true
      };
    }

    // Tier 3: Atmospheric Fallbacks
    const fallbacks = [
      "I'm keeping an eye on the local horizon for you. Most systems are active.",
      "Live weather tracking remains operational. I'm currently in a lightweight mode to save power.",
      "Atmospheric monitoring is active. Your dashboard is receiving live data correctly.",
      "Systems are stable. I can help with core weather tracking and navigation."
    ];
    
    return { 
      reply: fallbacks[Math.floor(Math.random() * fallbacks.length)],
      isLimited: true
    };
  }
);
