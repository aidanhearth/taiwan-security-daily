/**
 * Makes the paper.   node src/build.ts <out folder> [--frame <folder with header.html and header.css>] [--full-links]
 * Reads issues/*.json, newest first. No packages to install: Node 24 is all it needs. Every page is one file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { check } from './check.ts';
import { masthead } from './lettering.ts';
import { ORDER, type Issue, type Item, type Lang } from './types.ts';

const args = process.argv.slice(2),
  flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined),
  root = path.join(import.meta.dirname, '..'),
  read = (...p: string[]) => fs.readFileSync(path.join(root, ...p), 'utf8'),
  out = path.resolve(args[0] ?? 'out'),
  frame = flag('--frame'),
  paper = JSON.parse(read('paper.json')),
  origin = new URL(paper.more.url).origin,
  css = read('src/page.css'),
  js = stripTypeScriptTypes(read('src/page.ts')).trim();
const put = (f: string, s: string) => {
  const to = path.join(out, f);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, s);
};
const esc = (s: string) => s.replace(/(\d) 萬 (?=\d)/g, '$1\u00a0萬\u00a0').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const issues: Issue[] = fs
  .readdirSync(path.join(root, 'issues'))
  .filter((f) => f.endsWith('.json'))
  .sort()
  .reverse()
  .map((f) => {
    const w: Issue = JSON.parse(read('issues', f));
    check(w, f);
    w.items.sort((a, b) => ORDER.indexOf(a.when) - ORDER.indexOf(b.when));
    return w;
  });
if (!issues.length) throw new Error('issues/ is empty');

const T = {
  zh: {
    html: 'zh-Hant-TW', name: '資安日報', tag: '每天早上，台灣人要注意的幾件事', lead: (all: number, it: number) => `今天 ${all - it} 件給每個人${it ? `，${it} 件給公司管電腦的人` : ""}。一件一步。`,
    remember: '今天記這一句', pass: '傳給家人', passIt: '傳給管電腦的人', done: '複製好了，去貼上',
    everyone: '每個人', it: '公司、學校管電腦的人', itNote: '不是你管的就跳過，或傳給管電腦的人。', what: '發生什麼', who: '誰會中', do: '現在做', why: '多急',
    when: { today: '今天', week: '這週', know: '知道就好' }, saw: '我們看到的',
    kev: (d: string, n: number) => `${d} 新列進「已經被拿來攻擊」名單的 ${n} 個洞`, kevNote: '這是美國 CISA 的名單。你們公司有這幾樣，今天就問廠商更新了沒。', cisa: '看 CISA 名單',
    how: '這份日報怎麼來的',
    howText: '先看原廠和政府的公告，沒有的才看媒體。每一則後面都有原文，你可以自己核。整理的時候用了 AI 幫忙。只寫怎麼保護自己，不寫怎麼攻擊。',
    urgency: '「今天」是已經有人拿來攻擊、從外面就打得到的，或是正在騙人的。「這週」是嚴重，但還沒打到你門口。其他的，知道就好。',
    take: '拿去用', takeText: '轉貼、印出來、翻成別的語言、改成你們公司或學校的版本，都可以，寫上出處就好。', data: '今天的資料檔', code: '程式和每一期都在 GitHub', feed: '訂閱 RSS', wrong: '哪裡寫錯，寫信告訴我們', old: '前幾期', other: '其他期', no: (n: number) => `第 ${n} 期`,
  },
  en: {
    html: 'en', name: 'Taiwan Security Daily', tag: 'What people in Taiwan should watch out for today', lead: (all: number, it: number) => `${all - it} things for everyone today${it ? `, ${it} for whoever runs IT` : ""}. One step each.`,
    remember: 'Remember this one', pass: 'Send to family', passIt: 'Send to whoever runs IT', done: 'Copied. Now paste it',
    everyone: 'For everyone', it: 'For whoever runs IT at work or school', itNote: 'Not you? Skip it, or pass it on.', what: 'What happened', who: 'Who is affected', do: 'Do this', why: 'How urgent',
    when: { today: 'Today', week: 'This week', know: 'Good to know' }, saw: 'What we saw',
    kev: (d: string, n: number) => `${n} holes added to the “already exploited” list on ${d}`, kevNote: 'This is the list kept by CISA in the United States. If you run any of these, ask today whether they are updated.', cisa: 'See the CISA list',
    how: 'How this paper is made',
    howText: 'Makers and governments first, the press only when they have no page of their own. Every item links to its source so you can check it yourself. AI helped put it together. We write how to stay safe, never how to attack.',
    urgency: '“Today” means already used in attacks and reachable from outside, or a scam going round now. “This week” is serious but not yet at your door. The rest is good to know.',
    take: 'Take it', takeText: 'Repost it, print it, translate it, or turn it into an edition for your own company, school or country. Just say where it came from.', data: 'Today’s data file', code: 'Code and every issue on GitHub', feed: 'RSS feed', wrong: 'Tell us what we got wrong', old: 'Earlier issues', other: 'Other issues', no: (n: number) => `No. ${n}`,
  },
} as const;

const utc = (iso: string) => new Date(iso + 'T00:00:00Z'),
  long = (iso: string, l: Lang) => new Intl.DateTimeFormat(l === 'zh' ? 'zh-TW' : 'en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(utc(iso)).replace(/^(\d+)年(\d+)月(\d+)日\s*/, "$1 年 $2 月 $3 日　"),
  short = (iso: string, l: Lang) => (l === 'zh' ? `${+iso.slice(5, 7)}/${+iso.slice(8)}` : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(utc(iso))),
  home = (l: Lang) => `${paper.url}/${l === 'zh' ? 'zh/' : ''}`,
  // issues/2027-01-01.zh.jpg, square: the picture a chat app shows next to the link. Leave it out and the link goes without.
  cover = (l: Lang, w: Issue) => path.join(root, 'issues', `${w.date}.${l}.jpg`),
  link = (l: Lang, w: Issue) => `${paper.url}/${w.date}/${l === 'zh' ? 'zh/' : ''}`;

