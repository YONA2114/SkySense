
'use server';

/**
 * @fileOverview A general-purpose SkySense Assistant powered by Gemini.
 *
 * - skyAssistant - A function that handles the AI chat process.
 * - SkyAssistantInput - The input type for the skyAssistant function.
 * - SkyAssistantOutput - The return type for the skyAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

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
  model: googleAI('gemini-2.0-flash'),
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
    const { output } = await prompt(input);
    if (!output) {
      return { reply: "I'm having a bit of trouble syncing with my atmospheric sensors. Could you ask again?" };
    }
    return output;
  }
);

export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  return skyAssistantFlow(input);
}
