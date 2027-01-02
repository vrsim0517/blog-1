// 사용법: node make-cards.js posts/<글 폴더>   → 그 폴더의 cards/01.png, 02.png ...
// post.json에 "single"이 있으면 한 장짜리 카드 one-card.png도 만듭니다.
const fs = require('fs'), path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const dir = process.argv[2];
if (!dir) { console.error('사용법: node make-cards.js posts/<글 폴더>'); process.exit(1); }
const post = JSON.parse(fs.readFileSync(path.join(dir, 'post.json'), 'utf8'));
const themes = {
  recipe: { bg: '#E6EFE3', ink: '#17392B', strong: '#1F5A41', onStrong: '#F4F8F1', accent: '#F4B72F' },
  news: { bg: '#FFFFFF', ink: '#10193A', strong: '#1E3FCC', onStrong: '#FFFFFF', accent: '#FFD84A' },
};
const t = themes[post.type];
if (!t) throw new Error('type은 recipe 또는 news 여야 합니다');

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\n/g, '<br>');
const img = f => {
  if (!f) return '';
  const p = path.resolve(dir, f);
  if (!fs.existsSync(p)) throw new Error('이미지가 없습니다: ' + p);
  return `<img src="${esc(pathToFileURL(p).href)}">`;
};
const body = {
  cover: c => `<div class="pic">${img(c.image)}</div><div class="txt"><h1>${esc(c.title)}</h1><p>${esc(c.text)}</p></div>`,
  number: c => `<h2>${esc(c.title)}</h2><div class="mid"><div class="num">${esc(c.number)}<small>${esc(c.unit)}</small></div>${c.before ? `<div class="before">${esc(c.before)}</div>` : ''}</div><p>${esc(c.text)}</p>`,
  list: c => `<h2>${esc(c.title)}</h2><dl>${c.items.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${c.text ? `<p class="note">${esc(c.text)}</p>` : ''}`,
  step: c => `${c.image ? `<div class="pic">${img(c.image)}</div>` : ''}<div class="txt"><div class="n">${esc(c.n)}</div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p></div>`,
  end: c => `<h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>${c.source ? `<p class="src">${esc(c.source)}</p>` : ''}`,
};
const single = c => `<section class="card single"><header><p>${esc(c.kicker)}</p><h1>${esc(c.title)}</h1></header>
<div class="hero"><div><p>${esc(c.heroLabel)}</p><div class="num">${esc(c.number)}<small>${esc(c.unit)}</small></div></div><p class="why">${esc(c.why)}</p></div>
<dl>${c.items.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
<div class="also"><h2>${esc(c.alsoTitle)}</h2><p>${esc(c.alsoText)}</p></div><div class="foot"><span>${esc(c.source)}</span></div></section>`;
const css = `
@font-face{font-family:P;src:url("${pathToFileURL(path.join(__dirname, 'fonts/PretendardVariable.woff2')).href}");font-weight:45 920}
*{box-sizing:border-box;margin:0}body{font-family:P;word-break:keep-all;letter-spacing:-.02em}
.card{width:1080px;height:1080px;position:relative;overflow:hidden;background:${t.bg};color:${t.ink};padding:88px 88px 120px;display:flex;flex-direction:column}
.card>.foot{position:absolute;left:88px;right:88px;bottom:48px;display:flex;justify-content:space-between;font-size:28px;font-weight:600;letter-spacing:0}
h1{font-size:112px;line-height:1.14;font-weight:800;letter-spacing:-.04em}h2{font-size:72px;line-height:1.22;font-weight:800;letter-spacing:-.035em}
p{font-size:42px;line-height:1.5;font-weight:500}
.cover,.end{background:${t.strong};color:${t.onStrong}}.cover .txt{margin-top:auto}.cover p{margin-top:24px}
.cover .pic{position:absolute;inset:0}.cover .pic img{width:100%;height:100%;object-fit:cover}.cover .txt,.foot{position:relative}
.cover.photo::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 35%,rgba(0,0,0,.78))}.cover.photo .txt,.cover.photo .foot{z-index:2}
.number .mid{margin:auto 0}.num{font-size:232px;font-weight:800;line-height:1;letter-spacing:-.05em;color:${t.strong};white-space:nowrap}.num small{font-size:88px;margin-left:12px;letter-spacing:-.03em}
.before{font-size:46px;font-weight:600;margin-top:36px}
dl{margin-top:44px}dl div{display:flex;justify-content:space-between;gap:32px;padding:19px 0;border-bottom:2px solid ${t.ink}33;font-size:42px}dt{font-weight:500}dd{font-weight:800;text-align:right}
.note{font-size:34px;margin-top:28px}
.step .pic{margin:-88px -88px 56px;height:500px;flex:none}.step .pic img{width:100%;height:100%;object-fit:cover}
.step .txt{margin:auto 0}.step h2{margin:36px 0 24px}.n{width:132px;height:132px;border-radius:50%;background:${t.accent};color:${t.ink};font-size:76px;font-weight:800;display:grid;place-items:center}
.single{height:1350px;padding:0 72px 100px}.single>.foot{left:72px;right:72px;bottom:36px;font-size:24px;font-weight:500}
.single header{margin:0 -72px;padding:60px 72px 56px;background:${t.strong};color:${t.onStrong}}.single header p{font-size:34px;font-weight:600;margin-bottom:16px}.single h1{font-size:92px}
.single .hero{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-top:44px}.single .hero p{font-size:36px;font-weight:600}.single .num{font-size:156px;margin-top:10px}.single .num small{font-size:72px;margin-left:8px}.single .hero .why{font-size:32px;font-weight:500;line-height:1.45;padding-bottom:12px;white-space:nowrap}
.single dl{margin-top:28px;display:grid;grid-template-columns:1fr 1fr;column-gap:56px}.single dl div{padding:22px 0;font-size:38px}.single .note{font-size:30px;margin-top:26px}
.single .also{margin:auto -72px 0;padding:36px 72px;background:${t.accent}}.single .also h2{font-size:54px}.single .also p{font-size:34px;margin-top:10px}
.end{justify-content:center}.end p{margin-top:32px}.end .src{font-size:30px;margin-top:64px;padding-top:32px;border-top:2px solid ${t.onStrong}66}`;
const total = post.cards.length;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>` + post.cards.map((c, i) => {
  if (!body[c.kind]) throw new Error(`${i + 1}번 카드의 kind가 잘못됐습니다: ${c.kind}`);
  const photo = c.kind === 'cover' && c.image && !c.image.endsWith('.svg') ? ' photo' : '';
  return `<section class="card ${c.kind}${photo}">${body[c.kind](c)}<div class="foot"><span>${esc(post.label)}</span><span>${i + 1} / ${total}</span></div></section>`;
}).join('') + (post.single ? single(post.single) : '');

(async () => {
  const out = path.join(dir, 'cards'), tmp = path.join(dir, '.cards.html');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
    await page.goto(pathToFileURL(path.resolve(tmp)).href);
    await page.evaluate(() => document.fonts.ready);
    const cards = await page.locator('.card').all();
    for (const [i, card] of cards.entries()) {
      const one = i === total, name = one ? '한 장짜리' : `${i + 1}번`;
      const over = await card.evaluate(el => {
        const r = el.getBoundingClientRect(), foot = el.querySelector('.foot').getBoundingClientRect();
        return [...el.querySelectorAll('h1,h2,p,dl,.num,.before')].some(x => {
          const b = x.getBoundingClientRect();
          return b.bottom > foot.top || b.top < r.top || x.scrollWidth > r.width - 2 * parseFloat(getComputedStyle(el).paddingLeft);
        });
      });
      if (over) { console.error(`${name} 카드: 글이 넘칩니다. 문장을 줄여주세요.`); process.exitCode = 1; }
      await card.screenshot({ path: one ? path.join(dir, 'one-card.png') : path.join(out, String(i + 1).padStart(2, '0') + '.png') });
    }
    console.log(`카드 ${total}장 → ${out}${post.single ? ', 한 장짜리 → one-card.png' : ''}`);
  } finally { await browser.close(); fs.rmSync(tmp, { force: true }); }
})();
