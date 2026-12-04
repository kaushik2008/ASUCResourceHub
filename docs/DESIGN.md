# DESIGN.md — Berkeley Student Resource Directory

Single source of truth for UI work on the resource directory (working name: `[Site name]` — **[NEEDS INPUT]**).

**Source of truth:** Figma file *Berkeley Resource Directory — Bento × Ask-first* (`u6rI7pdNium7xNdpTCoYFY`).
- **Components** page: tokens, text styles, icons, components.
- **Screens** page:
  - Home and the 12 category pages (desktop, 1440)
  - Suggest a resource page, its sent confirmation, and the Report a problem popup
  - Mobile Home, open Menu, Academic Support and Suggest a resource (390)
  - Dark-mode Home and Academic Support

Values were read from, or added to, that file on Nov 28, 2026. Every color, padding, gap and corner radius on the screens is bound to a variable.

## Changes made in code after this file was written (Nov 29, 2026)

The site now differs from the Figma file and from the sections below in these ways. Where they disagree, this list and `src/styles/tokens.css` are current. The Figma file has not been updated.

- **Home hero is light.** `bg/hero` is `#E6E8F6` in Light mode (Dark mode keeps `#262B49`). Text on it uses `text/on-hero` and `text/on-hero-muted`, which replace `text/on-dark` and `text/on-dark-muted`; `focus/ring-on-hero` replaces `focus/ring-on-dark`. Suggestion chips are 70% white in Light mode.
- **Home hero is smaller on desktop.** Headline uses `Heading/H1` (44) instead of `Display` (56); padding 32 / 36; radius `3xl`.
- **Category pages have no Run-by filter.** The Section chips moved from the header into the filter bar, and they now filter: "All" plus one chip per section. Off = tint fill with ink text; on = ink fill with tint text. Run-by badges stay on cards.
- **Sizes follow the window width.** Everything is drawn at `--scale` (`tokens.css`), which changes smoothly with the window: 1 to 1.15 on phones (never below 1, so touch targets stay 44 px), 1 to 1.1 on tablets, and on desktop 0.85 on a small laptop window, 0.9 at 1440 px, 1.2 at 1920 px, up to 1.25. Past 2000 px the page gets side margins.
- **Content fills the shell.** The 1076 px and 1144 px content max widths are gone, and the shell cap is 2000 px instead of 1440 px.
- **Sidebar.** A Light/Dark switch sits under "Suggest a resource". Nav rows tighten on short windows so the nav fits without scrolling, and no scrollbar is drawn.

There is **no codebase yet** (no global CSS, theme config or Tailwind config). When code is written, generate its tokens from the Figma variables below; don't hand-copy hex values. Anything still undecided is marked **[NEEDS INPUT]**.

---

## 1. Visual Aesthetic & Vibe

Warm, friendly "bento" layout: a soft warm-grey canvas, rounded white tiles and cards with no shadows, and one pastel color per category used as a quiet code, not decoration. The home page leads with a single deep-indigo hero holding the AI "Ask" bar, then a calm grid of category tiles. Category pages are dense, scannable card grids (3 per row on desktop, 1 on mobile) where every resource shows the same fields. The tone is approachable and low-stigma for students who are struggling: heavy rounded type for headings, plain regular text for anything people read.

---

## 2. Color Tokens & Roles

All colors are Figma variables. Code should expose them as CSS custom properties with the same names, swapping `/` for `-` (e.g. `bg/page` → `--bg-page`).

### 2.1 Core tokens — collection `Bento` (modes: Light, Dark)

