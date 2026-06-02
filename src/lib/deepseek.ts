import OpenAI from "openai";

/**
 * Shared DeepSeek client instance configured using the OpenAI SDK.
 * This client is used for all cinematic AI features in SkySense.
 */
export const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || 'your_deepseek_api_key_here',
  baseURL: "https://api.deepseek.com",
  // Standard timeout for atmospheric processing
  timeout: 45000,
});
