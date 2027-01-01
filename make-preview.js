// 사용법: node make-preview.js posts/<글 폴더>   → 카드가 들어간 글 미리보기 preview.html
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('사용법: node make-preview.js posts/<글 폴더>'); process.exit(1); }
const text = fs.readFileSync(path.join(dir, 'post.txt'), 'utf8');
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const used = [];
const html = text.replace(/^\[본문\]\n+/m, '').trim().split(/\n{2,}/).map(block => {
  const card = block.match(/^\[카드 (\d+\.png)\]$/);
  if (card) {
    used.push(card[1]);
    const data = fs.readFileSync(path.join(dir, 'cards', card[1])).toString('base64');
    return `<img alt="카드 ${card[1]}" src="data:image/png;base64,${data}">`;
  }
  if (block.startsWith('[제목]\n')) return `<h1>${esc(block.slice(5))}</h1>`;
  const b = block.replace(/^\[태그\]\n?/, '');
  if (!b) return '';
  if (b.startsWith('※')) return `<p class="check">${esc(b)}</p>`;
  const [first, ...rest] = b.split('\n');
  if (first.startsWith('■')) return `<h2>${esc(first.slice(1).trim())}</h2>` + (rest.length ? `<p>${esc(rest.join('\n'))}</p>` : '');
  return `<p>${esc(b)}</p>`;
}).join('\n');
const all = fs.readdirSync(path.join(dir, 'cards')).sort();
if (used.join() !== all.join()) { console.error(`카드 순서나 개수가 다릅니다\n본문: ${used}\n폴더: ${all}`); process.exitCode = 1; }
fs.writeFileSync(path.join(dir, 'preview.html'), `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>글 미리보기</title><style>
body{margin:0 auto;max-width:640px;padding:32px 20px 64px;background:#fff;color:#222;font:17px/1.8 -apple-system,"Apple SD Gothic Neo","Malgun Gothic",Pretendard,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
h1{font-size:28px;line-height:1.4;margin:0 0 32px}h2{font-size:22px;line-height:1.4;margin:48px 0 12px}p{white-space:pre-line;margin:0 0 20px}
img{display:block;width:100%;margin:24px 0;border:1px solid #e5e5e5}.check{background:#fff3c4;padding:14px 16px}</style>
${html}</html>`);
console.log(`${dir}/preview.html (카드 ${used.length}장)`);
