// Compile the native pixel sheets before cutting the fixed-ID sprite atlases.
// Asset sizes are in art pixels; display scaling is nearest-neighbour.
const fs = require('node:fs')
const sharp = require('sharp')
const source = 'art_source/originals/'
const pending = 'art_source/pending/'
const pixel = source + 'pixel/'
function spriteSource(name) {
  if (name.startsWith('parts')) return pending + name + '.png'
  const path = pixel + name + '.png'
  return fs.existsSync(path) ? path : source + name + '.png'
}

// Pull each colour 18% toward its luminance. Keep the same hue and preserve
// contrast between the light and dark clusters. Cut alpha after filtering.
async function pixels(image, sprite = false) {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    const grey = data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722
    for (let k = 0; k < 3; k++) {
      const tone = .82 * data[i + k] + .18 * grey
      const contrast = sprite ? 1.18 : 1
      const value = Math.round(((tone - 108) * contrast + 108) / 5) * 5
      data[i + k] = Math.min(255, Math.max(0, value))
    }
    if (sprite) data[i + 3] = data[i + 3] >= 104 ? 255 : 0
  }
  return sharp(data, { raw: info }).png().toBuffer()
}
async function emit(image, dest, sprite = false) {
  const buffer = await pixels(image, sprite)
  await sharp(buffer).webp({ lossless: true }).toFile('assets/' + dest + '.webp')
}
async function scenes() {
  for (const [i, set] of ['wardrobeA', 'wardrobeB'].entries()) {
    const raw = sharp(pending + set + '.png')
    const { width, height } = await raw.metadata()
    // The middle gutter on A is below the nominal third-row boundary.
    const split = i ? 772 : 816
    for (let j = 0; j < 2; j++) {
      await raw.clone().extract({ left: 0, width, top: j ? split : 0,
        height: j ? height - split : split }).png().toFile(pending + 'parts' + (2 * i + j) + '.png')
    }
  }
  await emit(sharp(pixel + 'logo.png').resize(240), 'ui/logo', true)
  for (const name of ['prologue', 'graveyard', 'finale'])
    await emit(sharp(pixel + name + '.png').resize(576, 384), 'story/' + name)
  for (const name of ['events0', 'events1', 'puzzles'])
    await emit(sharp(source + name + '.png').resize(name === 'puzzles' ? 504 : 640), 'story/' + name)
  await emit(sharp(pixel + 'cover.png').resize(640), 'backgrounds/cover')
  await emit(sharp(pixel + 'field0.png').resize(620), 'backgrounds/field0')
  for (const set of ['fields', 'lairs']) {
    const plate = sharp(pixel + set + '.png')
    const { width, height } = await plate.metadata()
    const w = Math.floor(width / 2), h = Math.floor(height / 3)
    for (let i = 0; i < 6; i++) {
      const scene = plate.clone().extract({
        left: i % 2 * w + 5, top: Math.floor(i / 2) * h + 5, width: w - 10, height: h - 10,
      })
      const name = set === 'lairs' ? 'lair' + i : i === 5 ? 'lodge' : 'field' + (i + 1)
      await emit(scene.resize(560, 316, { fit: 'fill' }), 'backgrounds/' + name)
    }
  }
  await emit(sharp(source + 'special.png').resize(840), 'backgrounds/special')
}
module.exports = { spriteSource, pixels, scenes }
