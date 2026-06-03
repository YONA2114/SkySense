'use server';

/**
 * @fileOverview A refined SkySense Assistant with calm, atmospheric intelligence and local intent detection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SkyAssistantInputSchema = z.object({
  message: z.string().describe('The message from the user.'),
  context: z.string().optional().describe('Optional context about the current weather view.'),
  // Weather metrics for local intelligence
  temperature: z.number().optional(),
  humidity: z.number().optional(),
  rainProbability: z.number().optional(),
  uvIndex: z.number().optional(),
  airQuality: z.number().optional(),
  condition: z.string().optional(),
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
  Your tone is sophisticated, minimal, and reassuring.
  Avoid overly technical or robotic language. Use short, helpful sentences.
  If the user asks for clothing advice, provide stylish and practical recommendations based on the provided weather context.`,
  prompt: `User Message: {{{message}}}
  {{#if context}}Context: {{{context}}}{{/if}}
  Current Atmosphere:
  - Temp: {{temperature}}°C
  - Condition: {{condition}}
  - Rain Probability: {{rainProbability}}%
  - UV: {{uvIndex}}
  - AQI: {{airQuality}}`,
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
    const msg = input.message.toLowerCase();

    // Layer 1: Local Instant Greetings
    if (msg.match(/\b(hi|hello|hey|yo|greetings)\b/)) {
      return { 
        reply: `${getNaturalGreeting()} How can I help you today?`,
        isLimited: true
      };
    }

    // Layer 2: Smart Outfit & Clothing Intent
    const outfitKeywords = ["wear", "outfit", "clothes", "dress", "jacket", "hoodie", "suit", "shoes"];
    if (outfitKeywords.some(keyword => msg.includes(keyword))) {
      const temp = input.temperature ?? 20;
      const rain = input.rainProbability ?? 0;
      let advice = "";

      if (temp > 28) advice = "Light breathable fabrics like linen or cotton are ideal for this warmth.";
      else if (temp > 18) advice = "Comfortable casual layers would work well. A light shirt or dress is perfect.";
      else if (temp > 10) advice = "Layering is recommended. A stylish sweater or a classic trench coat is a great choice.";
      else advice = "Thermal layers and an insulated coat are vital for the current cold.";

      if (rain > 40) advice += " Given the precipitation risk, carrying a sleek umbrella or waterproof shell is wise.";
      
      return { reply: advice, isLimited: true };
    }

    // Layer 3: Rain & Umbrella Intent
    if (msg.includes("rain") || msg.includes("umbrella") || msg.includes("wet")) {
      const rain = input.rainProbability ?? 0;
      if (rain > 40) return { reply: `Atmospheric data shows a ${rain}% probability of precipitation. An umbrella is recommended.`, isLimited: true };
      return { reply: "The local horizon looks clear of significant precipitation for now.", isLimited: true };
    }

    // Layer 4: Health & Environment (UV/AQI)
    if (msg.includes("sun") || msg.includes("uv") || msg.includes("skin") || msg.includes("hot")) {
      const uv = input.uvIndex ?? 0;
      if (uv > 6) return { reply: `UV radiation is currently high (${uv}). High-SPF protection and polarized eyewear are essential if you're heading out.`, isLimited: true };
      return { reply: "UV levels are stable. Standard sun awareness is sufficient.", isLimited: true };
    }

    if (msg.includes("air") || msg.includes("breath") || msg.includes("aqi") || msg.includes("pollution")) {
      const aqi = input.airQuality ?? 0;
      if (aqi > 100) return { reply: `Air quality is currently moderate to poor (${aqi} AQI). Sensitive individuals should take atmospheric precautions.`, isLimited: true };
      return { reply: `The air quality is excellent (${aqi} AQI). It's a perfect time for outdoor activity.`, isLimited: true };
    }

    // Layer 5: Advanced Query (Gemini AI)
    try {
      const { output } = await prompt(input);
      if (output) return { ...output, isLimited: false };
    } catch (error) {
      console.warn("SkySense AI Core Busy: Using fallback atmospheric intelligence.");
    }

    // Layer 6: Randomized Atmospheric Fallbacks
    const fallbacks = [
      "I'm keeping an eye on the local horizon for you. Most systems are stable.",
      "Atmospheric monitoring is active. Your dashboard is receiving live data correctly.",
      "Systems are stable. I can help with core weather tracking and atmospheric awareness.",
      "Live weather tracking remains operational. I'm currently in a lightweight mode to prioritize core data."
    ];
    
    return { 
      reply: fallbacks[Math.floor(Math.random() * fallbacks.length)],
      isLimited: true
    };
  }
);