function item(n: Item, l: Lang, w: Issue, open: boolean) {
  const t = T[l],
    text = [n.title[l], '', n.what[l], '', `${t.do}：${n.do[l]}`, '', `${t.name} ${short(w.date, l)}`, link(l, w)].join('\n').replace(l === 'en' ? /：/g : /$^/g, ': ');
  return `<details class="item" data-when="${n.when}" id="${n.id}"${open ? ' open' : ''}>
        <summary><span class="when">${t.when[n.when]}</span><h3>${esc(n.title[l])}</h3></summary>
        <dl>
          <dt>${t.what}</dt><dd>${esc(n.what[l])}</dd>
          <dt>${t.who}</dt><dd>${esc(n.who[l])}</dd>
          <dt class="act">${t.do}</dt><dd class="act">${esc(n.do[l])}</dd>
          <dt>${t.why}</dt><dd>${esc(n.why[l])}</dd>${n.note ? `\n          <dt>${t.saw}</dt><dd>${esc(n.note[l])}</dd>` : ''}
        </dl>
        <div class="end"><button type="button" data-done="${t.done}" data-text="${esc(text)}">${n.for === 'it' ? t.passIt : t.pass}</button><p class="from">${short(n.date, l)}${n.sources.map((s) => ` <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name[l])}</a>`).join('')}</p></div>
      </details>`;
}
function kev(w: Issue, l: Lang) {
  const x = w.exploited;
  if (!x?.list.length) return '';
  const by = new Map<string, string[]>();
  for (const v of x.list) {
    // the list spells one product several ways; the maker's name is the steady part
    const products = x.list.filter((o) => o.maker === v.maker).map((o) => o.product),
      name = products.sort((a, b) => b.length - a.length)[0];
    const full = name.startsWith(v.maker) ? name : `${v.maker} ${name}`;
    by.set(full, [...(by.get(full) ?? []), v.cve]);
  }
  return `<div class="kev"><h3>${T[l].kev(short(x.added, l), x.list.length)}</h3><p>${T[l].kevNote}</p>
        <table>${[...by].map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v.map((c) => `<span>${c}</span>`).join(' ')}</td></tr>`).join('')}</table>
        <p><a href="${x.source}" target="_blank" rel="noopener">${T[l].cisa}</a></p></div>`;
}

function page(w: Issue, l: Lang, latest: boolean) {
  const t = T[l],
    other: Lang = l === 'zh' ? 'en' : 'zh',
    here = latest ? home(l) : link(l, w),
    there = latest ? home(other) : link(other, w),
    groups = (['everyone', 'it'] as const).map((g) => [g, w.items.filter((n) => n.for === g)] as const).filter(([, list]) => list.length),
    title = `${t.name} ${l === 'zh' ? short(w.date, l) : long(w.date, l)}`,
    head = frame
      ? fs.readFileSync(path.join(frame, `header.${l}.html`), 'utf8').replace(/(<a class="lang"[^>]*href=")[^"]+/, `$1${there}`)
      : `<header class="plain"><a href="${home(l)}">${esc(paper.maker[l])}</a><a href="${there}" lang="${T[other].html}">${other === 'zh' ? '繁體中文' : 'English'}</a></header>`,
    say = `${w.remember[l]}\n\n${t.name} ${short(w.date, l)}\n${link(l, w)}`;
  const html = `<!doctype html>