| Token | Light | Dark | Role |
|---|---|---|---|
| `bg/page` | `#F1F0EC` | `#111318` | Page background; also the "Where & when" box, filter-bar chips and search fill |
| `bg/page-hover` | `#E7E5DE` | `#232733` | Hover for anything filled with `bg/page` |
| `bg/surface` | `#FFFFFF` | `#1B1E26` | Cards, tiles, nav panel, filter bar, inputs, modals |
| `bg/surface-hover` | `#F7F6F2` | `#232733` | Hover for clickable surfaces (category tiles) |
| `bg/hero` | `#1E2235` | `#262B49` | Home hero only |
| `accent/yellow` | `#FFD66B` | `#FFD66B` | Hero tag and Ask button only |
| `accent/yellow-hover` | `#FFC93D` | `#FFC93D` | Ask button hover |
| `action/primary` | `#16181D` | `#EEF0F3` | Primary buttons, on-state filter chips |
| `action/primary-hover` | `#2C2F36` | `#D6D9DF` | Primary hover |
| `action/on-primary` | `#FFFFFF` | `#16181D` | Text and icons on `action/primary` |
| `text/primary` | `#16181D` | `#EEF0F3` | Headings and body text |
| `text/muted` | `#4E535E` | `#A4A9B6` | Descriptions, metadata, placeholders, footer |
| `text/on-dark` | `#FFFFFF` | `#FFFFFF` | Text on the hero |
| `text/on-dark-muted` | `#C9CCE0` | `#C9CCE0` | Secondary text on the hero |
| `text/on-accent` | `#16181D` | `#16181D` | Text on yellow |
| `border/input` | `#8C909A` | `#6B7080` | 1 px border on inputs and fields **only** |
| `border/subtle` | `#E3E1DA` | `#2C303A` | Reserved for dividers. Not used on any screen yet |
| `focus/ring` | `#3B5BDB` | `#8FA8FF` | 2 px focus ring everywhere except the hero |
| `focus/ring-on-dark` | `#FFD66B` | `#FFD66B` | Focus ring on the hero (Ask bar, Ask button, suggestion chips) |
| `state/disabled-bg` | `#E7E5DE` | `#2A2D36` | Disabled fills |
| `state/disabled-text` | `#8C909A` | `#6B7080` | Disabled text and icons (exempt from contrast rules) |
| `overlay/scrim` | `#16181D` @ 55% | `#000000` @ 65% | Behind modals |
| `overlay/hero-chip` | `#FFFFFF` @ 12% | same | Suggestion chips. Hover stacks this fill twice |
| `overlay/chip-on-tint` | `#FFFFFF` @ 70% | `#000000` @ 25% | Off-state Section chips on category headers |

### 2.2 Status colors (in `Bento`)

| Status | `-fg` Light | `-bg` Light | `-fg` Dark | `-bg` Dark | Icon |
|---|---|---|---|---|---|
| success | `#1E6B43` | `#DDF2E3` | `#DDF2E3` | `#1D4836` | `check` |
| warning | `#7A4E00` | `#FFEFC7` | `#FFEFC7` | `#4F3811` | `circle-alert` |
| error | `#A8261B` | `#FDE4E1` | `#FDE4E1` | `#692220` | `circle-alert` |
| info | `#12306B` | `#DCE7FB` | `#DCE7FB` | `#16284C` | `info` |

Use them only through the **Alert** component and the Field error state. Never use status colors to decorate a category.

### 2.3 Category palette — collection `Category` (modes: Light, Dark)

Each category has `XX/tint` (backgrounds) and `XX/ink` (text, active states, dot strokes). In Dark mode the tint becomes a deep shade and the ink becomes the light pastel, so the same bindings work in both modes.

| # | Category | Code | Tint L | Ink L | Tint D | Ink D |
|---|---|---|---|---|---|---|
| 01 | Health & Wellness | HW | `#FFE1D6` | `#5A1E0B` | `#3E1E17` | `#FFE1D6` |
| 02 | Safety & Crisis Support | SC | `#FCE2EC` | `#5A1430` | `#3E182C` | `#FCE2EC` |
| 03 | Food, Housing & Money | FH | `#DDF2E3` | `#11452B` | `#163329` | `#DDF2E3` |
| 04 | Academic Support | AC | `#DCE7FB` | `#12306B` | `#16284C` | `#DCE7FB` |
| 05 | Advocacy & Legal Help | AL | `#EAE1FB` | `#38206B` | `#2B1F4C` | `#EAE1FB` |
| 06 | Identity & Community | IC | `#F6E3F7` | `#4D1752` | `#361A3E` | `#F6E3F7` |
| 07 | Career & Research | CR | `#FFEFC7` | `#4D3500` | `#362B11` | `#FFEFC7` |
| 08 | Clubs & Organizations | CO | `#D6F1F0` | `#0B4644` | `#123437` | `#D6F1F0` |
| 09 | Create & Make | CM | `#FBE0EA` | `#5A0F33` | `#3E162D` | `#FBE0EA` |
| 10 | Getting Around | GA | `#E5F3D6` | `#24451A` | `#20331F` | `#E5F3D6` |
| 11 | Voting, Service & Sustainability | VS | `#DAEDF9` | `#0D3F63` | `#133048` | `#DAEDF9` |
| 12 | Free Perks & Entertainment | FP | `#F2EBCB` | `#3F3400` | `#2F2A11` | `#F2EBCB` |

