import { z } from 'zod';

export type ToolContext = {
  workspaceId: string;
  agentId: string;
  conversationId: string;
  signal: AbortSignal;
};
export type Tool<S extends z.ZodType = z.ZodType> = {
  name: string;
  description: string;
  schema: S;
  available?: (ctx: ToolContext) => boolean | Promise<boolean>;
  execute: (input: z.infer<S>, ctx: ToolContext) => Promise<unknown>;
};
export type ToolResult = {
  status: 'ok' | 'invalid' | 'denied' | 'failed';
  input?: unknown;
  output: unknown;
};

export class ToolRegistry {
  private tools = new Map<string, Tool>();

  register<S extends z.ZodType>(tool: Tool<S>) {
    if (this.tools.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`);
    this.tools.set(tool.name, tool as unknown as Tool);
    return this;
  }

  definitions(allowed: string[]) {
    return allowed.flatMap((name) => {
      const t = this.tools.get(name);
      return t
        ? [
            {
              type: 'function' as const,
              function: { name, description: t.description, parameters: z.toJSONSchema(t.schema) },
            },
          ]
        : [];
    });
  }

  async run(
    name: string,
    args: string,
    allowed: string[],
    ctx: ToolContext,
    timeoutMs = 8000,
  ): Promise<ToolResult> {
    const tool = this.tools.get(name);
    const denied: ToolResult = {
      status: 'denied',
      output: { error: 'This action is not available.' },
    };
    if (!tool || !allowed.includes(name)) return denied;
    let timer: NodeJS.Timeout | undefined;
    try {
      if (tool.available && !(await tool.available(ctx))) return denied;
      let raw: unknown;
      try {
        raw = JSON.parse(args || '{}');
      } catch {
        return { status: 'invalid', output: { error: 'Arguments were not valid JSON.' } };
      }
      const parsed = tool.schema.safeParse(raw);
      if (!parsed.success)
        return { status: 'invalid', output: { error: z.prettifyError(parsed.error) } };
      const output = await Promise.race([
        tool.execute(parsed.data, ctx),
        new Promise(
          (_, reject) => (timer = setTimeout(() => reject(new Error('Tool timed out')), timeoutMs)),
        ),
      ]);
      return { status: 'ok', input: parsed.data, output };
    } catch {
      return {
        status: 'failed',
        output: { error: 'The action could not be completed. Do not claim it succeeded.' },
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
