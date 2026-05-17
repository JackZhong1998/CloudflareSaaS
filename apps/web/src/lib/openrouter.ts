const OPENROUTER_BASE = "https://openrouter.ai/api/v1";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatCompletionOptions = {
  model?: string;
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
};

export async function createChatCompletion(
  apiKey: string,
  options: ChatCompletionOptions,
) {
  const response = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "Cloudflare SaaS",
    },
    body: JSON.stringify({
      model: options.model ?? "openai/gpt-4o-mini",
      messages: options.messages,
      max_tokens: options.maxTokens ?? 1024,
      temperature: options.temperature ?? 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter error: ${response.status} ${error}`);
  }

  return response.json() as Promise<{
    id: string;
    model: string;
    choices: Array<{ message: { role: string; content: string } }>;
    usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
  }>;
}
