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
 * Uses a robust parsing strategy to handle various AI output formats.
 */
export async function skyAssistant(input: SkyAssistantInput): Promise<SkyAssistantOutput> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  
  if (!apiKey || apiKey === 'your_deepseek_api_key_here') {
    return { reply: "The SkySense Assistant is awaiting its activation key. Please configure the DEEPSEEK_API_KEY in the environment settings." };
  }

  try {
    const completion = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are the SkySense Virtual Assistant, a premium, cinematic weather expert. 
          Your tone is sophisticated, helpful, and slightly futuristic.
          
          CRITICAL: Your entire response MUST be a valid JSON object with exactly one key "reply".
          Do not include any markdown code blocks or additional text.
          
          Example: {"reply": "The current atmospheric conditions are looking quite favorable for your evening walk."}`
        },
        {
          role: "user",
          content: `User Message: ${input.message}${input.context ? `\nContext: ${input.context}` : ''}`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content?.trim();
    if (!content) throw new Error("No response content from AI");

    try {
      // Robust JSON parsing: remove markdown blocks if the model accidentally included them
      const jsonStr = content.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
      const parsed = JSON.parse(jsonStr);
      return { reply: parsed.reply || content };
    } catch (parseError) {
      // If it's not valid JSON but has text, return the text as a fallback
      return { reply: content };
    }
  } catch (error: any) {
    console.error("SkyAssistant Error:", error);
    
    // Friendly contextual error messages
    if (error?.status === 401) return { reply: "I'm having trouble verifying my credentials. Please check the API key configuration." };
    if (error?.status === 429) return { reply: "I'm currently handling a high volume of atmospheric data. Could you please try again in a few seconds?" };
    
    return { reply: "I'm having a bit of trouble syncing with my atmospheric sensors. Let me try to refresh my data—could you ask again?" };
  }
}
