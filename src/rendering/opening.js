const openingShots = [
  { id: 'home', duration: 5.4, art: ['opening-home', 'opening-deer'] },
  { id: 'workshop', duration: 4.4, art: ['opening-home'] },
  { id: 'sleep', duration: 3.2, art: ['opening-home'] },
  { id: 'door', duration: 4.3, art: ['opening-home', 'opening-bedroom'],
    sound: 'door', cue: .19 },
  { id: 'blackout', duration: .92, art: [], sound: 'opening-cut', cue: .25 },
  { id: 'blood', duration: 3.2, art: ['opening-bedroom', 'opening-blood'] },
  { id: 'grave', duration: 3.7, art: ['opening-grave'] },
  { id: 'fall', duration: 2.65, art: ['opening-grave'] },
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

function openingPanel(name, column, row) {
  const image = img('opening-' + name)
  if (!image.naturalWidth) return
  const grave = name === 'grave'
  const sourceX = grave ? 2 : 2 + column * 836
  const sourceY = grave ? (row ? 668 : 2) : 2 + row * 470
  const sw = grave ? 1178 : openingWidth, sh = grave ? 660 : openingHeight
  c.drawImage(image, sourceX, sourceY, sw, sh, 0, 0, openingWidth, openingHeight)
}

function drawOpeningHouse(time) {
  openingPanel('home', 0, 0)
  const deer = img('opening-deer')
  if (!deer.naturalWidth) return
  const down = ease((time - .62) / 1.28)
  const up = ease((time - 2.72) / 1.24)
  const pose = Math.round(16 * (1 - down * (1 - up)))
  c.drawImage(deer, pose * 95, 0, 95, 101, 671, 246, 95, 101)
}

function drawOpeningDoor(time) {
  const opening = ease((time - .12) / 2.38)
  openingPanel('home', 1, 1)
  if (opening <= 0) return
  c.save()
  c.globalAlpha = ease(opening / .08)
  openingPanel('bedroom', 1, 0)
  c.restore()

  // Use the closed door's real oak texture and project narrow strips
  // around the hinge. The original hallway painting is revealed behind it.
  const image = img('opening-home')
  const hallway = img('opening-bedroom')
  if (!image.naturalWidth || !hallway.naturalWidth || opening >= 1) return
  const doorOpacity = 1 - ease((opening - .87) / .13)
  c.save()
  c.globalAlpha = doorOpacity * ease(opening / .08)
  // Hide the knob painted on the final door while the moving slab carries
  // its own knob past it. The replacement is a nearby strip of the plank.
  c.drawImage(hallway, 838 + 528, 2 + 257, 42, 62, 528, 182, 42, 62)
  c.restore()
  const mix = (a, b, t) => a + (b - a) * t
  const hinge = mix(559, 531, opening)
  const free = hinge + 163 - 108 * opening
  const leftTop = mix(48, 24, opening), rightTop = mix(42, 49, opening)
  const leftBottom = mix(363, 350, opening), rightBottom = mix(365, 368, opening)
  c.save()
  c.globalAlpha = doorOpacity
  for (let i = 0; i < 56; i++) {
    const u = i / 56
    const top = mix(leftTop, rightTop, u)
    const bottom = mix(leftBottom, rightBottom, u)
    c.drawImage(image, 838 + 559 + 162 * u, 472 + 44, 162 / 56 + .4, 322,
      mix(hinge, free, u), top, (free - hinge) / 56 + .6, bottom - top)
  }
  c.restore()
}

function drawOpeningBlood(time, duration) {
  const image = img('opening-blood')
  if (!image.naturalWidth) return
  const top = Math.round(-image.height + (image.height + openingHeight + 4) * clamp(time / duration, 0, 1))
  // The grave cut starts after this entire layer has travelled below the frame.
  c.drawImage(image, 0, top)
}

function drawOpening() {
  const { id, duration, art } = film.scenes[film.index]
  if (art.some(name => !img(name).complete)) {
    ink('삽화를 불러오는 중', screenWidth / 2, 270, 18)
    return
  }
  const time = film.elapsed, quiet = reducedMotion.matches
  const scale = Math.min(screenWidth / openingWidth, 540 / openingHeight)
  c.save()
  c.translate((screenWidth - openingWidth * scale) / 2, (540 - openingHeight * scale) / 2)
  c.scale(scale, scale)
  c.beginPath()
  c.rect(0, 0, openingWidth, openingHeight)
  c.clip()
  c.imageSmoothingEnabled = true
  let fade = 1
  if (id === 'home') {
    drawOpeningHouse(quiet ? 0 : time)
    fade = ease(time / .45) * ease((duration - time) / .35)
  } else if (id === 'workshop') {
    openingPanel('home', 0, 1)
    fade = ease(time / .38) * ease((duration - time) / .35)
  } else if (id === 'sleep') {
    openingPanel('home', 1, 1)
    fade = ease(time / .42)
  } else if (id === 'door') {
    drawOpeningDoor(quiet ? 4 : time)
  } else if (id === 'blood') {
    if (quiet) {
      if (time > duration * .26 && time < duration * .85) openingPanel('bedroom', 0, 1)
    } else drawOpeningBlood(time, duration)
  } else if (id === 'grave' || id === 'fall') {
    openingPanel('grave', 0, id === 'fall' ? 1 : 0)
    if (id === 'fall') fade = ease((duration - time) / .24)
  }
  if (fade < 1) {
    c.fillStyle = '#000'
    c.globalAlpha = 1 - fade
    c.fillRect(0, 0, openingWidth, openingHeight)
    c.globalAlpha = 1
  }
  // Narrow straight side fades blend the rectangular picture into the
  // letterbox on phones without cutting off the deer or the doorway.
  const shade = c.createLinearGradient(0, 0, openingWidth, 0)
  shade.addColorStop(0, '#0009')
  shade.addColorStop(.026, '#0000')
  shade.addColorStop(.974, '#0000')
  shade.addColorStop(1, '#0009')
  c.fillStyle = shade
  c.fillRect(0, 0, openingWidth, openingHeight)
  c.restore()
}
