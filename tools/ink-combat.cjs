const { packInk } = require('./ink-sprites.cjs')
const sharp = require('sharp')

const originals = 'art_source/originals/ink-combat/'

async function main() {
  for (const [name, cols, rows, size] of [
    ['items0', 5, 5, 132], ['items1', 5, 5, 132], ['items2', 5, 5, 132], ['items3', 5, 5, 132],
    ['strikes', 4, 4, 182], ['fx', 6, 6, 150], ['accent', 4, 4, 172], ['reactions', 4, 2, 160],
    ['ui', 6, 6, 122], ['foes', 3, 2, 252], ['stag', 1, 1, 252], ['runes', 5, 6, 132],
  ]) {
    await packInk(originals + name + '.png', 'ink-' + name, cols, rows, size,
      { empty: name === 'accent' ? [10] : [] })
  }
  for (const name of ['events0', 'events1', 'puzzles', 'graveyard', 'finale'])
    await sharp(originals + name + '.png').resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 88 }).toFile('assets/story/' + name + '.webp')
  await sharp(originals + 'logo.png').trim({ threshold: 10 }).resize({ width: 900, withoutEnlargement: true })
    .webp({ quality: 92 }).toFile('assets/ui/logo.webp')
}

main().catch(error => { console.error(error); process.exitCode = 1 })
