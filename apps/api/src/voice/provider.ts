export type ToolCall = {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
};
export type ChatMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string; tool_calls?: ToolCall[] }
  | { role: 'tool'; content: string; tool_call_id: string };
export type Delta = { text: string } | { toolCalls: ToolCall[] };
export type LlmProvider = (
  messages: ChatMessage[],
  tools: unknown[],
  signal: AbortSignal,
) => AsyncIterable<Delta>;

type Config = {
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature?: number;
  timeoutMs: number;
};

export function openAiCompatible(config: Config, fetcher: typeof fetch = fetch): LlmProvider {
  return async function* (messages, tools, signal) {
    const response = await fetcher(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      signal: AbortSignal.any([signal, AbortSignal.timeout(config.timeoutMs)]),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: true,
        max_tokens: config.maxTokens,
        temperature: config.temperature,
        ...(tools.length ? { tools } : {}),
      }),
    });
    if (!response.ok || !response.body) throw new Error(`AI provider returned ${response.status}`);
    const calls: ToolCall[] = [];
    const decoder = new TextDecoder();
    let buffer = '';
    for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const data = line.startsWith('data:') ? line.slice(5).trim() : '';
        if (!data || data === '[DONE]') continue;
        const delta = JSON.parse(data).choices?.[0]?.delta;
        if (delta?.content) yield { text: delta.content };
        for (const part of delta?.tool_calls ?? []) {
          const call = (calls[part.index] ??= {
            id: '',
            type: 'function',
            function: { name: '', arguments: '' },
          });
          call.id ||= part.id ?? '';
          call.function.name += part.function?.name ?? '';
          call.function.arguments += part.function?.arguments ?? '';
        }
      }
    }
    if (calls.length) yield { toolCalls: calls.filter(Boolean) };
  };
}
