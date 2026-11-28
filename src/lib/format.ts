// Pure helpers with no Astro imports, so node --test can load them directly.

export const RUN_BY_GROUPS = [
  { id: 'asuc', label: 'ASUC' },
  { id: 'student-union', label: 'Student Union' },
  { id: 'campus', label: 'Campus' },
  { id: 'student-orgs', label: 'Student orgs' },
  { id: 'city-off-campus', label: 'City & off-campus' },
] as const;

export type RunByGroup = (typeof RUN_BY_GROUPS)[number]['id'];

/**
 * Maps a Run-by value to the filters it matches (DESIGN.md 5.4).
 * Combined values ("ASUC + Campus") match every filter they name; a
 * qualifier ("Student Union partner", "Campus (ASUC-created)") falls under
 * its first word.
 */
export function runByGroups(runBy: string): RunByGroup[] {
  const groups = runBy.split('+').map((part): RunByGroup => {
    const name = part.trim().toLowerCase();
    if (name.startsWith('asuc')) return 'asuc';
    if (name.startsWith('student union')) return 'student-union';
    if (name.startsWith('student org')) return 'student-orgs';
    if (name.startsWith('campus')) return 'campus';
    if (name.startsWith('city') || name.startsWith('off-campus')) return 'city-off-campus';
    throw new Error(`Unknown "Run by" value: "${runBy}"`);
  });
  return [...new Set(groups)];
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export interface ContactPart {
  text: string;
  href?: string;
}

// Phone numbers, emails and short codes in a contact line, in the formats the
// content plan uses. Anything else stays plain text.
const CONTACT_PATTERN = new RegExp(
  [
    '(?<email>[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+)',
    '(?<vanity>\\d{3}-\\d{3}-[A-Z]{4} \\((?<vanityDigits>\\d{4})\\))',
    '(?<phone>(?:1-)?\\(?\\d{3}\\)?[ -]\\d{3}-\\d{4}(?: ext\\. \\d+)?)',
    '(?<sms>(?<=\\bto )\\d{5,6}\\b)',
    '(?<short>\\b(?:911|988)\\b)',
  ].join('|'),
  'g',
);

/** Splits a contact line into text and tap-to-call / email links (PRD F1). */
export function contactParts(contact: string): ContactPart[] {
  const parts: ContactPart[] = [];
  let last = 0;
  for (const match of contact.matchAll(CONTACT_PATTERN)) {
    const g = match.groups!;
    let href: string;
    if (g.email) href = `mailto:${g.email}`;
    else if (g.vanity) href = `tel:+1${g.vanity.slice(0, 7).replace(/\D/g, '')}${g.vanityDigits}`;
    else if (g.phone) {
      const [number, ext] = g.phone.split(' ext. ');
      const digits = number.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
      href = `tel:+1${digits}${ext ? `;ext=${ext}` : ''}`;
    } else if (g.sms) href = `sms:${g.sms}`;
    else href = `tel:${g.short}`;
    if (match.index > last) parts.push({ text: contact.slice(last, match.index) });
    parts.push({ text: match[0], href });
    last = match.index + match[0].length;
  }
  if (last < contact.length) parts.push({ text: contact.slice(last) });
  return parts;
}
