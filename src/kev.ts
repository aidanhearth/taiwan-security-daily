/** Fills "exploited" in one issue from CISA's own list.   node src/kev.ts 2027-01-01 2026-12-31 [a saved copy of the list] */
import fs from 'node:fs';
import type { Issue } from './types.ts';

type List = { vulnerabilities: { cveID: string; vendorProject: string; product: string; dateAdded: string }[] };
/** cisa.gov first, then CISA's own mirror on GitHub, because cisa.gov sometimes turns scripts away. */
const FEEDS = [
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json',
];
async function download(feeds: string[]): Promise<List> {
  for (const url of feeds)
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (res.ok) return (await res.json()) as List;
      console.warn(`${url} answered ${res.status}`);
    } catch (err) {
      console.warn(`${url}: ${(err as Error).message}`);
    }
  throw new Error('No copy of the list could be read. Nothing was changed.');
}

const [date, added, saved] = process.argv.slice(2);
if (!date || !added) throw new Error('node src/kev.ts <issue date> <day to list> [saved copy]');
const all = saved ? (JSON.parse(fs.readFileSync(saved, 'utf8')) as List) : await download(FEEDS),
  file = new URL(`../issues/${date}.json`, import.meta.url),
  issue: Issue = JSON.parse(fs.readFileSync(file, 'utf8'));
issue.exploited = {
  source: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
  added,
  list: all.vulnerabilities
    .filter((v) => v.dateAdded === added)
    .map((v) => ({ cve: v.cveID, maker: v.vendorProject, product: v.product }))
    .sort((a, b) => a.maker.localeCompare(b.maker) || a.cve.localeCompare(b.cve)),
};
fs.writeFileSync(file, JSON.stringify(issue, null, 2) + '\n');
console.log(`${added}: ${issue.exploited.list.length}`);
