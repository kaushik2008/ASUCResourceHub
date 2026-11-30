import type { APIRoute } from 'astro';
import data from '../content/resources.json';
import { allCards } from '../lib/content';
import type { SearchDoc } from '../lib/search';

export const GET: APIRoute = () => {
  const docs: SearchDoc[] = allCards.map((card) => {
    const record = data.resources.find((r) => r.id === card.id)!;
    // Index every wording a record uses across its placements.
    const all = (key: 'description' | 'where_when' | 'contact') =>
      [...new Set([record[key], ...record.placements.map((p) => (p as Record<string, unknown>)[key])])]
        .filter(Boolean)
        .join(' ');
    return {
      id: card.id,
      title: card.title,
      description: all('description'),
      where_when: all('where_when'),
      contact: all('contact'),
      run_by: card.run_by,
      sections: [...new Set(card.sections)].join(' '),
      pages: card.pages.map((p) => p.name).join(' '),
      tags: card.tags.join(' '),
      page_slug: card.pages[0].slug,
      link: card.url,
    };
  });
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json' } });
};
