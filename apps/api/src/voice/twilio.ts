import { createHmac, timingSafeEqual } from 'node:crypto';

export function signature(token: string, url: string, params: Record<string, string> = {}) {
  const data =
    url +
    Object.keys(params)
      .sort()
      .map((k) => k + params[k])
      .join('');
  return createHmac('sha1', token).update(data).digest('base64');
}

export function isTwilio(
  token: string | undefined,
  header: unknown,
  url: string,
  params?: Record<string, string>,
) {
  if (!token || typeof header !== 'string') return false;
  const a = Buffer.from(header);
  const b = Buffer.from(signature(token, url, params));
  return a.length === b.length && timingSafeEqual(a, b);
}

const xml = (v: string) => v.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function relayTwiml(o: {
  url: string;
  action: string;
  greeting: string;
  language: string;
  voice?: string;
}) {
  const voice = o.voice ? ` voice="${xml(o.voice)}"` : '';
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Connect action="${xml(o.action)}"><ConversationRelay url="${xml(o.url)}" welcomeGreeting="${xml(o.greeting)}" language="${xml(o.language)}"${voice}/></Connect></Response>`;
}
