import data from '../content/resources.json';
import { CATEGORIES } from '../content/categories';
import { CRISIS_IDS } from '../config';
import { runByGroups, type RunByGroup } from './format.ts';

export interface Link {
  label: string;
  url: string;
}

interface Fields {
  run_by: string;
  description: string;
  where_when: string | null;
  contact: string | null;
  url: string;
  link_label: string;
  extra_links: Link[];
}

interface Placement extends Partial<Fields> {
  page: string;
  section: string;
}

interface Resource extends Fields {
  id: string;
  title: string;
  tags: string[];
  last_verified: string;
  owner: string | null;
  needs_verification: boolean;
  placements: Placement[];
}

/** One card as it appears on one page: the record with that placement's overrides applied. */
export interface Card extends Fields {
  id: string;
  title: string;
  tags: string[];
  last_verified: string;
  needs_verification: boolean;
  page: string;
  section: string;
  groups: RunByGroup[];
}

const resources = data.resources as Resource[];

function toCard(resource: Resource, placement: Placement): Card {
  const { placements, owner, ...record } = resource;
  const card = { ...record, ...placement };
  return { ...card, groups: runByGroups(card.run_by) };
}

export const lastUpdated = data.last_updated;

export const pages = CATEGORIES.map((category) => {
  const page = data.pages.find((p) => p.slug === category.slug);
  if (!page) throw new Error(`No content for page "${category.slug}"`);
  const sections = page.sections.map((section) => ({
    ...section,
    cards: resources.flatMap((resource) =>
      resource.placements
        .filter((p) => p.page === page.slug && p.section === section.id)
        .map((p) => toCard(resource, p)),
    ),
  }));
  return {
    ...category,
    lead: page.lead,
    sections,
    count: sections.reduce((total, section) => total + section.cards.length, 0),
  };
});

export type Page = (typeof pages)[number];

export const pageBySlug = new Map(pages.map((page) => [page.slug as string, page]));

/** Every record once, shown as its first placement, with all the pages it is on. */
export const allCards = resources.map((resource) => ({
  ...toCard(resource, resource.placements[0]),
  pages: [...new Set(resource.placements.map((p) => p.page))].map((slug) => {
    const page = pageBySlug.get(slug)!;
    return { slug, name: page.name, code: page.code };
  }),
  sections: resource.placements.map(
    (p) => pageBySlug.get(p.page)!.sections.find((s) => s.id === p.section)!.name,
  ),
}));

export const crisisCards = CRISIS_IDS.map((id) => {
  const card = allCards.find((c) => c.id === id);
  if (!card) throw new Error(`Crisis record "${id}" is missing from the content`);
  return card;
});
