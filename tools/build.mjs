import fs from 'node:fs'
import { createHash } from 'node:crypto'
const read = (f) => fs.readFileSync(f, 'utf8')
const scripts = [
  'core/content',
  'save/state',
  'animation/puppet',
  'animation/head',
  'animation/monsters',
  'animation/effects',
  'audio/sound',
  'systems/routes',
  'systems/rooms',
  'systems/puzzle',
  'combat/impact',
  'combat/weapons',
  'combat/board',
  'rendering/map',
  'rendering/setting',
  'rendering/draw',
  'rendering/opening',
  'ui/menu',
  'core/boot',
]
const source = scripts.map((s) => read('src/' + s + '.js')).join('\n')
const data = {},
  map = {},
  embed = {}
const archived = new Set([
  'opening-home', 'opening-bedroom', 'opening-deer', 'opening-grave', 'opening-blood',
  'items0', 'items1', 'items2', 'items3', 'strikes', 'traces', 'fx', 'reactions', 'ui', 'runes',
])
for (const file of fs.readdirSync('art_source/metadata')) {
  const name = file.split('.')[0]
  if (name !== 'rig' && !archived.has(name)) data[name] = JSON.parse(read('art_source/metadata/' + file))
}
for (let dir of ['assets', 'art_source/pending']) {
  if (!fs.existsSync(dir)) continue
  for (let path of fs.readdirSync(dir, { recursive: true })) {
    let [n, ext] = path.split('/').pop().split('.')
    if (!['webp', 'mp3'].includes(ext)) continue
    if (archived.has(n)) continue
    let file = dir + '/' + path
    map[n] = file
    embed[n] =
      'data:' +
      (ext === 'mp3' ? 'audio/mpeg' : 'image/webp') +
      ';base64,' +
      fs.readFileSync(file).toString('base64')
  }
}
let init =
  'const rules=' +
  read('src/data/rules.json') +
  ',rig=' +
  read('art_source/metadata/rig.json') +
  ',atlas=' +
  JSON.stringify(data) +
  ';'
let template =
  '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><meta name="theme-color" content="#120f0b"><link rel=icon href=data:,><title>Christmas in Pieces</title><style>' +
  read('src/ui/style.css') +
  '</style></head><body><main id="stage"><canvas id="view"></canvas><div id="ui"></div><div id="toast" role="status"></div></main><div id="rotate">기기를 가로로 돌려 주세요</div>'
fs.mkdirSync('out', { recursive: true })
// The crop coordinates embedded in this page require the corresponding atlas.
const web = { ...map }
for (const name in web) {
  if (!web[name].endsWith('.webp')) continue
  const version = createHash('sha256').update(embed[name]).digest('hex').slice(0, 12)
  web[name] += '?v=' + version
}
for (let inline of [true, false]) {
  let js =
    '"use strict";\n' + init + '\nconst media=' + JSON.stringify(inline ? embed : web) + ';\n' + source
  new Function(js)
  fs.writeFileSync(
    inline ? 'out/Christmas_in_Pieces.html' : 'index.html',
    template + '<script>' + js + '</script></body></html>',
  )
}
fs.writeFileSync('out/files.json', JSON.stringify(map, null, 2))
console.log(Object.keys(map).length, 'media files')
