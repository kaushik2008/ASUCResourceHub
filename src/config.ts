// Site-wide settings. The name is still an open question in the PRD and
// DESIGN.md, so every screen shows this placeholder until one is chosen.
export const SITE = {
  name: '[Site name]',
  tagline: 'Every ASUC, Student Union & campus resource',
  description:
    'Find any ASUC, Student Union or campus resource at UC Berkeley by what you need, not by which office runs it.',
};

// Footer "key source links" (PRD F8).
export const SOURCES = [
  { label: 'asuc.org', url: 'https://asuc.org/services/' },
  { label: 'studentunion.berkeley.edu', url: 'https://studentunion.berkeley.edu/services-and-centers/' },
  { label: 'uhs.berkeley.edu', url: 'https://uhs.berkeley.edu' },
  { label: 'basicneeds.berkeley.edu', url: 'https://basicneeds.berkeley.edu' },
  { label: 'supportal.berkeley.edu', url: 'https://supportal.berkeley.edu' },
];

// The four numbers PRD F1 requires, by record id. They are shown first when a
// search suggests self-harm or danger (PRD F11 guardrail). The build fails if
// any of these ids is missing from the content.
export const CRISIS_IDS = [
  'ucpd-emergency-from-a-cell',
  'uhs-after-hours-counseling',
  '988-suicide-and-crisis-lifeline',
  'path-to-care-care-line',
];

export const FORMS_ENDPOINT: string = import.meta.env.PUBLIC_FORMS_ENDPOINT ?? '';
