
import {genkit} from 'genkit';
import {openai} from 'genkitx-openai';

/**
 * Genkit instance configured for DeepSeek via OpenAI-compatible plugin.
 */
export const ai = genkit({
  plugins: [
    openai({
      apiKey: process.env.DEEPSEEK_API_KEY,
      configuration: {
        baseURL: 'https://api.deepseek.com/v1',
      },
    }),
  ],
});
