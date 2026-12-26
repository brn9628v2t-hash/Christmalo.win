import fs from 'node:fs'
import path from 'node:path'
const folder = process.argv[2]
if (!folder || path.basename(folder) !== 'cip-review')
  throw Error('Use the dedicated cip-review directory')
const files = JSON.parse(fs.readFileSync('out/files.json', 'utf8'))
for (const src of [...Object.values(files), 'art_source/review_sheets/review.html']) {
  let dest = path.join(folder, src)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
}
let page = fs.readFileSync('index.html', 'utf8')
const mark =
  '<a href="art_source/review_sheets/review.html" target="_blank" rel="noopener" style="position:absolute;right:1.6vw;bottom:1.5vh;pointer-events:auto;color:#fff0c9;text-decoration:none;font-size:max(12px,2vh);background:#170f0edb;padding:.48em 1em;border:1px solid #a98d64">검수판 · 신체 원화 48종 ↗</a>'
if (!page.includes('<div id="home">')) throw Error('Check menu markup')
page = page
  .replace('<div id="home">', mark + '<div id="home">')
  .replace('<title>Christmas in Pieces', '<title>검수판 · Christmas in Pieces')
fs.writeFileSync(path.join(folder, 'index.html'), page)