Where category colors appear:
- Category header: tint fill, ink text.
- Code badge on the category header: ink fill, tint text.
- Code badge on home tiles: tint fill, ink text.
- Active nav item, nav dots, Run-by badges.
- Section chips: on = ink fill with tint text; off = `overlay/chip-on-tint` with ink text.

### 2.4 Dark mode

- Switch via variable modes: set `Bento` and `Category` to **Dark** on the root (Figma: explicit mode on the frame). See screens `D1 · Dark · Home` and `D2 · Dark · Academic Support`.
- In code, map the Dark mode to `prefers-color-scheme: dark` plus a manual toggle. Toggle placement: **[NEEDS INPUT]**.

### 2.5 Contrast (WCAG 2.1, checked)

- Every text pairing in both modes is **≥ 4.5:1**. The lowest values:
  - Light: `text/muted` on `bg/page`, 6.76:1.
  - Category ink/tint pairs: 8.97–11.06:1 in Light, 11.26–12.56:1 in Dark.
- Focus rings and input borders meet the **3:1** non-text rule against the background they sit on:
  - `focus/ring` on page 4.97 / surface 5.67; Dark 8.15 / 7.31.
  - `focus/ring-on-dark` on the hero, 11.29.
  - `border/input` on surface 3.20 (Light) / 3.38 (Dark).
- `border/input` is only 2.80:1 on `bg/page`. **Fields must sit on `bg/surface`**: the Search Input sits on the white filter bar, and modal fields on the modal.

---

## 3. Typography

### 3.1 Family

- **Plus Jakarta Sans** only (Google Fonts). Weights: 400, 500, 600, 700, 800.
- Code stack: `"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif`.

### 3.2 Text styles (all defined in Figma)

| Style | Weight | Size | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `Display` | 800 | 56 | 102% | −3.5% | Home hero headline (desktop) |
| `Display/Mobile` | 800 | 34 | 105% | −3% | Home hero headline (mobile) |
| `Heading/H1` | 800 | 44 | 104% | −3% | Category page title (desktop) |
| `Heading/H1 Mobile` | 800 | 30 | 108% | −3% | Category page title (mobile) |
| `Heading/H2` | 800 | 26 | 120% | −2% | Section headings, modal titles |
| `Heading/H3` | 800 | 18 | 122% | −1% | Resource card title |
| `Heading/H4` | 800 | 19 | 122% | −1% | Category tile name |
| `Logo` | 800 | 20 | 120% | −2% | Wordmark |
| `Body/Lead` | 400 | 16 | 150% | 0 | Header lead, hero description |
| `Body/Regular` | 400 | 15 | 150% | 0 | Body, modal body |
| `Body/Medium` | 400 | 14 | 150% | 0 | Card description, alert message, counts |
| `Body/Small` | 400 | 13 | 145% | 0 | Metadata, "Where & when" value, footer |
| `Caption` | 400 | 12 | 145% | 0 | "Verified" line, "Something wrong?" (underlined), field helper |
| `Label/Button Large` | 800 | 16 | 140% | 0 | Ask button, Code badge on headers |
| `Label/Button` | 700 | 14 | 140% | 0 | Button labels, on-state chips |
| `Label/Chip` | 600 | 14 | 140% | 0 | Off-state chips, suggestion chips |
| `Label/Nav` | 500 | 14 | 150% | 0 | Nav item |
| `Label/Nav Active` | 700 | 14 | 150% | 0 | Active nav item |
| `Label/Bold` | 700 | 13 | 140% | 0 | Field labels, "Where & when" heading |
| `Label/Breadcrumb` | 600 | 13 | 140% | 0 | Breadcrumb |
| `Label/Badge` | 800 | 12 | 130% | 0 | Run-by badge, tile code/count, hero tag |
| `Input/Ask` | 500 | 17 | 150% | 0 | Ask bar text |
| `Input/Search` | 400 | 15 | 150% | 0 | Search and field text |

No size outside this table is allowed.

---

## 4. Spacing & Layout

### 4.1 Breakpoints and shells

