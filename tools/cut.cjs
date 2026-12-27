const sharp = require('sharp'),
  fs = require('fs')
const { PNG } = require('pngjs')
const out = 'art_source/pending/',
  root = 'art_source/originals/'
const spec = {
  heads: [3, 3, 180],
  traces: [1, 3, 384],
  passages: [2, 2, 384],
  cuts: [2, 2, 384],
  parts: [4, 3, 216],
  foes: [6, 6, 160],
  boss: [4, 3, 256],
  items: [5, 5, 128],
  ui: [6, 6, 120],
  fx: [6, 6, 120],
  strikes: [4, 4, 160],
  reactions: [4, 2, 144],
  objects: [5, 4, 156],
  runes: [5, 6, 140],
}
async function cut(name) {
  const file = (name.startsWith('parts') ? out : root) + name + '.png'
  if (!fs.existsSync(file)) return
  const type = name.replace(/\d+$/, ''),
    [cols, rows, size] = spec[type]
  let { data, width: w, height: h } = PNG.sync.read(fs.readFileSync(file))
  let alpha = (x, y) => data[(y * w + x) * 4 + 3] > 45
  function split(n, len, read) {
    let coords = [0]
    for (let i = 1; i < n; i++) {
      let cost = Infinity,
        best,
        mid = (len * i) / n
      for (let j = Math.round(mid - (len * 0.21) / n); j < mid + (len * 0.21) / n; j++) {
        let v = read(j) + Math.abs(mid - j) * 0.008
        if (v < cost) {
          cost = v
          best = j
        }
      }
      coords.push(best)
    }
    return [...coords, len]
  }
  let yy = split(rows, h, (y) => {
    let n = 0
    for (let x = 0; x < w; x++) n += alpha(x, y)
    return n
  })
  let cells = [],
    metadata = []
  for (let r = 0; r < rows; r++) {
    let xx = split(cols, w, (x) => {
      let n = 0
      for (let y = yy[r]; y < yy[r + 1]; y++) n += alpha(x, y)
      return n
    })
    for (let c = 0; c < cols; c++) {
      let n = r * cols + c,
        x0 = xx[c],
        x1 = xx[c + 1],
        y0 = yy[r],
        y1 = yy[r + 1]
      let l = x1,
        t = y1,
        b = y0,
        right = x0
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++)
          if (alpha(x, y)) {
            l = Math.min(l, x)
            t = Math.min(t, y)
            b = Math.max(b, y)
            right = Math.max(right, x)
          }
      if (l > right) throw Error('empty ' + n)
      let box = { left: l, top: t, width: right - l + 1, height: b - t + 1 }
      metadata.push({ cell: [x0, y0, x1, y1], box })
      let crop = sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract(box)
      if (type === 'parts' || type === 'items') {
        let dim = type === 'parts' ? 512 : Math.max(256, Math.ceil(Math.max(w / cols, h / rows)))
        fs.mkdirSync((type === 'parts' ? out : root) + type, { recursive: true })
        await crop
          .clone()
          .resize(dim, dim, { fit: 'contain', background: '#0000' })
          .png()
          .toFile(
            (type === 'parts' ? out : root) +
              type +
              '/' +
              (Number(name.slice(-1)) * cols * rows + n) +
              '.png',
          )
      }
      cells.push({
        input: await crop
          .resize(size - 6, size - 6, { fit: 'contain', background: '#0000' })
          .png()
          .toBuffer(),
        left: c * size + 3,
        top: r * size + 3,
      })
    }
  }
  fs.writeFileSync(
    'art_source/metadata/' + name + '.json',
    JSON.stringify({ width: w, height: h, cols, rows, size, metadata }, null, 1),
  )
  let folder =
    type === 'parts'
      ? out
      : type === 'items'
        ? 'assets/items/'
        : ['heads', 'foes', 'boss'].includes(type)
          ? 'assets/characters/'
          : 'assets/ui/'
  await sharp({ create: { width: cols * size, height: rows * size, channels: 4, background: '#0000' } })
    .composite(cells)
    .webp({ quality: 92 })
    .toFile(folder + name + '.webp')
  console.log(name, w, h, yy)
}
;(async () => {
  for (const name of process.argv.slice(2)) await cut(name)
})()
