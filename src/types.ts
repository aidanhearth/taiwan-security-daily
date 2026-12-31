/** One issue is one file: issues/YYYY-MM-DD.json. Every sentence is written twice, zh and en. Add a language by adding a key. */
export type Lang = 'zh' | 'en';
export type Text = Record<Lang, string>;
export type When = 'today' | 'week' | 'know';
export interface Source {
  name: Text;
  url: string;
}
export interface Item {
  id: string;
  /** today: already used in attacks and reachable from outside, or a scam going round now. week: serious, not yet at your door. know: nothing to hurry for. */
  when: When;
  /** everyone: anybody with a phone. it: whoever looks after the machines at work. */
  for: 'everyone' | 'it';
  title: Text;
  what: Text;
  who: Text;
  /** one thing to do, with the exact place to tap or the exact version */
  do: Text;
  why: Text;
  /** something we saw ourselves, with the time */
  note?: Text;
  date: string;
  /** the maker or the government first; press only when they have no page of their own */
  sources: Source[];
}
export interface Exploited {
  source: string;
  added: string;
  list: { cve: string; maker: string; product: string }[];
}
export interface Issue {
  date: string;
  issue: number;
  /** the one sentence to pass on at dinner */
  remember: Text;
  items: Item[];
  exploited?: Exploited;
}
export const ORDER: When[] = ['today', 'week', 'know'];
