// Turns docs/content-plan.md into src/content/resources.json.
//
// Each `##` heading is a page, each `###` a section and each table row a card.
// Rows that share a title become one record with several placements (PRD:
// "one record, two placements"). Where a later row words a field differently,
// the difference is kept as an override on that placement.
//
// Run: npm run content:import

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('../docs/content-plan.md', import.meta.url));
const OUT = fileURLToPath(new URL('../src/content/resources.json', import.meta.url));

// Page number in the content plan -> site slug. Page 13 was dropped (PRD).
const PAGES = {
  1: 'health-wellness',
  2: 'safety-crisis-support',
  3: 'food-housing-money',
  4: 'academic-support',
  5: 'advocacy-legal-help',
  6: 'identity-community',
  7: 'career-research',
  8: 'clubs-organizations',
  9: 'create-make',
  10: 'getting-around',
  11: 'voting-service-sustainability',
  12: 'free-perks-entertainment',
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const clean = (cell) => cell.replace(/\\([_~*\[\]])/g, '$1').trim();
const blank = (cell) => (cell === '—' || cell === '' ? null : cell);

function parseLinks(cell) {
  const links = [];
  for (const match of cell.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    links.push({ label: clean(match[1]), url: match[2] });
  }
  return links;
}

function parseVerifiedDate(markdown) {
  const match = markdown.match(/Last verified (\w{3})\w* (\d{1,2}), (\d{4})/);
  if (!match) throw new Error('No "Last verified <date>" line in the content plan');
  const month = MONTHS.indexOf(match[1].toLowerCase()) + 1;
  return `${match[3]}-${String(month).padStart(2, '0')}-${match[2].padStart(2, '0')}`;
}

export function parseContentPlan(markdown) {
  const lastVerified = parseVerifiedDate(markdown);
  const pages = [];
  const records = new Map();
  let page = null;
  let section = null;

  for (const raw of markdown.split('\n')) {
    const line = raw.trim();

    const pageHeading = line.match(/^## (\d+)\. (.+)$/);
    if (pageHeading) {
      const slug = PAGES[Number(pageHeading[1])];
      page = slug ? { slug, name: clean(pageHeading[2]), lead: '', sections: [] } : null;
      section = null;
      if (page) pages.push(page);
      continue;
    }
    if (line.startsWith('## ')) {
      page = null;
      section = null;
      continue;
    }
    if (!page) continue;

    if (line.startsWith('### ')) {
      // "Eat on Campus (Student Union)" -> "Eat on Campus"
      const name = clean(line.slice(4)).replace(/\s*\([^)]*\)$/, '');
      section = { id: slugify(name), name, note: '' };
      page.sections.push(section);
      continue;
    }

    if (line.startsWith('|')) {
      if (!section) continue;
      const cells = line.slice(1, -1).split(' | ').map(clean);
      if (cells.length !== 6 || cells[0] === 'Resource' || /^-+$/.test(cells[0])) continue;

      const needsVerification = cells[0].includes('⚠️');
      const title = cells[0].replace('⚠️', '').trim();
      const [link, ...extraLinks] = parseLinks(cells[5]);
      if (!link) throw new Error(`"${title}" (${page.name}) has no link`);

      const row = {
        run_by: cells[1],
        description: cells[2],
        where_when: blank(cells[3]),
        contact: blank(cells[4]),
        url: link.url,
        link_label: link.label,
        extra_links: extraLinks,
      };
      const placement = { page: page.slug, section: section.id };

      const existing = records.get(title);
      if (!existing) {
        records.set(title, {
          id: slugify(title),
          title,
          ...row,
          tags: [],
          last_verified: lastVerified,
          owner: null,
          needs_verification: needsVerification,
          placements: [placement],
        });
      } else {
        for (const [key, value] of Object.entries(row)) {
          if (JSON.stringify(value) !== JSON.stringify(existing[key])) placement[key] = value;
        }
        existing.needs_verification ||= needsVerification;
        existing.placements.push(placement);
      }
      continue;
    }

    // Plain paragraph: the page lead, or a note under a section heading.
    if (line && !line.startsWith('#')) {
      if (section && !section.note) section.note = clean(line);
      else if (!section && !page.lead) page.lead = clean(line);
    }
  }

  const ids = new Set();
  for (const record of records.values()) {
    if (ids.has(record.id)) throw new Error(`Duplicate id "${record.id}"`);
    ids.add(record.id);
  }

  return { last_updated: lastVerified, pages, resources: [...records.values()] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = parseContentPlan(readFileSync(SOURCE, 'utf8'));
  writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
  const placements = data.resources.reduce((n, r) => n + r.placements.length, 0);
  console.log(`${data.pages.length} pages, ${data.resources.length} records, ${placements} cards -> ${OUT}`);
}