| Breakpoint | Shell | Cards per row | Tiles per row | Page padding |
|---|---|---|---|---|
| **Desktop** ≥ 1200 px (designed at 1440) | 280 px sidebar + main | 3 (372 px) | 4 | Home: 40 / 40 / 24 / 24. Category: 16 / 16 / 24 / 0 (sidebar provides the left gutter) |
| **Tablet** 768–1199 px | Top bar + menu drawer (as mobile) | 2 | 3 | 24 |
| **Mobile** < 768 px (designed at 390) | Top bar + full-screen menu | 1 (full width) | 2 | 16 |

- Tablet isn't drawn in Figma. It follows these rules using the mobile shell.
- **Max widths:**
  - Shell: 1440 px, centered above that.
  - Home content column: 1076 px.
  - Category content: 1144 px.
  - Modal: 560 px.
- **Sidebar (desktop):** 280 wide, padding 16. White Nav panel: radius 24, padding 20 / 12, item gap 2. Holds the logo, 12 nav items and "Suggest a resource".
- **Top bar (mobile and tablet):** white, padding 10 / 16. Logo left, 44 × 44 Icon Button (`menu`) right; it becomes `x` when the menu is open.
- **Mobile menu:** full screen, white, padding 16. Nav items full width, then "Suggest a resource".
- **Horizontal-scroll rows on mobile:** Section chips and Run-by chips stay on one line and scroll sideways. Don't wrap them.

### 4.2 Spacing scale — collection `Spacing`

`space/0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 32, 36, 40, 48` (px). All auto-layout padding and gaps on screens and components are bound to these variables.

| Use | Value |
|---|---|
| Grid gaps (cards, tiles) | 14 desktop, 12 mobile |
| Card internal stack | 10 |
| Chip rows | 6 (section/filter), 8 (suggestions) |
| Nav list | 2 |
| Section gap on home | 36 |

New spacing must come from this scale. If a new value is needed, add it as a variable first.

### 4.3 Radius scale — collection `Radius`

| Token | px | Use |
|---|---|---|
| `radius/dot` | 3 | Nav dots |
| `radius/badge` | 11 | Tile Code badge (36 px) |
| `radius/sm` | 12 | Nav items, inputs, fields, secondary button, icon button |
| `radius/md` | 14 | Primary button, "Where & when" box, header Code badge, alerts |
| `radius/lg` | 16 | Ask button |
| `radius/xl` | 20 | Filter bar, Ask bar |
| `radius/2xl` | 24 | Cards, tiles, nav panel, mobile hero and header |
| `radius/3xl` | 28 | Desktop category header, modal |
| `radius/4xl` | 32 | Desktop home hero |
| `radius/pill` | 999 | Badges, all chips, hero tag |

---

## 5. Component Rules

All components are on the Figma **Components** page. Use instances and their properties; don't detach (except the Modal's Content slot, see 5.5).

### 5.0 Interaction states — global rules

| State | Rule |
|---|---|
| **Hover** | Swap to the `-hover` token for that fill (`action/primary-hover`, `accent/yellow-hover`, `bg/page-hover`, `bg/surface-hover`). Off-state Section chips go to `bg/surface`; on-state Section chips go to 90% opacity; Suggestion chips double their 12% white. |
| **Pressed** | Hover fill at **88% opacity**. |
| **Focus** (keyboard, `:focus-visible`) | **2 px ring**: `focus/ring` (or `focus/ring-on-dark` on the hero). Outside the shape for buttons, chips and tiles; inside for nav items and inputs. Never remove focus styles. |
| **Disabled** | Fill `state/disabled-bg`, text and icons `state/disabled-text`, no ring, no hover. |
| **Motion** | 150 ms ease-out for hover and press color changes; 200 ms ease-out for the modal fading in and moving up 8 px. Honor `prefers-reduced-motion` (no movement, instant color). |
| **Touch targets** | **Minimum 44 × 44.** Every chip, button, nav item, icon button and input is ≥ 44 tall. Text links ("Something wrong?", footer links) get a 44 px hit area in code with no visual change. |

### 5.1 Buttons — component set `Button` (Variant × State)

