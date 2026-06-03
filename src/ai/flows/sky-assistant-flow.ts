
'use server';

/**
 * @fileOverview A resilient SkySense Assistant powered by Gemini.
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
      if (output) return output;
    } catch (error) {
      console.warn("SkyAssistant Quota Error: Returning static helpful response.");
    }
    
    return { 
      reply: "My atmospheric intelligence core is currently recalibrating due to high demand. I can still assist with standard weather readouts on your dashboard, but my advanced conversational systems are temporarily in low-power mode." 
    };
  }
);

export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  return skyAssistantFlow(input);
}
