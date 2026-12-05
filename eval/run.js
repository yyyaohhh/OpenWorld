/**
 * Photo verification eval.
 *
 * "Explain a hard part you got working and how you checked it."
 * This is how we check it. Drop labelled photos into eval/fixtures and run it:
 *
 *   pass--<slug>.jpg   the photo SHOULD satisfy the task
 *   fail--<slug>.jpg   the photo SHOULD NOT satisfy the task
 *
 * The slug picks the rubric from eval/cases.json. Run with the server up:
 *   npm run eval
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.EVAL_BASE || 'http://localhost:8080';
const CASES = JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8'));

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

const files = readdirSync(join(here, 'fixtures')).filter((f) => MIME[extname(f).toLowerCase()]);
if (!files.length) {
  console.log('No fixtures yet. Add eval/fixtures/pass--<slug>.jpg and fail--<slug>.jpg, then rerun.');
  console.log('Known slugs:', Object.keys(CASES).join(', '));
  process.exit(0);
}

const rows = [];
let correct = 0;

for (const file of files) {
  const [label, rest] = file.split('--');
  const slug = (rest || '').replace(extname(file), '');
  const testCase = CASES[slug];
  if (!testCase || !['pass', 'fail'].includes(label)) {
    console.warn(`skipped ${file}: name it pass--<slug> or fail--<slug>, slug from cases.json`);
    continue;
  }

  const data = readFileSync(join(here, 'fixtures', file)).toString('base64');
  const res = await fetch(`${BASE}/api/verify/photo`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ task: testCase.task, place: testCase.place, image: { data, mimeType: MIME[extname(file).toLowerCase()] } }),
  });

  if (!res.ok) {
    rows.push({ file, expected: label, got: `HTTP ${res.status}`, ok: '—', confidence: '', saw: (await res.text()).slice(0, 80) });
    continue;
  }

  const v = await res.json();
  const got = v.pass ? 'pass' : 'fail';
  const ok = got === label;
  if (ok) correct++;
  rows.push({ file, expected: label, got, ok: ok ? 'YES' : 'NO', confidence: v.confidence.toFixed(2), saw: v.saw });
}

console.table(rows);
const graded = rows.filter((r) => r.ok !== '—').length;
console.log(`\n${correct}/${graded} correct${graded ? ` (${Math.round((correct / graded) * 100)}%)` : ''}`);
console.log('A "fail" fixture is the important column: it shows the judge cannot be talked into a pass.');
