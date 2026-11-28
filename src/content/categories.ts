// The 12 pages, in nav order (PRD: by urgency, then frequency of use).
// `code` picks the tint/ink pair in tokens.css. `blurb` is the home tile line.
// Page leads, sections and cards come from resources.json.
export const CATEGORIES = [
  { slug: 'health-wellness', code: 'hw', name: 'Health & Wellness', blurb: 'Counseling, medical care, places to recharge' },
  { slug: 'safety-crisis-support', code: 'sc', name: 'Safety & Crisis Support', blurb: 'Crisis lines, getting home safely, immigration help' },
  { slug: 'food-housing-money', code: 'fh', name: 'Food, Housing & Money', blurb: 'Free food, housing help, emergency funds' },
  { slug: 'academic-support', code: 'ac', name: 'Academic Support', blurb: 'Tutoring, study spaces, printing, class issues' },
  { slug: 'advocacy-legal-help', code: 'al', name: 'Advocacy & Legal Help', blurb: 'Free advocates, legal help, filing complaints' },
  { slug: 'identity-community', code: 'ic', name: 'Identity & Community', blurb: 'Cultural centers, LGBTQ+, disability, international' },
  { slug: 'career-research', code: 'cr', name: 'Career & Research', blurb: 'Jobs, internships, research openings' },
  { slug: 'clubs-organizations', code: 'co', name: 'Clubs & Organizations', blurb: 'Grants, booking rooms, club rules' },
  { slug: 'create-make', code: 'cm', name: 'Create & Make', blurb: 'Makerspaces, media gear, design and art' },
  { slug: 'getting-around', code: 'ga', name: 'Getting Around', blurb: 'Transit passes, shuttles, night rides, bikes' },
  { slug: 'voting-service-sustainability', code: 'vs', name: 'Voting, Service & Sustainability', blurb: 'Register to vote, volunteer, go green' },
  { slug: 'free-perks-entertainment', code: 'fp', name: 'Free Perks & Entertainment', blurb: 'Free software, museums, borrowing, lockouts' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
