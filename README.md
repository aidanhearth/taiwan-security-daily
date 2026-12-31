# 資安日報 · Taiwan Security Daily

A short daily paper on staying safe online, written for ordinary people in Taiwan, in Chinese and English.
給台灣人看的每日資安報，中文、英文各一份。

Read it / 看今天這一期：<https://daily.aidanhearth.com/zh/> · [English](https://daily.aidanhearth.com/)

## Make your own edition / 換成你們的版本

You need Node 24. There is nothing to install.

```sh
node src/build.ts out
```

Open `out/zh/index.html`. To make it yours / 換成你的：

1. `paper.json`: your name, your address on the web, your mail. 換上你們的名字、網址、信箱。
2. `issues/`: one file a day. Copy yesterday's, change the date, write today's. 一天一個檔，複製前一天的來改。
3. A picture for chat apps, if you want one: `issues/2027-01-01.zh.jpg` and `.en.jpg`, square. 想在 LINE 裡看到封面圖，就放一張正方形的。
4. Another language: add a key next to `zh` and `en` in `src/types.ts` and `src/build.ts`, then in the issue. The build tells you which lines are missing. 加一種語言，漏翻哪一句，程式會列出來。

## How an item is written / 一則怎麼寫

| | |
|---|---|
| `title` | What happened and what to do, in one line. 發生什麼、要做什麼，一行。 |
| `what` | Plain words. Explain a term the first time. 白話，專有名詞第一次出現就解釋。 |
| `who` | How a reader can tell if it is them. 讀的人怎麼知道自己有沒有中。 |
| `do` | One step: where to tap, which version. 只叫人做一步：點哪裡、到哪一版。 |
| `why` | Why today, this week, or no hurry. 為什麼今天、這週，或不用趕。 |
| `sources` | The maker or the government first. 先放原廠或政府的公告。 |

- `today`: already used in attacks and reachable from outside, or a scam going round now. 已經有人拿來攻擊、從外面打得到，或正在騙人的。
- `week`: serious, not yet at your door. 嚴重，還沒打到門口。
- `know`: no hurry. 知道就好。

Open every source yourself before you write. If you cannot open it, leave the item out.
每一則都要自己打開原文看過。打不開，就不寫。

We write how to stay safe, never how to attack. The build stops if an item links to attack code.
只寫怎麼保護自己，不寫怎麼攻擊。連到攻擊程式的，程式會停下來。

## The data / 資料

`https://daily.aidanhearth.com/data/latest.json` is today's issue. Every issue is in `issues/`.
Fill the "already exploited" table from CISA's list:

```sh
node src/kev.ts 2027-01-01 2026-12-31
```

## Use it / 拿去用

Repost, print, translate, change. Say where it came from.
轉貼、印出來、翻譯、改寫都可以，寫上出處就好。

Code: MIT. Words and data: CC BY 4.0. See `LICENSE`.

Found a mistake? Open an issue, or write to hello@aidanhearth.com. 哪裡寫錯，開一則 issue 或寫信來。
