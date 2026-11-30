// Search over the card database only (PRD F6, F11). No outside knowledge:
// every result is a card on this site. Runs in the browser, so what a student
// types never leaves their device.
import MiniSearch from 'minisearch';

export interface SearchDoc {
  id: string;
  title: string;
  description: string;
  where_when: string;
  contact: string;
  run_by: string;
  sections: string;
  pages: string;
  tags: string;
  /** Not searched: where the chat assistant links to (first page) and the card's own link. */
  page_slug: string;
  link: string;
}

// Messages that suggest self-harm or danger. A match puts the crisis numbers
// first (PRD F11 guardrail). Kept broad on purpose: a false positive only
// shows four phone numbers.
const CRISIS_PATTERN = new RegExp(
  [
    'suicid',
    'kill(ing)? (my|him|her|them)sel(f|ves)',
    'end(ing)? (my|it all|my own) ?(life)?\\b',
    "(don'?t|do not) want to (live|be alive|be here)",
    'want(ing)? to die',
    'better off dead',
    'self[- ]?harm',
    '(hurt|harm|cut)(ing)? my ?self',
    'overdos',
    '\\bin danger\\b',
    "(not|isn'?t|don'?t feel|am not|i'?m not) safe\\b",
    '\\bunsafe\\b',
    '\\b(rape|raped|assault|assaulted|abus(e|ed|ive)|stalk(ed|ing|er)?)\\b',
    '(threaten|hurt|hit|follow)(s|ed|ing)? me\\b',
    '\\bcrisis\\b',
  ].join('|'),
  'i',
);

export function isCrisis(query: string): boolean {
  return CRISIS_PATTERN.test(query);
}

const STOP_WORDS = new Set(
  `a about am an and any are as at be been but by can can't cannot could do does don't for from get got had
  has have how i i'm i've if in into is it its just me my need needs of on or our really should so some
  someone something that the their them there this to too us want wants was we what when where which
  who why will with would you your today week now please help`.split(/\s+/),
);

// Plain-language phrasings mapped to the words cards actually use.
const INTENTS: [RegExp, string][] = [
  [/afford|broke|no money|can'?t pay|expensive|cheap|low[- ]income/i, 'free emergency fund pantry CalFresh basic needs loan grant'],
  [/food|groceries|grocery|hungry|eat|meal/i, 'food pantry CalFresh groceries meals'],
  [/rent|landlord|evict|lease|deposit|homeless|unhoused|housing|place to (live|stay)/i, 'housing rent deposit emergency tenant'],
  [/behind in|failing|fail(ed)? a|struggling (in|with) (a |my )?class|grades?|homework|study help|tutor/i, 'tutoring academic coaching advising study'],
  [/talk to (some|any)one|therap|counsel|anxi|depress|stress|lonely|sad|overwhelm|mental health|burn(ed|t)? out/i, 'counseling counselor therapy mental health peer'],
  [/print|printer|scan/i, 'printing print scan'],
  [/laptop|computer|charger|wifi|software/i, 'laptop device lending tech software'],
  [/job|intern|resume|career|work[- ]study/i, 'career jobs internships resume Handshake'],
  [/sick|doctor|nurse|medical|insurance|clinic|vaccin/i, 'medical care clinic insurance nurse Tang'],
  [/visa|immigra|undocumented|ice\b|deport/i, 'immigration undocumented legal visa'],
  [/lawyer|legal|sued?|ticket|citation/i, 'legal attorney clinic advocate'],
  [/club|rso|student org/i, 'student organizations funding grants space'],
  [/bus|bart|shuttle|ride|get home|walk home/i, 'transit shuttle night safety ride'],
  [/kid|child|parent|pregnan|baby/i, 'child care student parents pregnancy lactation'],
  [/disab|accommodat|wheelchair|dsp/i, 'disability accommodations DSP access'],
  [/vote|voting|election|ballot/i, 'vote voting register elections'],
];

function keywords(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'+-]+/gu, ' ')
    .split(' ')
    .filter((word) => word && !STOP_WORDS.has(word))
    .join(' ');
}

export function createSearch(docs: SearchDoc[]) {
  const index = new MiniSearch<SearchDoc>({
    fields: ['title', 'tags', 'sections', 'description', 'pages', 'where_when', 'run_by', 'contact'],
    searchOptions: {
      boost: { title: 3, tags: 2, sections: 2, pages: 1.5 },
      prefix: (term) => term.length > 2,
      fuzzy: (term) => (term.length > 3 ? 0.2 : false),
    },
  });
  index.addAll(docs);

  /** Ids of matching cards, best first. `within` limits results to those ids. */
  return function search(query: string, within?: Set<string>): string[] {
    const scores = new Map<string, number>();
    const add = (text: string, combineWith: 'AND' | 'OR', weight: number) => {
      const hits = text ? index.search(text, { combineWith }) : [];
      for (const hit of hits) scores.set(hit.id, (scores.get(hit.id) ?? 0) + hit.score * weight);
      return hits.length;
    };

    const terms = keywords(query);
    // All the student's words first; any of them if nothing has them all.
    if (!add(terms, 'AND', 2)) add(terms, 'OR', 1);
    for (const [pattern, synonyms] of INTENTS) {
      if (pattern.test(query)) add(synonyms, 'OR', 1);
    }

    const ranked = [...scores]
      .filter(([id]) => !within || within.has(id))
      .sort((a, b) => b[1] - a[1]);
    // Drop the long tail of weak, single-word matches.
    const cutoff = (ranked[0]?.[1] ?? 0) * 0.2;
    return ranked.filter(([, score]) => score >= cutoff).map(([id]) => id);
  };
}

let loaded: Promise<ReturnType<typeof createSearch>> | undefined;

/** Loads the index once per page view. */
export function loadSearch() {
  // BASE_URL: the site may be served from a sub-path (see lib/paths.ts).
  loaded ??= fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/search-index.json`)
    .then((response) => response.json())
    .then(createSearch);
  return loaded;
}
