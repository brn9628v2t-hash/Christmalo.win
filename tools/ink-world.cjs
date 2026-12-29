const fs = require('node:fs')
const sharp = require('sharp')

const originals = 'art_source/originals/ink-world/'
const src = name => sharp(originals + name + '.png')
const background = 'assets/backgrounds/'
const story = 'assets/story/'
const ui = 'assets/ui/'
const webp = (image, path, quality = 87) => image.webp({ quality }).toFile(path + '.webp')

async function grid(name, cols, rows) {
  const { width, height } = await src(name).metadata()
  return (i, inset = 0) => {
    const col = i % cols, row = Math.floor(i / cols)
    const left = Math.round(col * width / cols), top = Math.round(row * height / rows)
    return src(name).extract({ left: left + inset, top: top + inset,
      width: Math.round((col + 1) * width / cols) - left - 2 * inset,
      height: Math.round((row + 1) * height / rows) - top - 2 * inset })
  }
}

async function inkBounds(image, label) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  let x0 = width, y0 = height, x1 = -1, y1 = -1
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] < 25) continue
    x0 = Math.min(x0, x)
    y0 = Math.min(y0, y)
    x1 = Math.max(x1, x)
    y1 = Math.max(y1, y)
  }
  if (x1 - x0 < 5 || y1 - y0 < 5) throw new Error('Empty cutout ' + label)
  const left = Math.max(x0 - 1, 0), top = Math.max(y0 - 1, 0)
  return sharp(data, { raw: { width, height, channels: 4 } }).extract({
    left, top, width: Math.min(x1 + 2, width) - left, height: Math.min(y1 + 2, height) - top,
  })
}

async function pack(name, cols, rows) {
  const cut = await grid(name, cols, rows)
  const size = 232, layers = [], metadata = []
  for (let i = 0; i < cols * rows; i++) {
    const drawing = await inkBounds(cut(i, 2), name + '/' + i)
    if (name === 'landmarks' && [12, 13].includes(i))
      await webp(drawing.clone().resize({ width: i === 12 ? 140 : 130, withoutEnlargement: true }),
        background + (i === 12 ? 'spawncrack' : 'spawnsoil'))
    const { data, info } = await drawing.resize(216, 216, { fit: 'inside', withoutEnlargement: true })
      .png().toBuffer({ resolveWithObject: true })
    const left = i % cols * size + Math.floor((size - info.width) / 2)
    const top = Math.floor(i / cols) * size + Math.floor((size - info.height) / 2)
    layers.push({ input: data, left, top })
    metadata.push({ rect: [left, top, info.width, info.height] })
  }
  const sheet = 'ink-' + name
  fs.writeFileSync('art_source/metadata/' + sheet + '.json',
    JSON.stringify({ size, cols, rows, metadata }, null, 2) + '\n')
  await webp(sharp({ create: { width: cols * size, height: rows * size, channels: 4,
    background: '#00000000' } }).composite(layers), ui + sheet, 94)
}

async function main() {
  await webp(src('cover').resize({ width: 1540 }), background + 'cover', 90)
  for (const [sheet, names] of [
    ['fields', ['field0', 'field1', 'field2', 'field3']],
    ['worlds', ['field4', 'field5', 'lair0', 'lair1']],
    ['bosses', ['lair2', 'lair3', 'lair4', 'lair5']],
    ['rooms', [null, null, 'lodge', null]],
  ]) {
    const cut = await grid(sheet, 2, 2)
    for (let i = 0; i < names.length; i++)
      if (names[i]) await webp(cut(i, 3), background + names[i])
  }
  await webp(src('rooms').resize({ width: 1598 }), background + 'special')
  await webp(src('opening'), story + 'opening-ink', 91)
  await webp(src('grave'), story + 'opening-ink-grave', 91)
  await webp(src('blood').resize({ width: 832 }), story + 'opening-ink-blood', 87)
  for (const [name, cols, rows] of [['props', 4, 4], ['landmarks', 4, 4], ['routes', 4, 2]])
    await pack(name, cols, rows)
}
main().catch(error => { console.error(error); process.exitCode = 1 })
