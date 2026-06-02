
'use server';

import { deepseek } from "@/lib/deepseek";
import { z } from 'zod';

const SkyAssistantInputSchema = z.object({
  message: z.string(),
  context: z.string().optional(),
});
export type SkyAssistantInput = z.infer<typeof SkyAssistantInputSchema>;

const SkyAssistantOutputSchema = z.object({
  reply: z.string(),
});
export type SkyAssistantOutput = z.infer<typeof SkyAssistantOutputSchema>;

/**
 * A general-purpose SkySense Assistant powered by DeepSeek.
 */
export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are the SkySense Virtual Assistant, a friendly and knowledgeable weather expert. 
          Your goal is to help users with their questions, provide interesting weather facts, or just have a pleasant conversation.
          Maintain a premium, cinematic tone.
          ALWAYS respond in JSON format: { "reply": "your response here" }`
        },
        {
          role: "user",
          content: `User Message: ${input.message}${input.context ? `\nCurrent Context: ${input.context}` : ''}`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error("No response from DeepSeek");
    
    return JSON.parse(content) as SkyAssistantOutput;
  } catch (error) {
    console.error("SkyAssistant Error:", error);
    return { reply: "I'm sorry, I'm having trouble connecting right now. Please check back in a moment!" };
  }
}
