// Chat assistant (PRD F11): finds matching cards in the browser, then asks the
// `assistant` Edge Function to answer from those cards only.
import { ASSISTANT_URL, SUPABASE_KEY } from '../config';
import { url } from './paths';
import { loadSearch, type SearchDoc } from './search';

export interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

/** A piece of an answer: plain text, or a citation of a card by id. */
export type Part = { text: string } | { id: string };

/** Splits "[[card-id]]" citations out of a reply. */
export function splitCitations(text: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ id: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** Where a card lives on this site: its first page, scrolled to the card. */
export const cardHref = (doc: SearchDoc) => url(`/${doc.page_slug}/#${doc.id}`);

let docsLoaded: Promise<Map<string, SearchDoc>> | undefined;

function loadDocs() {
  // Same file loadSearch fetches, so the browser serves it from cache.
  docsLoaded ??= fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/search-index.json`)
    .then((response) => response.json())
    .then((docs: SearchDoc[]) => new Map(docs.map((doc) => [doc.id, doc])));
  return docsLoaded;
}

/**
 * Cards for this question, best first. A follow-up ("what are their hours?")
 * has few words of its own, so the previous question's matches come after.
 */
export async function findCards(question: string, previous?: string): Promise<SearchDoc[]> {
  const [search, docs] = await Promise.all([loadSearch(), loadDocs()]);
  const ids = new Set(search(question).slice(0, 8));
  if (previous) for (const id of search(previous).slice(0, 4)) ids.add(id);
  return [...ids].map((id) => docs.get(id)!).filter(Boolean);
}

export const assistantEnabled = Boolean(ASSISTANT_URL);

/** Asks the Edge Function. Throws if it can't be reached or fails. */
export async function ask(turns: Turn[], cards: SearchDoc[]): Promise<string> {
  const response = await fetch(ASSISTANT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(SUPABASE_KEY ? { apikey: SUPABASE_KEY } : {}),
    },
    body: JSON.stringify({
      messages: turns,
      cards: cards.map(({ id, title, run_by, pages, description, where_when, contact }) => ({
        id,
        title,
        run_by,
        pages,
        description,
        where_when,
        contact,
      })),
    }),
  });
  if (!response.ok) throw new Error(String(response.status));
  const { reply } = await response.json();
  if (!reply) throw new Error('empty reply');
  return reply;
}
