import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseContentPlan } from '../scripts/import-content.mjs';
import { contactParts, runByGroups } from '../src/lib/format.ts';
import { createSearch, isCrisis } from '../src/lib/search.ts';

const data = JSON.parse(readFileSync(new URL('../src/content/resources.json', import.meta.url), 'utf8'));

test('resources.json is in sync with docs/content-plan.md', () => {
  const plan = readFileSync(new URL('../docs/content-plan.md', import.meta.url), 'utf8');
  assert.deepEqual(parseContentPlan(plan), data, 'run `npm run content:import`');
});

test('12 pages with the card counts shown on the Figma home tiles', () => {
  const counts = data.pages.map((page) =>
    data.resources.reduce((n, r) => n + r.placements.filter((p) => p.page === page.slug).length, 0),
  );
  assert.deepEqual(counts, [32, 36, 27, 31, 18, 59, 17, 29, 13, 14, 12, 24]);
});

test('every record has the required fields and no "—" placeholders', () => {
  const sections = new Set(data.pages.flatMap((page) => page.sections.map((s) => `${page.slug}/${s.id}`)));
  for (const r of data.resources) {
    assert.ok(r.id && r.title && r.run_by && r.description && r.last_verified, r.id);
    assert.ok(r.description.length <= 160, `${r.id}: description over 160 characters`);
    assert.match(r.url, /^https?:\/\//, r.id);
    assert.ok(r.placements.length >= 1, r.id);
    for (const p of r.placements) assert.ok(sections.has(`${p.page}/${p.section}`), `${r.id}: unknown placement`);
    assert.ok(!JSON.stringify(r).includes('"—"'), r.id);
    runByGroups(r.run_by); // throws on a value the filters don't know
  }
});

test('the four crisis numbers are on Safety & Crisis Support (PRD F1)', () => {
  const onPage = data.resources
    .filter((r) => r.placements.some((p) => p.page === 'safety-crisis-support'))
    .map((r) => r.contact ?? '')
    .join(' ');
  for (const number of ['911', '(855) 817-5667', '988', '(510) 643-2005']) assert.ok(onPage.includes(number), number);
});

test('run-by values map to filters as DESIGN.md 5.4 describes', () => {
  assert.deepEqual(runByGroups('Student Union + Campus'), ['student-union', 'campus']);
  assert.deepEqual(runByGroups('Campus (ASUC-created)'), ['campus']);
  assert.deepEqual(runByGroups('Student Union partner'), ['student-union']);
  assert.deepEqual(runByGroups('City/County'), ['city-off-campus']);
  assert.deepEqual(runByGroups('Off-campus'), ['city-off-campus']);
  assert.throws(() => runByGroups('Someone else'));
});

test('contact lines become tap-to-call and email links', () => {
  const hrefs = (text) => contactParts(text).filter((p) => p.href).map((p) => p.href);
  assert.deepEqual(hrefs('(855) 817-5667 or (877) 211-3686'), ['tel:+18558175667', 'tel:+18772113686']);
  assert.deepEqual(hrefs('(510) 642-3333 or 911'), ['tel:+15106423333', 'tel:911']);
  assert.deepEqual(hrefs('Call or text 988'), ['tel:988']);
  assert.deepEqual(hrefs('Text HOME to 741741'), ['sms:741741']);
  assert.deepEqual(hrefs('510-642-WALK (9255)'), ['tel:+15106429255']);
  assert.deepEqual(hrefs('1-844-363-1423'), ['tel:+18443631423']);
  assert.deepEqual(hrefs('510-981-7368 ext. 1 · rent@cityofberkeley.info'), [
    'tel:+15109817368;ext=1',
    'mailto:rent@cityofberkeley.info',
  ]);
  assert.deepEqual(hrefs('ask_ophd@berkeley.edu · 510-643-7985'), ['mailto:ask_ophd@berkeley.edu', 'tel:+15106437985']);
  assert.deepEqual(hrefs('@asuchousing'), []);
  assert.equal(contactParts('Nurse (800) 681-4065').map((p) => p.text).join(''), 'Nurse (800) 681-4065');
});

const pageNames = new Map(data.pages.map((p) => [p.slug, p.name]));
const search = createSearch(
  data.resources.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    where_when: r.where_when ?? '',
    contact: r.contact ?? '',
    run_by: r.run_by,
    sections: r.placements.map((p) => p.section.replaceAll('-', ' ')).join(' '),
    pages: r.placements.map((p) => pageNames.get(p.page)).join(' '),
    tags: r.tags.join(' '),
  })),
);

test('plain-language questions from the home page find the right cards', () => {
  const top = (query) => search(query).slice(0, 8);
  assert.ok(top("I can't afford food this week").includes('basic-needs-food-pantry'));
  assert.ok(top('Help paying rent').includes('rent-and-deposit-assistance'));
  assert.ok(top("I'm falling behind in a class").includes('student-learning-center-slc'));
  assert.ok(top('I want to talk to someone').includes('counseling-and-psychological-services-caps'));
});

test('search tolerates typos and finds exact names', () => {
  assert.equal(search('moffit libary')[0], 'moffitt-library');
  assert.equal(search('CalFresh')[0], 'calfresh');
  assert.ok(search('printng').includes('wepa-print-stations'));
  assert.deepEqual(search('zzzzqqqq'), []);
});

test('search can be limited to one page', () => {
  const within = new Set(['moffitt-library']);
  assert.deepEqual(search('library', within), ['moffitt-library']);
});

test('messages that suggest self-harm or danger are flagged', () => {
  for (const q of ['I want to kill myself', 'feeling suicidal', "I don't want to be alive", 'my partner hit me', 'I was assaulted'])
    assert.ok(isCrisis(q), q);
  for (const q of ['emergency loan', 'help paying rent', 'where can I print', 'cut my hours at work'])
    assert.ok(!isCrisis(q), q);
});
