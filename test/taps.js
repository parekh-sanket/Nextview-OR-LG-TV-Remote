// A finger on every button, one phone after the other: does it reach the pretend TV?
//   npm run taps                 four sizes in Chrome
//   npm run taps -- --safari     in Safari's engine
//   npm run taps -- --size=360x660
import { option, phone, playVideo, safari, start, wait } from './browser.js'

const sizes = (option('size') ?? '320x450,360x660,412x771,673x720').split(',').map(s => s.split('x').map(Number))
const all = await start(), { box, tube } = all.home
const told = () => JSON.stringify([box.log, box.pointer, tube.log, box.app, box.volume, box.muted, box.text, box.power])
let failed = false

for (const [w, h] of sizes) {
  box.change({ app: 'com.webos.app.home', typing: false, power: 'Active', muted: false, volume: 8 })
  const { context, page, errors } = await phone(all, w, h), bad = []; let n = 0
  const line = safari ? null : await context.newCDPSession(page)
  const finger = async (type, x, y) => {
    if (line) return line.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] })
    if (type === 'up') return page.mouse.up()
    await page.mouse.move(x, y); if (type === 'down') await page.mouse.down()
  }
  const at = async (q, x, y) => { const r = await page.locator(q).boundingBox(); return [r.x + r.width * x, r.y + r.height * y] }
  const drag = async (q, x, y, dx, dy) => { const [a, b] = await at(q, x, y); await finger('down', a, b); for (let i = 1; i < 8; i++) { await finger('move', a + dx * i, b + dy * i); await wait(12) } await finger('up'); await wait(150) }
  const touch = async (q, x, y) => { await finger('down', ...await at(q, x, y)); await wait(40); await finger('up') }
  /** The TV has to hear something new. */
  const reaches = async (what, press, ms = 1200) => {
    n++; const was = told(); try { await press() } catch { return bad.push(`${what} (cannot be pressed)`) }
    for (const from = Date.now(); Date.now() - from < ms; await wait(25)) if (told() !== was) return
    bad.push(what)
  }
  /** The phone has to show something. */
  const shows = async (what, press, is, arg) => { n++; try { await press(); await page.waitForFunction(is, arg, { timeout: 1500 }) } catch { bad.push(what) } }
  const tap = q => () => page.tap(q)

  await reaches('Back', tap('[data-key=BACK]')); await reaches('Home', tap('[data-key=HOME]'))
  await reaches('volume up', tap('[data-volume=up]')); await reaches('volume down', tap('[data-volume=down]'))
  await reaches('mute', tap('#mute')); await reaches('sound on', tap('#mute'))
  await page.tap('#modes [data-mode=pad]'); await wait(300)
  await reaches('slide on the mouse pad', () => drag('#pad', .3, .4, 9, 4))
  await reaches('tap on the mouse pad', () => touch('#pad', .4, .5))
  await reaches('scroll', () => drag('#strip', .5, .3, 0, 12)); await wait(300)
  await page.tap('#modes [data-mode=arrows]'); await wait(400)
  for (const [key, x, y] of [['UP', .5, .1], ['DOWN', .5, .9], ['LEFT', .1, .5], ['RIGHT', .9, .5], ['ENTER', .5, .5]]) {
    const before = box.pointer.length; await reaches(key, () => touch('.ring', x, y))
    if (!JSON.stringify(box.pointer.slice(before)).includes(key)) bad.push(`${key} sent another key`)
  }
  await playVideo(all.home, page); await page.tap('#modes [data-mode=video]'); await wait(400)
  for (const [what, q] of [['pause', '#play'], ['play', '#play'], ['jump back', '#back'], ['jump forward', '#ahead'], ['next', '#next'], ['previous', '#previous']]) { await reaches(what, tap(q)); await wait(120) }
  await reaches('drag the bar', () => drag('#track', .1, .5, 25, 0))
  for (let i = 1; i < 5; i++) await shows(`${i * 10} seconds`, tap(`#steps button:nth-child(${i})`), s => mine.step === s, i * 10)
  box.change({ typing: true }); await wait(300)
  const ready = await page.locator('#go-type').isVisible()
  await shows('open Type', tap(ready ? '#go-type' : '#type'), () => !document.getElementById('type-pop').hidden)
  await page.tap('#words'); await reaches('typing', () => page.keyboard.type('hello')); await wait(200)
  await reaches('Delete', tap('#erase')); await reaches('Clear', tap('#clear'))
  await page.keyboard.type('hi'); await wait(150); await reaches('Enter', tap('#type-form [type=submit]')); await wait(700); box.change({ typing: false })
  await page.tap('[data-tab=apps]'); await wait(500); await reaches('open an app', () => page.locator('#all button').nth(1).tap())
  await page.tap('[data-tab=find]'); await page.fill('#q', 'quiet'); await shows('search on the TV', tap('#on-tv'), () => mine.mode === 'arrows')
  await page.tap('[data-tab=more]'); await wait(400); await reaches('HDMI', () => page.locator('#inputs button').nth(1).tap())
  await page.tap('[data-tab=remote]'); await wait(400); await page.evaluate(() => send({ k: 'app', id: 'netflix' })); await wait(200); await playVideo(all.home, page)
  await shows('open For you', tap('[data-tab=saved]'), () => !document.getElementById('saved').hidden && !!document.querySelector('#last-list .hit')); await wait(500)
  await shows('star for a video', tap('#now-list .star'), () => !!document.querySelector('#fav-videos .star'))
  await shows('choose favourite apps', tap('.more-apps'), () => !document.getElementById('pick-pop').hidden); await wait(500)
  await shows('a favourite app', tap('#pick-apps button:nth-child(2)'), () => document.querySelector('#pick-apps button:nth-child(2)').getAttribute('aria-pressed') === 'true')
  await page.tap('#pick-pop .round'); await wait(400)
  await reaches('close a recent app', () => page.locator('#last-list .add').last().tap()); await wait(300)
  await reaches('play a favourite video', tap('#fav-videos .press')); await wait(500)
  box.change({ app: 'netflix' }); await wait(900); await page.tap('[data-tab=saved]'); await wait(500)
  await shows('the video to go on with is there', async () => {}, () => !!document.querySelector('#go-list .hit'))
  await reaches('go on with a video', tap('#go-list .press')); await wait(500); await page.tap('[data-tab=saved]'); await wait(500)
  await shows('take a favourite away', () => page.locator('#fav-videos .star').first().tap(), () => !document.querySelector('#fav-videos .star'))
  await reaches('open a favourite app', tap('#fav-apps button')); await wait(500); await page.tap('[data-tab=more]'); await wait(400)
  for (const id of ['sponsor', 'night-from', 'night-most', 'skip-ads', 'mute-ads', 'speak-to', 'timers', 'speed', 'turn', 'look', 'motion', ...safari ? [] : ['full']]) {   // an iPhone has no full screen
    for (let i = await page.locator(`#${id} button`).count(); i >= 1; i--) await shows(`${id}, choice ${i}`, () => page.locator(`#${id} button`).nth(i - 1).tap(), ([id, i]) => document.querySelector(`#${id} button:nth-child(${i})`).classList.contains('on'), [id, i])
  }
  await page.evaluate(() => tab('remote')); await page.tap('#power'); await wait(500)
  await reaches('only the screen off', tap('#screen-off')); await wait(500); await reaches('screen on', tap('#over-do')); await wait(500)
  await page.tap('#power'); await wait(500); await reaches('turn off', tap('#turn-off'), 1500)
  console.log(`${w}x${h}: ${n} presses, ${bad.length ? `NOT working: ${bad.join(', ')}` : 'all work'}${errors.length ? `, errors: ${errors.join('; ')}` : ''}`)
  if (bad.length || errors.length) failed = true
  await context.close(); await wait(300)
}
await all.browser.close(); process.exit(failed ? 1 : 0)