| Variant | Height | Padding | Radius | Default fill | Label | Icon | Use |
|---|---|---|---|---|---|---|---|
| **Primary** | 44 | 0 × 18, gap 8 | `md` 14 | `action/primary` | `Label/Button`, `action/on-primary` | `arrow-up-right` 16 px (on for external links) | Resource links, Submit |
| **Accent** | 52 | 0 × 26 | `lg` 16 | `accent/yellow` | `Label/Button Large`, `text/on-accent` | off | **Ask only**, hero only |
| **Secondary** | 44 | 0 × 18 | `sm` 12 | `bg/page` | `Label/Button`, `text/primary` | off | Cancel, Suggest a resource |

- States: Default, Hover, Pressed, Focus, Disabled (all three variants). Properties: `Label` (text), `Show icon` (boolean).
- **Icon Button**: 44 × 44, radius `sm`, fill `bg/page`; states Default, Hover (`bg/page-hover`), Focus. Swap the icon instance. In code it must have an `aria-label`.
- **Text link** ("Something wrong?"): `Caption`, `text/muted`, underlined, 44 px hit area.
- Resource cards currently draw their link button as the Primary default inside the card component. In code, render it with the Button component.

### 5.2 Cards

**Resource Card** (component):
- Width set by the grid; height hugs. Padding 22, gap 10, radius `2xl` 24, fill `bg/surface`.
- **No border and no shadow.** Not interactive as a whole; only its button and link are.
- Fixed order:
  1. Run-by badge
  2. Title (`Heading/H3`)
  3. Description (`Body/Medium`)
  4. "Where & when" box (fill `bg/page`, radius `md`, padding 10 / 12, gap 2)
  5. Contact (`Body/Small` muted, optional)
  6. Actions row: Primary button + "Something wrong?" link, space-between
  7. "Verified [date]" (`Caption` muted)
- Properties: `Run by`, `Title`, `Description`, `Where & when`, `Contact`, `Link label`, `Show contact`.
- Contact text format is `Contact: <value>`. When there's no contact, set `Show contact` to false. Never show "—".

**Category Tile** (component set, State = Default / Hover / Focus):
- 176 tall on desktop, 196 on mobile; width set by the grid. Padding 20, radius `2xl`, fill `bg/surface` (hover `bg/surface-hover`, focus ring outside).
- Top row: Code badge (36 × 36, radius `badge`, tint fill, ink `Label/Badge`) + count (ink `Label/Badge`, "N resources").
- Bottom: name (`Heading/H4`), description (`Body/Small` muted).
- The whole tile is one link.

**Hero** (home, not a component):
- Fill `bg/hero`, radius `4xl` (desktop) / `2xl` (mobile), padding 48 / 20–24, gap 18 / 14.
- Contents in order: tag pill, Display headline, `Body/Lead` description, Ask Bar, Suggestion chips.

**Category Header** (not a component):
- Tint fill, radius `3xl` (desktop) / `2xl` (mobile), padding 36 / 20–24, gap 14 / 12.
- Contents in order: breadcrumb, title row (52 px Code badge in ink, radius `md`, plus H1 in ink), `Body/Lead` lead, count line, Section chips.

### 5.3 Inputs

**Search Input** (State = Default / Hover / Focus / Filled / Disabled):
- 44 tall, radius `sm`, padding 0 × 14, gap 8, fill `bg/page`, 1 px `border/input` inside (hover: `text/muted`; focus: 2 px `focus/ring`).
- 18 px `search` icon muted; text `Input/Search`.
- Width 240 in the desktop filter bar, full width on mobile. Property `Placeholder`.

**Field** (State = Default / Focus / Error / Disabled × Type = Input / Textarea), for forms and modals:
- Label (`Label/Bold`).
- Box: 48 tall (Textarea: 120 tall, text top-aligned, 12 top padding), radius `sm`, padding 0 × 14, fill `bg/surface`, 1 px `border/input`; focus 2 px `focus/ring`; error 2 px `status/error-fg`. Textarea has Default, Focus and Error states.
- Optional `chevron-down` for selects.
- Helper (`Caption` muted). The Error state shows a `circle-alert` icon and the helper in `status/error-fg`, e.g. "This field is required."
- Properties: `Label`, `Placeholder`, `Helper`, `Show chevron`.

**Ask Bar** (State = Default / Focus):
- Fill `bg/surface`, radius `xl`, padding 6, gap 8.
- Input area 52 tall with a 20 px `search` icon and `Input/Ask` text.
- Accent Button "Ask" on the right. Focus: 2 px `focus/ring-on-dark` outside.
- Placeholder: "I can't afford groceries this week" on desktop, "Ask anything…" on mobile.
- Helper below: "Answers come only from resources on this site, with links."

