const sharp = require('sharp')
async function exportStages() {
  const cells = await Promise.all(Array.from({length: 6}, async (_, i) => ({
    input: await sharp('docs/screens/stage' + (i + 1) + '.png').resize(960, 540).png().toBuffer(),
    left: 8 + 968 * (i % 2), top: 8 + 548 * Math.floor(i / 2)
  })))
  await sharp({create: {width: 1944, height: 1652, channels: 3, background: '#17110b'}})
    .composite(cells).jpeg({quality: 94}).toFile('docs/screens/stages.jpg')
}
exportStages().catch(error => { console.error(error); process.exitCode = 1 })
