// The site's AI assistant (PRD F11), as a Supabase Edge Function.
//
// The browser searches the card database itself and sends the student's
// message with the best-matching cards. This function asks Claude to answer
// from those cards only and to cite them as [[card-id]]; the site turns the
// citations into links. Nothing is stored.
//
// Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   ANTHROPIC_API_KEY  required, from console.anthropic.com
//   ANTHROPIC_MODEL    optional, defaults to claude-haiku-5-5
//   ALLOWED_ORIGINS    optional, comma-separated, e.g. https://wolf9999.github.io
//                      (defaults to any origin)
//
// Deploy with JWT verification off: the site sends the publishable key,
// which is not a JWT. supabase/config.toml sets this for the CLI.

const API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODEL = Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-5-5';
const ORIGINS = (Deno.env.get('ALLOWED_ORIGINS') || '*').split(',').map((o) => o.trim());

// Limits keep each request small and stop the endpoint being used as a
// general-purpose chatbot.
const MAX_TURNS = 6;
const MAX_MESSAGE = 600;
const MAX_CARDS = 12;
const MAX_FIELD = 700;

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

interface CardIn {
  id: string;
  title: string;
  run_by?: string;
  pages?: string;
  description?: string;
  where_when?: string;
  contact?: string;
}

const SYSTEM = `You are the help assistant on a UC Berkeley student resource directory. Students tell you what they're dealing with; you point them to the right resources on this site.

Rules:
- Use ONLY the resources inside <resources>. No outside knowledge. Never invent or guess hours, phone numbers, emails, eligibility, costs or links.
- Recommend the 1 to 3 most relevant resources. Cite each one by writing its id in double square brackets, exactly as given, e.g. [[uhs-counseling]]. The site turns these into links, so don't write URLs.
- For each, say in a sentence what it offers and the first step, using only details stated in the resource.
- If nothing in <resources> fits, say so plainly and suggest browsing the categories or using "Suggest a resource". Don't stretch a weak match.
- If the student mentions danger, self-harm or an emergency, tell them first to call 911, or call or text 988, before anything else.
- If they ask for something that isn't about finding help or resources (homework answers, essays, code, opinions), say briefly that you can only help find resources on this site.
- Write warmly and plainly, at about an 8th-grade reading level. Keep it under 120 words. Plain text only: no headings, no bold, no tables.`;

function corsHeaders(origin: string | null): Record<string, string> {
  const allow = ORIGINS.includes('*') ? '*' : origin && ORIGINS.includes(origin) ? origin : ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

const clip = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function readTurns(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  const turns = value
    .filter((t) => t && (t.role === 'user' || t.role === 'assistant'))
    .map((t) => ({ role: t.role, content: clip(t.content, MAX_MESSAGE) }) as Turn)
    .filter((t) => t.content)
    .slice(-MAX_TURNS);
  // The conversation must start and end with the student.
  while (turns.length && turns[0].role !== 'user') turns.shift();
  return turns.length && turns[turns.length - 1].role === 'user' ? turns : [];
}

function readCards(value: unknown): CardIn[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_CARDS)
    .map((c) => ({
      id: clip(c?.id, 120),
      title: clip(c?.title, 200),
      run_by: clip(c?.run_by, 120),
      pages: clip(c?.pages, 200),
      description: clip(c?.description, MAX_FIELD),
      where_when: clip(c?.where_when, MAX_FIELD),
      contact: clip(c?.contact, MAX_FIELD),
    }))
    .filter((c) => /^[a-z0-9-]+$/.test(c.id) && c.title);
}

function formatCards(cards: CardIn[]): string {
  if (!cards.length) return '<resources>\n(none matched)\n</resources>';
  const lines = cards.map((c) =>
    [
      `id: ${c.id}`,
      `title: ${c.title}`,
      c.run_by && `run by: ${c.run_by}`,
      c.pages && `on pages: ${c.pages}`,
      c.description && `offers: ${c.description}`,
      c.where_when && `where & when: ${c.where_when}`,
      c.contact && `contact: ${c.contact}`,
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return `<resources>\n${lines.join('\n---\n')}\n</resources>`;
}

Deno.serve(async (request) => {
  const headers = corsHeaders(request.headers.get('Origin'));
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (!API_KEY) return json({ error: 'ANTHROPIC_API_KEY is not set.' }, 500);

  let input: { messages?: unknown; cards?: unknown };
  try {
    input = await request.json();
  } catch {
    return json({ error: 'Send JSON.' }, 400);
  }

  const turns = readTurns(input.messages);
  if (!turns.length) return json({ error: 'No question.' }, 400);
  const cards = readCards(input.cards);

  // The cards go with the latest question, so the model reads them in context.
  const last = turns[turns.length - 1];
  const messages = [
    ...turns.slice(0, -1),
    { role: 'user', content: `${formatCards(cards)}\n\nStudent: ${last.content}` },
  ];

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SYSTEM, messages }),
  });

  if (!response.ok) {
    console.error('Anthropic API error', response.status, await response.text());
    return json({ error: 'The assistant is unavailable right now.' }, 502);
  }

  const data = await response.json();
  const reply = (data.content ?? [])
    .filter((block: { type: string }) => block.type === 'text')
    .map((block: { text: string }) => block.text)
    .join('')
    .trim();

  return json({ reply });
});
