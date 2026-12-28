const sharp = require('sharp')

const originals = 'art_source/originals/pixel/opening-'
const output = 'assets/story/opening-'
const save = (image, name) => image.webp({ quality: 92 }).toFile(output + name + '.webp')

async function main() {
  await Promise.all(
    ['home', 'bedroom', 'grave'].map(name => save(sharp(originals + name + '.png'), name)),
  )

  const bloodWidth = 832, panelHeight = 466, join = 65
  const bloodPanel = left => sharp(originals + 'bedroom.png')
    .extract({ left, top: 472, width: bloodWidth, height: panelHeight }).removeAlpha().raw().toBuffer()
  const [drips, body] = await Promise.all([bloodPanel(2), bloodPanel(838)])
  const curtainHeight = panelHeight * 2 - join
  const curtain = Buffer.alloc(bloodWidth * curtainHeight * 4)
  for (let y = 0; y < curtainHeight; y++) for (let x = 0; x < bloodWidth; x++) {
    const t = Math.max(0, Math.min(1, (y - (panelHeight - join)) / join))
    const mix = t * t * (3 - 2 * t)
    const fullPixel = (Math.min(y, panelHeight - 1) * bloodWidth + x) * 3
    const dripPixel = (Math.max(0, y - (panelHeight - join)) * bloodWidth + x) * 3
    const pixel = (y * bloodWidth + x) * 4
    for (let i = 0; i < 3; i++) curtain[pixel + i] = body[fullPixel + i] * (1 - mix) + drips[dripPixel + i] * mix
    const edge = 44 + 13 * Math.sin(x * .045) + 12 * Math.cos(x * .097)
    curtain[pixel + 3] = 255 * Math.max(0, Math.min(1, (y - edge) / 3))
  }
  await save(sharp(curtain, { raw: { width: bloodWidth, height: curtainHeight, channels: 4 } }), 'blood')

  // Both poses come from the approved house sheet. Animate only the neck
  // and head patch so the sleigh, hooves and scenery stay in place.
  const width = 95, height = 101, frames = 17
  const pose = left => sharp(originals + 'home.png')
    .extract({ left, top: 248, width, height }).removeAlpha().raw().toBuffer()
  const [lowered, raised] = await Promise.all([pose(673), pose(1509)])
  // Corresponding landmarks in the two crops: muzzle, eye, forehead,
  // antler tips, and the two sides of the neck at the shoulder.
  const landmarks = [
    [24, 85, 29, 34], [23, 73, 39, 29], [32, 65, 45, 25],
    [17, 49, 34, 11], [29, 55, 59, 13], [43, 56, 51, 33],
    [47, 65, 43, 53], [55, 45, 56, 45], [54, 76, 54, 76],
    [12, 92, 12, 92], [42, 94, 42, 94],
  ]
  const sheet = Buffer.alloc(width * height * frames * 3)
  const coordinate = (n, max) => Math.min(max - 1, Math.max(0, Math.round(n)))
  for (let frame = 0; frame < frames; frame++) {
    const progress = frame / (frames - 1)
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      // Pin the patch boundary, and narrow the warp to its nearer landmarks.
      const edge = Math.min(x, width - 1 - x, y, height - 1 - y, 10) / 10
      let dx = 0, dy = 0, weights = 0
      for (const [ax, ay, bx, by] of landmarks) {
        const u = x - (ax + (bx - ax) * progress)
        const v = y - (ay + (by - ay) * progress)
        const weight = 1 / (20 + u * u + v * v) ** 1.65
        weights += weight
        dx += (bx - ax) * weight
        dy += (by - ay) * weight
      }
      const blend = progress * edge
      const from = (coordinate(y - dy / weights * progress * edge, height) * width
        + coordinate(x - dx / weights * progress * edge, width)) * 3
      const to = (coordinate(y + dy / weights * (1 - progress) * edge, height) * width
        + coordinate(x + dx / weights * (1 - progress) * edge, width)) * 3
      const dest = (y * width * frames + frame * width + x) * 3
      for (let channel = 0; channel < 3; channel++)
        sheet[dest + channel] = lowered[from + channel] * (1 - blend) + raised[to + channel] * blend
    }
  }
  await save(sharp(sheet, { raw: { width: width * frames, height, channels: 3 } }), 'deer')
}

main().catch(error => { console.error(error); process.exitCode = 1 })
