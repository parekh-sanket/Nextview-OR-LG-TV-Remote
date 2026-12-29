// Drags the window through the sizes of all phones while the remote is open, and measures every page at every step.
//   npm run screens                     phones, 280 to 460 wide, in Chrome
//   npm run screens -- --safari         the same in Safari's engine
//   npm run screens -- --wide           tablets, sideways, turning to and fro
//   npm run screens -- --font=Roboto.ttf --text=1.3     the letters of Android, and larger text as Samsung has it
//   npm run screens -- --pictures=DIR   some pictures. Look at them: numbers do not see everything
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { option, phone, playVideo, safari, start, wait } from './browser.js'

const range = (from, to, step) => Array.from({ length: Math.floor(Math.abs(to - from) / step) + 1 }, (_, i) => from + Math.sign(to - from) * step * i)
const wide = process.argv.includes('--wide')
const sizes = wide
  ? [...range(460, 1100, 20).map(w => [w, 800]), ...range(560, 960, 20).map(w => [w, 360]), ...range(300, 460, 10).map(h => [740, h]), [360, 740], [740, 360], [360, 740], [393, 852], [852, 393], [393, 852]]
  : [...range(280, 460, 6).map(w => [w, 600]), ...range(440, 960, 13).map(h => [360, h]), ...range(960, 440, 20).map(h => [412, h]), ...range(460, 280, 9).map(w => [w, 760])]

// These run in the page and use its own names: mine, tv, video, tab(), showState() of public/page.js.
const pages = {
  touch: () => { mine.mode = 'pad'; tab('remote'); showState() },
  arrows: () => { mine.mode = 'arrows'; showState() },
  video: () => { mine.mode = 'video'; video = { ...video, title: 'One hour of soft piano music for a quiet evening', by: 'Evening Music Channel' }; showState() },
  'type now': () => { tv = { ...tv, typing: true }; mine.mode = 'pad'; showState() },
  'no TV': () => { tv = { ...tv, typing: false }; mine.home = 'tv'; const was = [ready, lostAt]; ready = false; lostAt = 0; showState(); [ready, lostAt] = was },
  apps: () => { showState(); tab('apps') },
  youtube: () => { tab('find'); $('q').value = 'quiet'; tv.canSearch = true; asked = 'quiet'; found({ q: 'quiet', list: Array.from({ length: 8 }, (_, i) => ({ id: `video00000${i}`, title: `One hour of soft piano music for a very quiet evening at home ${i}`, by: 'Evening Music Channel', length: 3610 })) }) },
  more: () => tab('more'),
  'more, below': () => $('night-most').scrollIntoView({ block: 'center' }),
  'for you': () => {
    const v = (i, time) => ({ id: `video00000${i}`, title: `One hour of soft piano music for a very quiet evening at home ${i}`, by: 'Evening Music Channel', time, duration: 36000 })
    really = send; send = () => {}   // the lists of the pretend TV are empty, and must not come back over these
    tv = { ...tv, youtube: true, most: 15 }; shelf = { apps: apps.slice(-3).map(a => a.id), videos: [v(1)], watched: [v(2, 30000), v(3, 40)], recent: apps.slice(-3).map(a => a.id) }; tab('saved'); showShelf(); if (document.querySelectorAll('#saved .hit').length < 6) throw new Error('the lists are not there')
  },
  'for you, below': () => { $('shelf').scrollTop = 1e5 },
  'favourite apps': () => { open('pick-pop'); showShelf() },
  closed: () => { clearTimeout($('pick-pop').ending); $('pick-pop').hidden = true; veil(); send = really; tv = { ...tv, most: null } }
}