### 5.4 Badges, chips and nav

| Component | Height | Padding | Radius | On / Active | Off / Default | Other states |
|---|---|---|---|---|---|---|
| **Filter Chip** (Run by) | 44 | 0 × 16 | pill | `action/primary` fill, `Label/Button` `action/on-primary` | `bg/page` fill (in the filter bar), `Label/Chip` `text/primary` | Hover, Focus (both); Disabled (off) |
| **Section Chip** | 44 | 0 × 14 | pill | ink fill, `Label/Button` tint | `overlay/chip-on-tint`, `Label/Chip` ink | Hover, Focus |
| **Suggestion Chip** (hero) | 44 | 0 × 16 | pill | — | `overlay/hero-chip`, `Label/Chip` white | Hover, Focus (yellow ring) |
| **Run-by Badge** (in card) | hug | 4 × 10 | pill | — | tint fill, `Label/Badge` ink | not interactive |
| **Hero Tag** | hug | 6 × 12 | pill | — | `accent/yellow`, `Label/Badge` `text/on-accent` | not interactive |
| **Nav Item** | 45 | 12 × 10, gap 10 | `sm` | tint fill, ink dot, `Label/Nav Active` ink | no fill; tint dot with 1 px ink stroke; `Label/Nav` `text/primary` | Hover (`bg/page`), Focus (inside ring) |

**Run-by filter set:** All · ASUC · Student Union · Campus · Student orgs · City & off-campus.
- Combined source values ("Student Union + Campus", "ASUC + Campus", "Campus + Student org") match **every** filter they name.
- "Off-campus" and "City/County" both fall under **City & off-campus**.
- "Student Union partner" and "Campus (ASUC-created / ASUC referendum)" fall under their first word.

### 5.5 Modals — component `Modal`

- Width 560 (mobile: full width minus 16 px margins), fill `bg/surface`, radius `3xl` 28, padding 32, gap 20, on `overlay/scrim`.
- Contents in order:
  1. Header row: Title (`Heading/H2`) and Close Icon Button (`x`)
  2. Body (`Body/Regular` muted)
  3. **Content** slot (vertical, gap 16; detach only this slot to add Fields)
  4. Actions, right-aligned: Secondary (Cancel), then Primary (Submit)
- **Behavior in code:** Esc and scrim click close it. Focus moves to the first field when it opens, is trapped inside while it's open, and returns to the trigger when it closes. Page scroll is locked.
- **When to use a modal:** only for short, in-context tasks (≤ 4 fields). Longer forms get their own page (see 5.9).
- **Reference:** `15 · Popup · Report a problem`, opened from a card's "Something wrong?" link.
  - Fields: Listing (pre-filled, e.g. "Moffitt Library · Academic Support", helper "Filled in from the card you clicked."), What's wrong? (select: hours changed, broken link, closed, wrong info, other), Details (Textarea), Your email (optional).
  - Submit label: "Send report".

### 5.6 Alerts — component set `Alert` (Status = Success / Warning / Error / Info)

- Fill `status/*-bg`, radius `md`, padding 12 × 16, gap 10, 20 px icon and `Body/Medium` message in `status/*-fg`.
- Use for form results and stale-information notices, not for decoration.

### 5.7 Shadows and elevation

**None.** The file has no effect styles and no layer effects. Elevation comes from surface color only: `bg/surface` on `bg/page`, and the modal over `overlay/scrim`.

### 5.8 Icons — Lucide

- Library: **Lucide** (`lucide-react` / `lucide` in code). 24 × 24 grid, 2 px stroke, round caps and joins, stroke = `currentColor`.
- In Figma: components named `icon/<lucide-name>`, strokes bound to `text/primary`.
- Available now: `arrow-up-right`, `arrow-right`, `search`, `x`, `menu`, `chevron-right`, `chevron-down`, `check`, `circle-alert`, `info`, `plus`, `map-pin`, `clock`, `mail`, `flag`.
- Sizes: 16 (in buttons), 18 (search input), 20 (icon buttons, alerts, Ask bar), 24 (default).
- External links use `arrow-up-right`. Resource cards still show a "↗" text glyph in the Figma card component; code should use the icon.

