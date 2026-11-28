# PRD: ASUC Berkeley Student Resource Directory

Nov 28, 2026 · @Konshu

## Overview

We are building one website where a Berkeley student can find any ASUC, Student Union or campus resource by what they need, not by which office runs it. Tagline: *Centralize the decentralized list of ASUC resources for Berkeley students.*

**Problem.** Help is spread across asuc.org, studentunion.berkeley.edu, uhs.berkeley.edu, basicneeds.berkeley.edu, Supportal and dozens of office pages. Each one is organized by org chart. A student who needs food, a printer or a crisis line has to know which office to look under first, and most don't.

**Solution.** A directory of 12 need-based pages. Each page holds sections of resource cards with the same fields every time. A search bar with an AI assistant, filters and a "suggest a resource" form sit on top.

**Source documents.** The OCTO Resource Project brief (features, sketches, category list) and the [content plan](https://claude.ai/artifact/Ltbjtm4cqCfawfhfqoFFXs) (13 pages, every card drafted).

## Goals and success metrics

The site succeeds if a student finds the right resource in under a minute and comes back next time instead of Googling.

**Goals**

1. One place for every ASUC and Student Union resource, sorted by student need.
2. A student reaches the right card in 3 clicks or one search.
3. Crisis numbers live on the Safety & Crisis Support page and are always correct.
4. Content stays current: every card carries a last-verified date and has an owner.

**Non-goals for v1**

- Accounts, logins or saved favorites.
- Booking, applying or paying through the site. Cards link out to the office that does it.
- Covering every department-level resource on campus. Department tutoring and similar go in later.
- A native mobile app. The site must work well on phones instead.

**Success metrics** (targets are proposals; set them with OCTO)

| Metric | Target | How measured |
| --- | --- | --- |
| Monthly unique visitors | 2,000 by end of first full semester | Privacy-friendly analytics (Plausible or similar) |
| Searches that end in a card click | 60%+ | Search and click events |
| Cards verified in the last 120 days | 95%+ | Last-verified date per card |
| Broken outbound links | 0 at any weekly check | Automated link checker |
| Resource suggestions submitted | 20+ per semester | Suggest-a-resource form |

## Users and user stories

The main user is a student who is struggling with something ongoing (money, food, housing, classes, belonging) and doesn't know which office handles it. Acute crisis is a smaller, secondary case.

| User | What they need | Example story |
| --- | --- | --- |
| New student (first-year, transfer) | A map of what exists | "As a transfer, I want one page of everything for transfers, so I don't miss free help." |
| Student in a hard moment | The right line or office, fast | "As a student in crisis at 2 am, I want a number I can call right now on whatever page I'm on." |
| Student with a practical task | Where and when | "As a student with a paper due, I want the nearest open printer and its hours." |
| Student from a specific community | Resources for their identity or situation | "As a student parent, I want childcare and lactation spaces in one place." |
| Club leader | Money, rooms, rules | "As a club treasurer, I want ASUC grant deadlines and how to book a room." |
| ASUC and OCTO staff | Keep content correct | "As a maintainer, I want to update a card's hours without touching code." |
| Contributor | Add what's missing | "As a student, I want to suggest a resource the site doesn't list." |

## Scope and information architecture

v1 ships 12 category pages and a home page, following the content plan. The brief lists "10 need-based categories" but names 11, and the content plan has 13. **Decided:** 12 pages. The content plan's ASUC Directory page was dropped on Nov 28, 2026.

| # | Page | Sections | Maps to brief category |
| --- | --- | --- | --- |
| 1 | Health & Wellness | Counseling · Substance Use, Nutrition & Health Ed · Medical & Insurance · Sexual Health · Spaces to Recharge · Meditation & Prayer Rooms · ASUC Health Advocacy | Mental Health & Wellness |
| 2 | Safety & Crisis Support | 24/7 Crisis Lines · Sexual Violence · Reporting Harassment & Bias · Getting Home Safely · Emergency Alerts · Online Safety · Immigration & ICE | Safety/ICE |
| 3 | Food, Housing & Money | Start Here · Food · Eat on Campus · Low-Cost Shopping · Housing · Emergency Money & Aid | Basic Needs |
| 4 | Academic Support | Tutoring · Study Spaces · Printing & Tech · Academic Advocacy · Academic Flexibility · Affordability & Devices | Academics |
| 5 | Advocacy & Legal Help | Student Advocate's Office · Legal Help · Discrimination & Complaints · Police Accountability | Legal Assistance |
| 6 | Identity & Community | Cultural Centers · Gender & LGBTQ+ · Student Experience Programs · Student Parents · Disability · International Students · Religious Life · Living Communities | Identity + International |
| 7 | Career & Research | Career Services · Research · STEM & Experiential | New |
| 8 | Clubs & Organizations | Funding & Grants · Booking Spaces · Services for Clubs · Rules & Safety | Club Resources |
| 9 | Create & Make | Makerspaces · Media, Design & Art | Creative Labs |
| 10 | Getting Around | Transit Passes · Shuttles · Night Travel · Bikes · Scooters | Transportation |
| 11 | Voting, Service & Sustainability | Voting · Public Service · Sustainability | Voting Assistance |
| 12 | Free Perks & Entertainment | Software · Arts & Museums · Entertainment · Borrow & Stream · Everyday Services · Lockouts | New |

**Rules**

- A resource that fits two pages appears on both (one record, two placements).
- Crisis numbers live only on page 2 (Safety & Crisis Support), and mental-health lines also appear on page 1. No site-wide banner or header link.
- The vertical nav bar lists all 12 pages in this order. Order is by urgency, then frequency of use.

## Functional requirements

P0 ships at launch. P1 follows within a month. P2 waits until the directory has real traffic.

| ID | Feature | Requirement | Priority |
| --- | --- | --- | --- |
| F1 | Crisis numbers | Listed in full on the Safety & Crisis Support page: 911, UHS after-hours (855) 817-5667, 988, Care Line (510) 643-2005. Tap-to-call on mobile. Not shown site-wide. | P0 |
| F2 | Vertical nav bar | Lists all 12 pages. Collapses to a menu on mobile. Current page is highlighted. | P0 |
| F3 | Home page | Title, 1–2 sentence about line, search bar, and a grid of 12 category cards (name + one-line description), per the sketch. | P0 |
| F4 | Category page | Page title, filters, search within page, then sections of resource cards in a grid. | P0 |
| F5 | Resource card | Title, Run-by badge, 1–2 line description, where & when, contact, link button. Same layout everywhere. | P0 |
| F6 | Keyword search | Searches card titles, descriptions, sections and tags across all pages. Typo-tolerant. Results show which page each card is on. | P0 |
| F7 | Filters | Filter by Run by (ASUC, Student Union, Campus, City/County, Off-campus) and by section. Add "Open now" once hours data is structured. | P0 (Run by, section) / P1 (Open now) |
| F8 | Footer | "Last updated" date for the site, key source links, contact for corrections. | P0 |
| F9 | Suggest a resource | Its own page, opened from the nav's "Suggest a resource" button. Two modes: Add a new resource / Fix a listing. Fields: resource name, link, which page (select), who runs it (select), what it offers, where and when (optional), email (optional). Shows a "What happens next" panel, then a confirmation screen after submit. Goes to a review queue, never straight onto the site. | P1 |
| F10 | Report a problem | "Something wrong?" link on every card opens a Report a problem popup, pre-filled with the listing and its page. Fields: what's wrong (hours changed, broken link, closed, wrong info, other), details, email (optional). Same review queue as F9. | P1 |
| F11 | AI assistant | Natural-language search box ("I can't afford groceries") that answers only from site cards and links to them. Built with the Berkeley Goggles chatbot team. | P0 |

**AI assistant guardrails (F11)**

- Answers only from the card database. No outside knowledge, no made-up hours or numbers.
- Every answer cites and links the cards it used.
- Any message that suggests self-harm or danger returns the crisis numbers first, with no other generation.
- No chat logs kept with identifying data. State this next to the box.
- If it can't find a match, it says so and offers keyword search.

## Content model and maintenance

Each resource is one record, stored once and placed on one or more pages. Stale content is the main way this kind of directory fails, so every record has an owner and a verified date.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | slug | Yes | Stable, used in report-a-problem links |
| title | text | Yes | Card title |
| run\_by | enum | Yes | ASUC, Student Union, Campus, City/County, Off-campus |
| description | text, max 160 chars | Yes | 1–2 lines |
| placements | list of page + section | Yes | One or more |
| location | text | No | Building and room |
| hours | structured (day, open, close) + note | No | Structured hours enable "Open now" |
| contact | phone / email | No |  |
| url | link | Yes | Card button |
| tags | list | No | Search synonyms ("therapy", "CAPS", "printing") |
| last\_verified | date | Yes | Shown on the card |
| owner | person | Yes | Who re-checks it |
| needs\_verification | yes/no | Yes | Replaces the ⚠️ flags in the content plan |

**Sourcing.** v1 content comes from the content plan, compiled from asuc.org, studentunion.berkeley.edu, uhs.berkeley.edu, basicneeds.berkeley.edu and Supportal. Every ⚠️ item is verified before launch.

**Maintenance**

- Each of the 12 pages has a named owner on the OCTO team.
- Full re-verification at the start of each semester, since hours change each term.
- Weekly automated link check; broken links open a task for the page owner.
- Suggestions and problem reports are reviewed within 7 days.
- Crisis numbers on pages 1 and 2 are checked monthly.

## Design, accessibility and technical requirements

The layout follows the team sketches: a vertical nav on the left, a hero with search on the home page, and a card grid on every category page.

**Working design (chosen Nov 28, 2026): Bento × Ask-first.** Bento's look (Plus Jakarta Sans, warm grey ground, rounded white tiles, one color-coded badge per category) with Ask-first's home layout: the assistant and suggestion chips on top, then "Or browse by category" with all 12 categories. See the [UI themes canvas](https://claude.ai/artifact/L68cLhwkwz1MdxPk4PXL9A).

**Design**

- Name and brand in the style of other OCTO projects (BerkeleyTime, Berkeley Goggles, BearBites): short, 2–3 syllables. Name is still open.
- Grid: 4 cards per row on desktop, 2 on tablet, 1 on phone.
- Run-by badges use a consistent color per source, with a text label too (never color alone).
- Crisis numbers appear only on the Safety & Crisis Support and Health & Wellness pages, styled like any other resource card.

**Accessibility** (non-negotiable: the audience includes students with disabilities)

- WCAG 2.1 AA: contrast, keyboard navigation, visible focus, screen-reader labels on badges, map pins and buttons.
- The AI assistant works fully by keyboard and screen reader, and keyword search stays available beside it.
- Plain-language descriptions, at about an 8th-grade reading level.

**Technical**

- Mobile-first. Most first visits will come from phones via Instagram or QR codes.
- Pages load in under 2 seconds on a phone on campus Wi-Fi.
- Content lives in an editable store (headless CMS, Airtable or a database) so non-engineers can update cards without a deploy.
- Static or server-rendered pages, so content is crawlable and search engines index each resource.
- Privacy: no ad trackers; aggregate analytics only; suggest-a-resource email is optional.
- Host under OCTO's existing setup. Stack is the dev team's call.

## Milestones, risks and open questions

The AI assistant is scoped in phase 1 and ships with the P0 directory; the suggest and report forms follow launch. Dates are not set yet; add them once the team agrees on a launch target.

&#91;embedded content: roadmap · 4 phases, 2 gates\]

Nothing goes public until every crisis number is verified and the site passes an accessibility check.

**Risks**

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Hours and links go stale | Students lose trust after one wrong answer | Owner per page, last-verified date on every card, semester re-check, weekly link check |
| Wrong crisis or safety info | Real harm to a student | Monthly check, two-person review for any change to crisis numbers on pages 1 or 2 |
| AI assistant invents an answer | Wrong hours, wrong office, wrong number | Answer only from cards, cite every card, crisis override; test it hardest in beta |
| Scope creep from 12 pages and many sections | Launch slips into next semester | P0 list is fixed; new sections go through suggestions after launch |
| Overlap with Supportal and Berkeley Goggles | Students see three sites doing one job | Agree on positioning with both; link to each where it fits |
| Team turnover at semester end | Site is abandoned | Handoff doc, content editable without code, ownership written into OCTO roles |

**Open questions**

- [x] Final page count: 12 (ASUC Directory dropped).
- [ ] Site name and domain.
- [ ] Launch date and who owns each of the 12 pages.
- [ ] Where content lives: CMS, Airtable or database?
- [ ] Is the AI assistant a shared Berkeley Goggles service, or built for this site?
- [ ] Does ASUC need to approve content in the Directory and Advocacy pages before launch?
- [ ] Where do suggestions and problem reports land (Google Form, Airtable, CMS queue), and who reviews them each week?
