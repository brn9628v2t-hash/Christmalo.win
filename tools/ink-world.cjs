const sharp = require('sharp')
const { grid, packInk } = require('./ink-sprites.cjs')

const originals = 'art_source/originals/ink-world/'
const src = name => sharp(originals + name + '.png')
const background = 'assets/backgrounds/'
const story = 'assets/story/'
const webp = (image, path, quality = 87) => image.webp({ quality }).toFile(path + '.webp')

async function main() {
  await webp(src('cover').resize({ width: 1540 }), background + 'cover', 90)
  for (const [sheet, names] of [
    ['fields', ['field0', 'field1', 'field2', 'field3']],
    ['worlds', ['field4', 'field5', 'lair0', 'lair1']],
    ['bosses', ['lair2', 'lair3', 'lair4', 'lair5']],
    ['rooms', [null, null, 'lodge', null]],
  ]) {
    const cut = await grid(originals + sheet + '.png', 2, 2)
    for (let i = 0; i < names.length; i++)
      if (names[i]) await webp(cut(i, 3), background + names[i])
  }
  await webp(src('rooms').resize({ width: 1598 }), background + 'special')
  await webp(src('opening'), story + 'opening-ink', 91)
  await webp(src('grave'), story + 'opening-ink-grave', 91)
  await webp(src('blood').resize({ width: 832 }), story + 'opening-ink-blood', 87)
  for (const [name, cols, rows] of [['props', 4, 4], ['landmarks', 4, 4], ['routes', 4, 2]]) {
    await packInk(originals + name + '.png', 'ink-' + name, cols, rows, 232, { onCut: async (drawing, i) => {
      if (name === 'landmarks' && [12, 13].includes(i))
        await webp(drawing.resize({ width: i === 12 ? 140 : 130, withoutEnlargement: true }),
          background + (i === 12 ? 'spawncrack' : 'spawnsoil'))
    } })
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