### 5.9 Page pattern — Suggest a resource

Reference frames: `13 · Suggest a resource`, `14 · Suggest a resource · Sent`, `M4 · Mobile · Suggest a resource`.

- **Entry point:** the "Suggest a resource" button at the bottom of the nav panel (desktop) or mobile menu. On this page the button shows its active state: `action/primary` fill with `action/on-primary` text. No category nav item is active.
- **Header:** a white `bg/surface` card (not a category tint). Radius `3xl` / mobile `2xl`, padding 36 / 20.
  - Breadcrumb "Home / Suggest a resource" in muted text.
  - H1.
  - `Body/Lead` muted: "Know about help for Berkeley students that isn't listed here, or found a listing that's wrong? Tell us and we'll review it within 7 days."
- **Layout:**
  - Desktop: Form card (fills the width) + 360 px aside, gap 14.
  - Mobile: Form, then aside, stacked.
  - Form card: `bg/surface`, radius `2xl`, padding 32 / 20, gap 20.
- **Form, in order:**
  1. "What would you like to do?" with Filter Chips: **Add a new resource** (on) / **Fix a listing**. Fix a listing switches to the Report a problem fields.
  2. Resource name
  3. Link (helper "Website, sign-up form or Instagram page.")
  4. Which page should it go on? (select)
  5. Who runs it? (select)
  6. What does it offer? (Textarea, helper "One or two sentences is enough.")
  7. Where and when (optional)
  8. Your email (optional; helper "Only used to follow up. We won't share it.")
  9. Actions: Primary "Submit suggestion" + Secondary "Cancel". Side by side on desktop, full-width stacked on mobile.
  - Required fields: name, link, page, what it offers. Mark optional fields "(optional)"; don't use asterisks.
  - On submit with missing required fields, show the Field Error state on each, and move focus to the first one.
- **Aside:**
  - "What happens next" card: 4 numbered steps with 28 px `bg/page` number circles.
    1. "It goes to a review queue. Nothing is posted automatically."
    2. "The team checks it against the official source within 7 days."
    3. "If it fits, it's added to the right page with a 'Verified' date."
    4. "If you left an email, we'll tell you what happened."
  - Info Alert under it pointing to "Something wrong?" for fixing a listing.
- **Sent state:** same shell and header. A confirmation card holds:
  - Success Alert: "Thanks — your suggestion was sent for review."
  - H2: "We'll review it within 7 days".
  - Lead text.
  - Primary "Back to home" + Secondary "Suggest another".

---

## 6. Do's and Don'ts

**Do**
- Use only variables: `Bento` (core, state, status, overlay), `Category`, `Spacing`, `Radius`. Add a variable before using a new value.
- Keep each category's tint/ink pair together, and use that category's pair everywhere on its page.
- Use Plus Jakarta Sans and only the text styles in 3.2.
- Use components with their properties and states (Button, Icon Button, Resource Card, Category Tile, Nav Item, Filter/Section/Suggestion Chip, Search Input, Field, Ask Bar, Modal, Alert).
- Give every interactive element visible hover and focus states and a 44 × 44 minimum target.
- Put form fields on `bg/surface`.
- Use Lucide icons at 2 px stroke.
- Test every new screen in both Light and Dark modes.

**Don't**
- **No shadows, no gradients.** The only border is the 1 px `border/input` on inputs; the only other stroke is the 2 px focus ring.
- Don't use `bg/hero` or `accent/yellow` outside the home hero. Yellow appears only on the hero tag and the Ask button.
- Don't use category colors outside their category, mix two categories in one component, or use status colors as category colors.
- Don't put pastel text on white or white text on a pastel tint.
- Don't add a crisis banner, header crisis link or crisis tile. Per the PRD, crisis numbers live only on the Safety & Crisis Support and Health & Wellness pages, as normal resource cards.
- Don't show "—" for missing data; hide the field.
- Don't introduce new font sizes, spacing values, radii or colors outside the tokens.
- Don't wrap Section or Run-by chips on mobile; they scroll sideways.
- Don't remove focus outlines or use emoji as icons.

**[NEEDS INPUT]**
- Site name and logo (every screen shows `[Site name]`).
- Where the Light/Dark toggle lives, if there is one besides the system setting.
- A tablet (768–1199 px) mock, if you want one drawn rather than just the rules in 4.1.
