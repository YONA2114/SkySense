
import OpenAI from "openai";

/**
 * Shared DeepSeek client instance configured using the OpenAI SDK.
 * Using a direct OpenAI SDK instance avoids Genkit plugin versioning issues.
 */
export const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
  baseURL: "https://api.deepseek.com",
  // Increased timeout for slower reasoning or generation
  timeout: 60000,
});
