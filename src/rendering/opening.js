const openingShots = [
  { id: 'home', duration: 5.4, art: ['opening-ink'], frame: 0 },
  { id: 'workshop', duration: 4.4, art: ['opening-ink'], frame: 1 },
  { id: 'sleep', duration: 3.2, art: ['opening-ink'], frame: 2 },
  { id: 'door', duration: 4.3, art: ['opening-ink'], frame: 3, sound: 'door', cue: .19 },
  { id: 'blackout', duration: .92, art: [], sound: 'opening-cut', cue: .25 },
  { id: 'blood', duration: 3.2, art: ['opening-ink-blood'] },
  { id: 'grave', duration: 3.7, art: ['opening-ink-grave'], frame: 0 },
  { id: 'fall', duration: 2.65, art: ['opening-ink-grave'], frame: 1 },
]
const openingWidth = 832, openingHeight = 466

function advanceOpening(seconds) {
  const shot = film.scenes[film.index]
  if (!shot.art.every(name => img(name).complete)) return
  const before = film.elapsed
  film.elapsed += seconds
  if (shot.cue !== undefined && before < shot.cue && film.elapsed >= shot.cue)
    sound(shot.sound)
  volume()
  if (film.elapsed >= shot.duration) turn()
}

function openingMusicLevel() {
  if (mode !== 'story' || film?.kind !== 'opening') return 1
  const shot = film.scenes[film.index]?.id
  if (shot === 'home' || shot === 'workshop') return 1
  if (shot === 'sleep') return 1 - ease(film.elapsed / 2.3)
  return 0
}

function openingPanel(name, frame) {
  const image = img(name)
  if (!image.naturalWidth) return
  const cols = name === 'opening-ink-grave' ? 1 : 2
  const w = image.width / cols, h = image.height / 2
  const x = (frame % cols) * w, y = Math.floor(frame / cols) * h
  const scale = Math.min(openingWidth / (w - 6), openingHeight / (h - 6))
  const displayWidth = (w - 6) * scale, displayHeight = (h - 6) * scale
  c.drawImage(image, x + 3, y + 3, w - 6, h - 6,
    (openingWidth - displayWidth) / 2, (openingHeight - displayHeight) / 2, displayWidth, displayHeight)
}

function drawOpeningBlood(time) {
  const image = img('opening-ink-blood')
  if (!image.naturalWidth || time < .27 || time >= 2.86) return
  const slices = [[0, 120], [0, 271], [0, openingHeight], [287, openingHeight]]
  const [top, bottom] = slices[time < .8 ? 0 : time < 1.42 ? 1 : time < 2.26 ? 2 : 3]
  // A sequence of stationary ink impressions moves from the top down.
  // No world illustration is visible before the final black hold.
  c.save()
  c.beginPath()
  c.moveTo(0, top)
  if (top) {
    for (let x = 0; x <= openingWidth; x += 4)
      c.lineTo(x, top - 12 * Math.sin(.041 * x) - 4 * Math.cos(.11 * x))
  } else c.lineTo(openingWidth, 0)
  c.lineTo(openingWidth, bottom)
  for (let x = openingWidth; x >= 0; x -= 4) {
    const run = bottom === openingHeight ? 0 : 20 * Math.sin(.047 * x) + 8 * Math.cos(.109 * x)
    c.lineTo(x, bottom + run)
  }
  c.closePath()
  c.clip()
  c.drawImage(image, 0, 0, openingWidth, openingHeight)
  c.restore()
}

function drawOpening() {
  const { id, art, frame } = film.scenes[film.index]
  if (art.some(name => !img(name).complete)) {
    ink('삽화를 불러오는 중', screenWidth / 2, 270, 18)
    return
  }
  const scale = Math.min(screenWidth / openingWidth, 540 / openingHeight)
  c.save()
  c.translate((screenWidth - openingWidth * scale) / 2, (540 - openingHeight * scale) / 2)
  c.scale(scale, scale)
  c.beginPath()
  c.rect(0, 0, openingWidth, openingHeight)
  c.clip()
  c.imageSmoothingEnabled = true
  if (frame !== undefined) openingPanel(art[0], frame)
  else if (id === 'blood') drawOpeningBlood(film.elapsed)
  const shade = c.createLinearGradient(0, 0, openingWidth, 0)
  shade.addColorStop(0, '#0009')
  shade.addColorStop(.026, '#0000')
  shade.addColorStop(.974, '#0000')
  shade.addColorStop(1, '#0009')
  c.fillStyle = shade
  c.fillRect(0, 0, openingWidth, openingHeight)
  c.restore()
}
