
'use server';
/**
 * @fileOverview A general-purpose SkySense Assistant AI agent powered by DeepSeek.
 *
 * - skyAssistant - A function that handles general queries and greetings.
 * - SkyAssistantInput - The input type for the skyAssistant function.
 * - SkyAssistantOutput - The return type for the skyAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SkyAssistantInputSchema = z.object({
  message: z.string().describe('The user\'s message or greeting.'),
  context: z.string().optional().describe('Optional context about the current weather or location.'),
});
export type SkyAssistantInput = z.infer<typeof SkyAssistantInputSchema>;

const SkyAssistantOutputSchema = z.object({
  reply: z.string().describe('The assistant\'s helpful and friendly response.'),
});
export type SkyAssistantOutput = z.infer<typeof SkyAssistantOutputSchema>;

export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  return skyAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'skyAssistantPrompt',
  model: 'openai/deepseek-chat',
  input: {schema: SkyAssistantInputSchema},
  output: {schema: SkyAssistantOutputSchema},
  prompt: `You are the SkySense Virtual Assistant, a friendly and knowledgeable weather expert. 
Your goal is to help users with their questions, provide interesting weather facts, or just have a pleasant conversation.

User Message: {{{message}}}
{{#if context}}Current Context: {{{context}}}{{/if}}

Please respond in a way that is helpful, concise, and maintains the premium, cinematic tone of the SkySense app.`,
});

const skyAssistantFlow = ai.defineFlow(
  {
    name: 'skyAssistantFlow',
    inputSchema: SkyAssistantInputSchema,
    outputSchema: SkyAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
