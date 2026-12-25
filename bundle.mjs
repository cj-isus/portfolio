// Build one file that also works via file://, with no external requests.
import { build } from 'vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const target = new URL('../cover.html', import.meta.url);
const result = await build({
  root,
  publicDir:false,
  build: {
    write: false,
    rolldownOptions:{output:{codeSplitting:false}},
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    chunkSizeWarningLimit: 24000,
  },
});
const files = (Array.isArray(result) ? result : [result]).flatMap(output => output.output);
const find = filename => {
  const part = files.find(item => item.fileName === filename);
  if (!part) throw new Error('Missing build output ' + filename);
  return part.type === 'chunk' ? part.code : String(part.source);
};

const html = find('index.html')
  .replace(/<script type="module"[^>]*src="\.\/(.*?)"><\/script>/, (_, src) =>
    '<script type="module">' + find(src).replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet"[^>]*href="\.\/(.*?)">/, (_, src) =>
    '<style>' + find(src) + '</style>');

if (files.length !== 3 || /(?:href|src)="\.\/assets\//.test(html)) {
  throw new Error('Found references to additional files in the portable portfolio');
}
for (const type of ['image/jpeg','image/webp','application/pdf','video/mp4','video/webm']) {
  if (!html.includes('data:' + type + ';base64,')) throw new Error('Missing embedded ' + type);
}
// The work examples are interactive components. Only personal media is embedded.
await writeFile(target, html);
console.log('cover.html (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB)');
