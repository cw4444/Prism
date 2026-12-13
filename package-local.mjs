import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'

const html = readFileSync('dist/index.html', 'utf8')
  .replace(/<script .*?src="\/(.*?)".*?<\/script>/, (_, file) =>
    '<script type="module">' + readFileSync('dist/' + file, 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link .*?href="\/(.*?)".*?>/, (_, file) =>
    '<style>' + readFileSync('dist/' + file, 'utf8') + '</style>')

mkdirSync('dist/local/api', { recursive: true })
writeFileSync('dist/local/Prism.html', html)
writeFileSync('dist/local/package.json', '{"type":"module"}')
for (const file of ['local.mjs', 'api/provider.js', 'LICENSE', 'README.md', 'Start Prism.cmd']) {
  copyFileSync(file, 'dist/local/' + file)
}
