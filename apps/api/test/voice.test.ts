import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { openAiCompatible, type LlmProvider } from '../src/voice/provider.js';
import { Session, type AgentSnapshot } from '../src/voice/session.js';
import { ToolRegistry } from '../src/voice/tools.js';
import { isTwilio, relayTwiml, signature } from '../src/voice/twilio.js';

const agent: AgentSnapshot = {
  name: 'A',
  instructions: 'Help.',
  tone: 'kind',
  greeting: 'Hi',
  language: 'en-US',
  fallback: 'Sorry.',
  tools: ['echo'],
};
const ids = { workspaceId: 'w', agentId: 'a', conversationId: 'c' };
const tools = new ToolRegistry().register({
  name: 'echo',
  description: 'e',
  schema: z.object({ v: z.string() }),
  execute: async (i) => i,
});
const make = (provider: LlmProvider) => {
  const sent: any[] = [];
  const saved: string[] = [];
  const store = {
    message: async (r: string, c: string) => saved.push(`${r}:${c}`),
    tool: async (n: string) => saved.push(`tool:${n}`),
  };
  return {
    sent,
    saved,
    session: new Session({
      agent,
      ids,
      context: {},
      tools,
      store,
      provider,
      send: (m) => sent.push(m),
    }),
  };
};

test('tool call is executed and its result spoken', async () => {
  let round = 0;
  const { session, sent, saved } = make(async function* (messages) {
    if (!round++)
      yield {
        toolCalls: [
          { id: '1', type: 'function', function: { name: 'echo', arguments: '{"v":"x"}' } },
        ],
      };
    else yield { text: messages.at(-1)!.content };
  });
  await session.prompt('go');
  await session.close();
  assert.equal(sent[0].token, '{"v":"x"}');
  assert.equal(sent.at(-1).last, true);
  assert.ok(saved.includes('tool:echo'));
});

test('a new prompt silences the stale reply', async () => {
  const { session, sent } = make(async function* (messages) {
    const q = messages.at(-1)!.content;
    await new Promise((r) => setTimeout(r, q === 'first' ? 20 : 0));
    yield { text: q };
  });
  const first = session.prompt('first');
  await new Promise((r) => setImmediate(r));
  await Promise.all([first, session.prompt('second')]);
  assert.deepEqual(
    sent.map((m) => m.token),
    ['second', ''],
  );
});

test('provider failure speaks the fallback', async () => {
  const { session, sent } = make(async function* () {
    throw new Error('down');
  });
  await session.prompt('hi');
  assert.deepEqual(sent, [{ type: 'text', token: 'Sorry.', last: true }]);
});

test('tools reject bad input and unlisted names', async () => {
  const ctx = { ...ids, signal: new AbortController().signal };
  assert.equal((await tools.run('echo', '{"v":1}', ['echo'], ctx)).status, 'invalid');
  assert.equal((await tools.run('echo', '{}', [], ctx)).status, 'denied');
});

test('provider assembles streamed text and split tool arguments', async () => {
  const chunk = (delta: object) => `data: ${JSON.stringify({ choices: [{ delta }] })}\n`;
  const body =
    chunk({ content: 'Hi' }) +
    chunk({ tool_calls: [{ index: 0, id: '1', function: { name: 'echo', arguments: '{"v":' } }] }) +
    chunk({ tool_calls: [{ index: 0, function: { arguments: '"x"}' } }] }) +
    'data: [DONE]\n';
  const provider = openAiCompatible(
    { baseUrl: 'http://x', apiKey: 'k', model: 'm', maxTokens: 10, timeoutMs: 1000 },
    async () => new Response(body),
  );
  const out: any[] = [];
  for await (const d of provider([], [], new AbortController().signal)) out.push(d);
  assert.equal(out[0].text, 'Hi');
  assert.equal(out[1].toolCalls[0].function.arguments, '{"v":"x"}');
});

test('signature check and TwiML escaping', () => {
  assert.ok(isTwilio('t', signature('t', 'https://x/a', { b: '1' }), 'https://x/a', { b: '1' }));
  assert.ok(!isTwilio('t', 'nope', 'https://x/a'));
  assert.ok(
    !relayTwiml({
      url: 'wss://x',
      action: 'https://x',
      greeting: 'A "B" <C>',
      language: 'en-US',
    }).includes('<C>'),
  );
});
