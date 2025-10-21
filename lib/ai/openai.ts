import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in environment variables');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * OpenAI API ユーティリティ関数
 */

export async function checkApiKey(): Promise<boolean> {
  try {
    await openai.models.list();
    return true;
  } catch (error) {
    console.error('OpenAI API Key validation failed:', error);
    return false;
  }
}

export function logApiUsage(model: string, tokens: { input: number; output: number }) {
  if (process.env.DEBUG === 'true') {
    console.log(`[API Usage] Model: ${model}`);
    console.log(`  Input tokens: ${tokens.input}`);
    console.log(`  Output tokens: ${tokens.output}`);
  }
}


