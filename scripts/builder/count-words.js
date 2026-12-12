/**
 * 词数统计（v6.11 铁律口径：去 HTML 标签与实体后的全部英文词数，不含标签本身；含标题/列表/FAQ）
 * 用法: node scripts/builder/count-words.js --html="<h1>Title</h1><p>Hello world</p>"  或  --file=page.html
 * 输出: { words, chars, htmlLength }
 */
const fs = require('fs');
function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function countWords(html) {
  const text = String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-zA-Z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(/\s+/).filter(Boolean);
  return { words: words.length, chars: text.length, text };
}
const args = process.argv.slice(2);
const html = getArg(args, 'html', '');
const file = getArg(args, 'file', '');
if (!html && !file) { console.log('用法: node scripts/builder/count-words.js --html="..." 或 --file=path'); process.exit(1); }
const src = html || fs.readFileSync(file, 'utf8');
console.log(JSON.stringify(countWords(src), null, 2));
