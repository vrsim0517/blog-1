// 사용법: node make-preview.js posts/<글 폴더>   → 카드가 들어간 글 미리보기 preview.html
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('사용법: node make-preview.js posts/<글 폴더>'); process.exit(1); }
const text = fs.readFileSync(path.join(dir, 'post.txt'), 'utf8');
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const all = fs.readdirSync(path.join(dir, 'cards')).sort();
const image = f => {
  if (!all.includes(f)) throw new Error('cards 폴더에 없는 카드입니다: ' + f);
  return `<img alt="카드 ${f}" src="data:image/png;base64,${fs.readFileSync(path.join(dir, 'cards', f)).toString('base64')}">`;
};
let slides = 0, singles = 0;
const html = text.replace(/^\[본문\]\n+/m, '').trim().split(/\n{2,}/).map(block => {
  const slide = block.match(/^\[슬라이드 (\d+\.png)~(\d+\.png)\]$/);
  if (slide) {
    if (slide[1] !== all[0] || slide[2] !== all.at(-1)) throw new Error(`슬라이드 범위가 카드와 다릅니다: ${all[0]}~${all.at(-1)}`);
    slides = all.length;
    return `<div class="slide" tabindex="0" aria-label="카드 슬라이드">${all.map(image).join('')}</div><p class="hint">옆으로 넘겨 보세요 (${all.length}장)</p>`;
  }
  const card = block.match(/^\[카드 (\d+\.png)\]$/);
  if (card) { singles++; return image(card[1]); }
  if (block.startsWith('[제목]\n')) return `<h1>${esc(block.slice(5))}</h1>`;
  const b = block.replace(/^\[태그\]\n?/, '');
  if (!b) return '';
  if (b.startsWith('※')) return `<p class="check">${esc(b)}</p>`;
  const [first, ...rest] = b.split('\n');
  if (first.startsWith('■')) return `<h2>${esc(first.slice(1).trim())}</h2>` + (rest.length ? `<p>${esc(rest.join('\n'))}</p>` : '');
  return `<p>${esc(b)}</p>`;
}).join('\n');
fs.writeFileSync(path.join(dir, 'preview.html'), `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>글 미리보기</title><style>
body{margin:0 auto;max-width:640px;padding:32px 20px 64px;background:#fff;color:#222;font:17px/1.8 -apple-system,"Apple SD Gothic Neo","Malgun Gothic",Pretendard,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
h1{font-size:28px;line-height:1.4;margin:0 0 32px}h2{font-size:22px;line-height:1.4;margin:48px 0 12px}p{white-space:pre-line;margin:0 0 20px}
img{box-sizing:border-box;display:block;width:100%;margin:24px 0;border:1px solid #e5e5e5}.slide{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.slide img{flex:0 0 100%;min-width:0;margin:0;scroll-snap-align:start}.hint{font-size:14px;color:#666;text-align:center;margin:8px 0 28px}.check{background:#fff3c4;padding:14px 16px}</style>
${html}</html>`);
console.log(`${dir}/preview.html (슬라이드 ${slides}장, 본문 ${singles}장)`);
