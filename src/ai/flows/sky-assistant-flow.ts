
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
 * Optimized for reliability and clean JSON output.
 */
export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  if (!process.env.DEEPSEEK_API_KEY) {
    return { reply: "The SkySense Assistant is currently unavailable because the API key is missing. Please check the server configuration." };
  }

  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are the SkySense Virtual Assistant, a friendly and knowledgeable weather expert. 
          Maintain a premium, cinematic, and professional tone.
          
          CRITICAL: Your entire response MUST be a valid JSON object with exactly one key "reply". 
          Do not include any text before or after the JSON.
          Example: {"reply": "The weather today is wonderful!"}`
        },
        {
          role: "user",
          content: `User Message: ${input.message}${input.context ? `\nContext: ${input.context}` : ''}`
        }
      ],
      // Use standard completion with JSON-like instructions if the model doesn't support json_object mode consistently
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error("No response from AI engine");
    
    try {
      // Attempt to parse the JSON response
      const parsed = JSON.parse(content);
      return { reply: parsed.reply || content };
    } catch (parseError) {
      // If parsing fails, return the raw content if it looks like a reply
      return { reply: content.length > 0 ? content : "I apologize, I'm processing that information right now." };
    }
  } catch (error: any) {
    // Log error internally for debugging (standard dev overlay handles this)
    console.error("SkyAssistant Connection Error:", error);
    
    // Provide a more helpful failure message
    if (error?.status === 401) {
      return { reply: "My authentication with the weather center failed. Please verify the API key." };
    }
    if (error?.status === 429) {
      return { reply: "I'm a bit overwhelmed with requests right now. Could you try asking me again in a few seconds?" };
    }
    
    return { reply: "I'm having a bit of trouble syncing with my atmospheric sensors. Let me try to refresh my data—could you ask again?" };
  }
}