<html lang="${t.html}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(w.remember[l])}">
<meta name="theme-color" content="#1b1611">
<link rel="canonical" href="${here}"><link rel="alternate" hreflang="${T[other].html}" href="${there}"><link rel="alternate" type="application/atom+xml" title="${t.name}" href="${home(l)}feed.xml">
<meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(w.remember[l])}"><meta property="og:url" content="${here}">${fs.existsSync(cover(l, w)) ? `<meta property="og:image" content="${paper.url}/cover/${w.date}.${l}.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="${origin}/favicon.svg" type="image/svg+xml">
<style>${frame ? fs.readFileSync(path.join(frame, 'header.css'), 'utf8') : ''}
${css}</style></head>
<body>${head}
<main id="main" class="daily">
  <div class="col">
    <h1 aria-label="${t.name}">${masthead('#f6efe0')}</h1>
    <p class="date">${l === 'en' ? `<b>${t.name}</b> · ` : ''}${long(w.date, l)} · ${t.no(w.issue)}</p>
    <div class="frame"><div class="felt"><section class="slip" aria-label="${t.remember}">
      <p class="k">${t.remember}</p>
      <p class="big">${esc(w.remember[l]).replace(/([。.]) ?/, '$1<br>')}</p>
      <button type="button" data-done="${t.done}" data-text="${esc(say)}">${t.pass}</button>
    </section></div></div>
    <p class="lead">${t.lead(w.items.length, w.items.filter((n) => n.for === "it").length)}</p>
${groups
  .map(
    ([g, list], i) => `    <section class="sheet"><h2>${t[g]}</h2>${g === "it" ? `<p class="skip">${t.itNote}</p>` : ""}
      ${list.map((n, k) => item(n, l, w, !i && !k)).join('\n      ')}
      ${g === 'it' ? kev(w, l) : ''}
    </section>`,
  )
  .join('\n')}
    <a class="board" href="${paper.more.url}"><b>${esc(paper.more.title[l])}</b><span>${esc(paper.more.text[l])}</span></a>
    <section class="notes">
      <h2>${t.take}</h2><p>${t.takeText}</p>
      <ul><li><a href="${paper.code}">${t.code}</a></li><li><a href="${paper.url}/data/${w.date}.json">${t.data}</a></li><li><a href="${home(l)}feed.xml">${t.feed}</a></li></ul>
      <h2>${t.how}</h2><p>${t.howText}</p><p>${t.urgency}</p><p><a href="mailto:${paper.mail}">${t.wrong}</a></p>
      ${issues.length > 1 ? `<h2>${issues.some((o) => o.date > w.date) ? t.other : t.old}</h2><ul>${issues.filter((o) => o !== w).slice(0, 30).map((o) => `<li><a href="${link(l, o)}">${long(o.date, l)}</a></li>`).join('')}</ul>` : ''}
      <p class="maker">${esc(paper.maker[l])}</p>
    </section>
  </div>
</main>
<script type="module">${js}</script></body></html>
`;
  return args.includes('--full-links') ? html.replace(/href="\/(?!\/)/g, `href="${origin}/`) : html;
}

function feed(l: Lang) {
  const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${T[l].html}"><title>${T[l].name}</title><subtitle>${T[l].tag}</subtitle><id>${home(l)}</id><link href="${home(l)}"/><link rel="self" href="${home(l)}feed.xml"/><updated>${issues[0].date}T00:00:00Z</updated><author><name>${x(paper.maker[l])}</name></author>
${issues.slice(0, 30).map((w) => `<entry><title>${T[l].name} ${w.date}</title><id>${link(l, w)}</id><link href="${link(l, w)}"/><updated>${w.date}T00:00:00Z</updated><summary>${x(w.remember[l])}</summary><content type="text">${x(w.items.map((n) => `${n.title[l]}\n${n.do[l]}`).join('\n\n'))}</content></entry>`).join('\n')}
</feed>
`;
}

for (const l of ['zh', 'en'] as const) {
  const at = l === 'zh' ? 'zh/' : '';
  put(`${at}index.html`, page(issues[0], l, true));
  put(`${at}feed.xml`, feed(l));
  for (const w of issues) {
    put(`${w.date}/${at}index.html`, page(w, l, false));
    if (!fs.existsSync(cover(l, w))) continue;
    fs.mkdirSync(path.join(out, 'cover'), { recursive: true });
    fs.copyFileSync(cover(l, w), path.join(out, 'cover', `${w.date}.${l}.jpg`));
  }
}
for (const w of issues) put(`data/${w.date}.json`, JSON.stringify(w, null, 2) + '\n');
put('data/latest.json', JSON.stringify(issues[0], null, 2) + '\n');
console.log(`${issues[0].date}: ${issues[0].items.length} items, ${issues.length} issue(s) → ${out}`);