/** Runs in the page. Says what does not fit. */
function measure() {
  const wrong = new Set(), name = s => s.trim().slice(0, 24), box = e => e.getBoundingClientRect()
  const seen = e => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || x.inert) return false } return true }
  const scroll = e => e.closest('.scroll')
  // The part of a scrolling page that is out of view now is not wrong.
  const away = (e, r) => { const s = scroll(e) && box(scroll(e)); return s && (r.top < s.top || r.bottom > s.bottom - 30) }
  const words = [], walk = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement
    if (!walk.currentNode.textContent.trim() || e.closest('#wait, #letters, #note, .jump, script, style') || !seen(e)) continue
    const range = document.createRange(); range.selectNodeContents(walk.currentNode)
    let r = box(range); const short = e.closest('.one, .two')   // these end in "…" on purpose
    if (short) { const q = box(short), left = Math.max(r.left, q.left), top = Math.max(r.top, q.top); r = new DOMRect(left, top, Math.max(0, Math.min(r.right, q.right) - left), Math.max(0, Math.min(r.bottom, q.bottom) - top)) }
    if (r.width >= 1) words.push({ e, r, short, name: `"${name(walk.currentNode.textContent)}"` })
  }
  const buttons = [...document.querySelectorAll('button')].filter(e => e.offsetWidth && !e.matches('.way') && seen(e)).map(e => ({ e, r: box(e), name: `[${name(e.getAttribute('aria-label') || e.textContent)}]` }))
  for (const { e, r, short, name } of words) {
    const b = e.closest('button') && box(e.closest('button'))
    if (b && !short && (r.left < b.left + 3 || r.right > b.right - 3 || r.top < b.top || r.bottom > b.bottom)) wrong.add(`outside its button: ${name}`)
    if (r.right > innerWidth + 1 || r.left < -1) wrong.add(`off the screen: ${name}`)
  }
  for (const { e, r, name } of buttons) {
    const around = e.parentElement.closest('.stage, .block, .pop, .bar, .keys, .modes'); if (!around) continue
    const b = box(around)
    if (r.left < b.left - 1 || r.right > b.right + 1 || !scroll(e) && (r.top < b.top - 1 || r.bottom > b.bottom + 1)) wrong.add(`cut off by its box: ${name}`)
  }
  const all = [...words, ...buttons].filter(x => !away(x.e, x.r)), low = e => !!e.closest('.bar'), over = e => e.closest('.pop, .login')?.id
  all.forEach((a, i) => all.slice(i + 1).forEach(b => {
    if (a.e.contains(b.e) || b.e.contains(a.e) || over(a.e) !== over(b.e) || a.e.closest('.big, .hit')) return
    if (low(a.e) !== low(b.e) && (scroll(a.e) || scroll(b.e))) return   // pages scroll under the bar
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
    if (x > 1.5 && y > 2.5) wrong.add(`on top of each other: ${a.name} ${b.name}`)
  }))
  const middle = document.querySelector('.stage > :not([hidden])')
  if (middle && seen(middle) && middle.scrollHeight > middle.clientHeight + 1) wrong.add('the middle is too full')
  for (const e of document.querySelectorAll('.scroll, .top, .keys, .modes, .tabs, .field, .picks')) if (seen(e) && e.scrollWidth > e.clientWidth + 2) wrong.add(`too wide: ${e.id || e.className}`)
  return [...wrong]
}

const all = await start(), { page, errors } = await phone(all, ...sizes[0])
await playVideo(all.home, page)
const larger = +(option('text') ?? 1), font = option('font')
await page.evaluate(async ({ larger, font }) => {
  if (font) { const f = new FontFace('Phone', `url(data:font/ttf;base64,${font})`, { weight: '100 900' }); document.fonts.add(await f.load()) }
  const change = rules => { for (const r of rules) { if (r.style?.cssText.includes('font')) r.style.cssText = r.style.cssText.replace(/(font(?:-size)?: [^;]*?)([\d.]+)px/g, (_, a, n) => `${a}${n * larger}px`).replace(/-apple-system, BlinkMacSystemFont/g, font ? 'Phone' : '$&'); if (r.cssRules) change(r.cssRules) } }
  if (larger !== 1 || font) for (const s of document.styleSheets) change(s.cssRules)
  fit(); kosh.setPace(0); ws.onmessage = null   // no movements, and the pretend TV changes nothing from here on
}, { larger, font: font && readFileSync(font).toString('base64') })

const bad = new Map(); let looked = 0
for (const [w, h] of sizes) {
  await page.setViewportSize({ width: w, height: h }); await wait(40)
  for (const [name, show] of Object.entries(pages)) {
    await page.evaluate(show); await wait(12); looked++
    for (const what of await page.evaluate(measure)) { const key = `${name}: ${what}`; bad.set(key, [...bad.get(key) ?? [], `${w}x${h}`]) }
  }
}
const pictures = option('pictures')
if (pictures) {
  mkdirSync(pictures, { recursive: true })
  for (const [w, h] of wide ? [[740, 360], [1000, 800]] : [[280, 600], [320, 450], [344, 760], [360, 660], [412, 771], [440, 956]]) {
    await page.setViewportSize({ width: w, height: h })
    for (const [name, show] of Object.entries(pages)) { await page.evaluate(show); await wait(250); await page.screenshot({ path: join(pictures, `${safari ? 'safari' : 'chrome'}-${w}x${h}-${name.replace(/\W+/g, '-')}.png`) }) }
  }
}
console.log(`${sizes.length} sizes, ${looked} pages, ${bad.size ? `${bad.size} problems:` : 'no problems'}${errors.length ? `, errors: ${errors.join('; ')}` : ''}`)
for (const [what, where] of bad) console.log(`  ${what} · ${where.length}x, ${where.slice(0, 4).join(' ')}`)
await all.browser.close(); process.exit(bad.size || errors.length ? 1 : 0)
