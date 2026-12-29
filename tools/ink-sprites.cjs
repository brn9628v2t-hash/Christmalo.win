const fs = require('node:fs')
const sharp = require('sharp')

async function grid(path, cols, rows) {
  const { width, height } = await sharp(path).metadata()
  return (i, inset = 0) => {
    const col = i % cols, row = Math.floor(i / cols)
    const left = Math.round(col * width / cols), top = Math.round(row * height / rows)
    return sharp(path).extract({ left: left + inset, top: top + inset,
      width: Math.round((col + 1) * width / cols) - left - 2 * inset,
      height: Math.round((row + 1) * height / rows) - top - 2 * inset })
  }
}

async function inkBounds(image, label) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  let x0 = width, y0 = height, x1 = -1, y1 = -1
  let transparent = 0
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] < 25) {
      transparent++
      continue
    }
    x0 = Math.min(x0, x)
    y0 = Math.min(y0, y)
    x1 = Math.max(x1, x)
    y1 = Math.max(y1, y)
  }
  if (transparent < .08 * width * height) throw new Error('Opaque cutout ' + label)
  if (x1 - x0 < 5 || y1 - y0 < 5) throw new Error('Empty cutout ' + label)
  const left = Math.max(x0 - 1, 0), top = Math.max(y0 - 1, 0)
  return sharp(data, { raw: { width, height, channels: 4 } }).extract({
    left, top, width: Math.min(x1 + 2, width) - left, height: Math.min(y1 + 2, height) - top,
  })
}

async function packInk(path, name, cols, rows, size, { onCut, empty = [] } = {}) {
  const cut = await grid(path, cols, rows)
  const layers = [], metadata = []
  for (let i = 0; i < cols * rows; i++) {
    if (empty.includes(i)) {
      metadata.push(null)
      continue
    }
    const drawing = await inkBounds(cut(i, 2), name + '/' + i)
    if (onCut) await onCut(drawing.clone(), i)
    const { data, info } = await drawing.resize(size - 16, size - 16,
      { fit: 'inside', withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true })
    const left = i % cols * size + Math.floor((size - info.width) / 2)
    const top = Math.floor(i / cols) * size + Math.floor((size - info.height) / 2)
    layers.push({ input: data, left, top })
    metadata.push({ rect: [left, top, info.width, info.height] })
  }
  fs.writeFileSync('art_source/metadata/' + name + '.json',
    JSON.stringify({ size, cols, rows, metadata }, null, 2) + '\n')
  await sharp({ create: { width: cols * size, height: rows * size, channels: 4,
    background: '#00000000' } }).composite(layers).webp({ quality: 94 }).toFile('assets/ui/' + name + '.webp')
}

module.exports = { grid, packInk }
