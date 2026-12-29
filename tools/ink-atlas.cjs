const fs = require('node:fs')
const sharp = require('sharp')

async function main() {
  const size = 320, cols = 6, rows = 7
  const { data, info } = await sharp('assets/characters/actors-ink.webp')
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  if (info.width !== size * cols || info.height !== size * rows)
    throw new Error('Expected a 6 by 7 sheet of 320 px illustrations')
  const metadata = []
  for (let index = 0; index < 37; index++) {
    const x = index % cols * size, y = Math.floor(index / cols) * size
    let left = size, right = -1, top = size, bottom = -1
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      if (data[((y + j) * info.width + x + i) * 4 + 3] < 8) continue
      left = Math.min(left, i)
      right = Math.max(right, i)
      top = Math.min(top, j)
      bottom = Math.max(bottom, j)
    }
    if (right < left || bottom < top) throw new Error('Missing illustration ' + index)
    // Include room for the antialiased tips without reading the adjacent cell.
    left = Math.max(0, left - 1)
    top = Math.max(0, top - 1)
    right = Math.min(size - 1, right + 1)
    bottom = Math.min(size - 1, bottom + 1)
    metadata.push({ rect: [x + left, y + top, right - left + 1, bottom - top + 1] })
  }
  fs.writeFileSync('art_source/metadata/actors-ink.json',
    JSON.stringify({ cols, rows, size, metadata }, null, 2) + '\n')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
