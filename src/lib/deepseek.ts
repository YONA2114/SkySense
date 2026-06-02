
import OpenAI from "openai";

/**
 * Shared DeepSeek client instance configured using the OpenAI SDK.
 */
export const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});
