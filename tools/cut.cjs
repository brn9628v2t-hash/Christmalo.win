const sharp = require('sharp'),
  fs = require('fs')
const { PNG } = require('pngjs')
const { pixels, spriteSource } = require('./pixel-art.cjs')
const out = 'art_source/pending/',
  root = 'art_source/originals/'
const spec = {
  heads: [3, 3, 54],
  props: [4, 4, 70],
  winter: [4, 4, 102],
  traces: [1, 3, 110],
  passages: [2, 2, 102],
  cuts: [2, 2, 102],
  parts: [4, 3, 46],
  foes: [6, 6, 54],
  boss: [4, 3, 102],
  items: [5, 5, 46],
  ui: [6, 6, 42],
  fx: [6, 6, 46],
  strikes: [4, 4, 70],
  reactions: [4, 2, 54],
  objects: [5, 4, 54],
  runes: [5, 6, 50],
}
async function cut(name) {
  const file = spriteSource(name)
  const type = name.replace(/\d+$/, ''),
    [cols, rows, size] = spec[type]
  let { data, width: w, height: h } = PNG.sync.read(fs.readFileSync(file))
  const threshold = type === 'parts' ? 210 : file.includes('/pixel/') ? 135 : 45
  if (type === 'parts' || file.includes('/pixel/'))
    for (let i = 3; i < data.length; i += 4) data[i] = data[i] > threshold ? 255 : 0
  let alpha = (x, y) => data[(y * w + x) * 4 + 3] > threshold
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
    // Seven status icons on the fourth source row. The last one (magnet)
    // belongs at ID 24, replacing the extra cogwheel on row five.
    for (let c = 0; c < cols; c++) {
      let n = r * cols + c,
        x0 = xx[c],
        x1 = xx[c + 1],
        y0 = yy[r],
        y1 = yy[r + 1]
      if (name === 'ui' && (r === 3 || n === 24)) {
        const splits = [0, 179, 350, 491, 683, 852, 1064, w]
        const index = n - 18
        x0 = splits[index]
        x1 = splits[index + 1]
        y0 = 652
        y1 = 862
      }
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
        input: await pixels(crop.resize(size - 6, size - 6, {
          fit: 'contain', background: '#0000',
        }), true),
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
    .webp({ lossless: true })
    .toFile(folder + name + '.webp')
  console.log(name, w, h, yy)
}
;(async () => {
  const names = process.argv.slice(2)
  if (names.includes('--all')) {
    await require('./pixel-art.cjs').scenes()
    for (const type of Object.keys(spec)) {
      if (type === 'items' || type === 'parts')
        for (let i = 0; i < 4; i++) await cut(type + i)
      else await cut(type)
    }
  } else for (const name of names) await cut(name)
})()
