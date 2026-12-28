let ctx,
  playing = '',
  source = null,
  bgmGain,
  sfxGain,
  buffers = {},
  want = 'theme',
  currentTrack = null,
  lastFX = {}
const noises =
  'tap page door thunder rain rise snap break stitch stamp loot coin heal close spawn hit kill hurt death roar win unlock'.split(
    ' ',
  )
function volume() {
  if (!ctx) return
  bgmGain.gain.value = M.music * 0.62 * openingMusicLevel()
  sfxGain.gain.value = M.sfx * 0.61
}
function buffer(n) {
  if (!buffers[n])
    buffers[n] = fetch(url(n))
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => {
        delete buffers[n]
        return null
      })
  return buffers[n]
}
function enable() {
  if (!ctx) {
    let AudioAPI = window.AudioContext || window.webkitAudioContext
    if (!AudioAPI) return
    ctx = new AudioAPI()
    bgmGain = ctx.createGain()
    sfxGain = ctx.createGain()
    bgmGain.connect(ctx.destination)
    sfxGain.connect(ctx.destination)
    volume()
    for (let n of ['foley', 'attacks', 'react']) buffer(n)
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  if (!playing) music(want)
}
async function music(n) {
  want = n
  if (!ctx) return
  if (n === playing) return volume()
  playing = n
  let data = await buffer(n)
  if (!data) {
    if (playing === n) playing = ''
    return
  }
  if (playing !== n) return
  if (source) source.stop()
  if (currentTrack && currentTrack !== n) delete buffers[currentTrack]
  currentTrack = n
  volume()
  source = ctx.createBufferSource()
  source.buffer = data
  source.loop = true
  source.connect(bgmGain)
  source.start()
}
async function sound(n) {
  if (!ctx || M.sfx === 0 || lastFX[n] > clock) return
  lastFX[n] = clock + 0.065
  let i = noises.indexOf(n),
    bank = i >= 0 ? 'foley' : n[0] === 'a' ? 'attacks' : 'react'
  if (i < 0) i = n === 'state' ? 0 : Number(n.slice(1)) + (bank === 'react' ? 1 : 0)
  const cut = n === 'opening-cut'
  const cutFilm = cut ? film : null
  const data = await buffer(cut ? n : bank)
  if (!data || !Number.isInteger(i)) return
  if (cut && (film !== cutFilm || film.scenes[film.index]?.id !== 'blackout')) return
  let src = ctx.createBufferSource(),
    gain = ctx.createGain(),
    now = ctx.currentTime
  src.buffer = data
  src.connect(gain)
  gain.connect(sfxGain)
  let len = cut ? data.duration : bank === 'foley' && [2, 3, 4, 18, 19, 20].includes(i) ? 1.4 : bank === 'react' ? 0.92 : 0.67
  gain.gain.value = bank === 'attacks' ? 0.45 : 0.8
  gain.gain.setTargetAtTime(0.0001, now + len * 0.72, len * 0.07)
  src.start(now, cut ? 0 : i * 1.5, len)
}
