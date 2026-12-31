import { ORDER, type Issue, type Lang, type Text } from './types.ts';

const LANGS: Lang[] = ['zh', 'en'];
/** Words that tell a reader how to break in rather than how to stay safe never belong in this paper. */
const NEVER = /exploit-db|\bPoC\b|payload|github\.com\/[^ ]*(poc|exploit)/i;

/** Stops the build and says, line by line, what has to be put right. */
export function check(w: Issue, file: string) {
  const bad: string[] = [],
    seen = new Set<string>(),
    both = (t: Text | undefined, where: string) => {
      for (const l of LANGS) if (!t?.[l]?.trim()) bad.push(`${where}: no ${l}`);
    };
  if (file !== `${w.date}.json`) bad.push('the file name and "date" differ');
  if (!Number.isInteger(w.issue) || w.issue < 1) bad.push('"issue" must be a whole number from 1');
  both(w.remember, 'remember');
  if (!w.items.length) bad.push('no items');
  for (const n of w.items) {
    if (seen.has(n.id)) bad.push(`${n.id}: used twice`);
    seen.add(n.id);
    if (!ORDER.includes(n.when)) bad.push(`${n.id}: "when" is one of ${ORDER.join(', ')}`);
    if (n.for !== 'everyone' && n.for !== 'it') bad.push(`${n.id}: "for" is everyone or it`);
    for (const k of ['title', 'what', 'who', 'do', 'why'] as const) both(n[k], `${n.id}.${k}`);
    if (n.note) both(n.note, `${n.id}.note`);
    if (!/^\d{4}-\d\d-\d\d$/.test(n.date) || n.date > w.date) bad.push(`${n.id}: odd date ${n.date}`);
    if (!n.sources?.length) bad.push(`${n.id}: no source`);
    for (const s of n.sources ?? []) {
      both(s.name, `${n.id}.sources`);
      if (!/^https:\/\//.test(s.url)) bad.push(`${n.id}: sources need https: ${s.url}`);
    }
    if (NEVER.test(JSON.stringify(n))) bad.push(`${n.id}: says how to attack, or links to it`);
  }
  if (bad.length) throw new Error(`${file} has ${bad.length} to fix:\n- ${bad.join('\n- ')}`);
}
