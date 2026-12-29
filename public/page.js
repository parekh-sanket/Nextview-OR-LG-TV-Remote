'use strict'
const $ = id => document.getElementById(id), root = document.documentElement, all = (q, from = document) => [...from.querySelectorAll(q)]
const { colour, glide, icon, path, signs, tile, wave } = kosh

// What this phone remembers
const mine = { speakTo: 'tv', buzz: 2, step: 10, mode: 'pad', speed: 1, turn: 1, look: 'dark', motion: 1, full: false }
try { Object.assign(mine, JSON.parse(localStorage.remote ?? '{}')) } catch { /* private window */ }
const keep = () => { try { localStorage.remote = JSON.stringify(mine) } catch { /* private window */ } }

// Signs: fine lines, in the drawing language of Kosh
const horn = 'M 3.5 9.5 L 7 9.5 L 11.5 5.5 L 11.5 18.5 L 7 14.5 L 3.5 14.5 Z '
const drawn = { ...signs,
  up: 'M 4.5 15.5 L 12 8.2 L 19.5 15.5',
  power: 'M 12 3.5 L 12 11.5 M 7.6 6.3 C 2.2 9.8 3.2 20 12 20 C 20.8 20 21.8 9.8 16.4 6.3',
  back: 'M 8.5 5 L 4 9.5 L 8.5 14 M 4 9.5 L 14.5 9.5 C 21.5 9.5 21.5 19 14.5 19 L 9 19',
  house: 'M 4 10.5 L 12 4 L 20 10.5 L 20 17.5 C 20 19.2 19.2 20 17.5 20 L 6.5 20 C 4.8 20 4 19.2 4 17.5 Z M 9.5 15.8 L 14.5 15.8',
  speaker: horn + 'M 15 9 C 16.8 10.8 16.8 13.2 15 15 M 17.7 6.5 C 21 9.6 21 14.4 17.7 17.5',
  muted: horn + 'M 15.5 9.5 L 20.5 14.5 M 20.5 9.5 L 15.5 14.5',
  play: 'M 7.5 4.5 L 19 12 L 7.5 19.5 Z', pause: 'M 8.5 5 L 8.5 19 M 15.5 5 L 15.5 19',
  rewind: 'M 11 6.5 L 3.5 12 L 11 17.5 Z M 20 6.5 L 12.5 12 L 20 17.5 Z', fast: 'M 13 6.5 L 20.5 12 L 13 17.5 Z M 4 6.5 L 11.5 12 L 4 17.5 Z',
  keyboard: 'R 2.5 6 19 12.5 3 M 6.5 10 L 6.6 10 M 10.2 10 L 10.3 10 M 13.8 10 L 13.9 10 M 17.4 10 L 17.5 10 M 8 14.5 L 16 14.5',
  screenoff: 'R 3 4.5 18 12.5 2.5 M 8.5 20.5 L 15.5 20.5 M 9.5 8.3 L 14.5 13.3 M 14.5 8.3 L 9.5 13.3',
  remote: 'R 7 2.5 10 19 3.5 O 12 8 2 M 10.5 14 L 10.6 14 M 13.4 14 L 13.5 14 M 10.5 17.5 L 10.6 17.5 M 13.4 17.5 L 13.5 17.5',
  grid: 'R 4 4 6.5 6.5 2 R 13.5 4 6.5 6.5 2 R 4 13.5 6.5 6.5 2 R 13.5 13.5 6.5 6.5 2',
  cross: 'M 8.5 7 L 12 3.5 L 15.5 7 M 8.5 17 L 12 20.5 L 15.5 17 M 7 8.5 L 3.5 12 L 7 15.5 M 17 8.5 L 20.5 12 L 17 15.5',
  first: 'M 18.5 5.5 L 9 12 L 18.5 18.5 Z M 5.5 5.5 L 5.5 18.5', last: 'M 5.5 5.5 L 15 12 L 5.5 18.5 Z M 18.5 5.5 L 18.5 18.5',
  mic: 'R 9 3 6 11 3 M 5.5 11.5 C 5.5 20 18.5 20 18.5 11.5 M 12 18 L 12 21',
  tube: 'R 2.8 5.5 18.4 13 4 M 10.2 9 L 15 12 L 10.2 15 Z',
  star: 'M 12 3.8 L 14.5 9.1 L 20.3 9.8 L 16 13.8 L 17.1 19.6 L 12 16.7 L 6.9 19.6 L 8 13.8 L 3.7 9.8 L 9.5 9.1 Z',
  touch: 'R 3.5 4.5 17 15 3.5 O 12 12 2.6', tick: 'M 5.5 12.5 L 10.2 17 L 18.5 7.5' }
const sign = (name, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path(drawn[name])}" fill="none" stroke="currentColor" stroke-width="${1.6 * 24 / size}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
all('[data-sign]').forEach(s => { s.innerHTML = sign(s.dataset.sign) })
$('power').innerHTML = sign('power')

// An iPhone has its own word for zooming with two fingers
addEventListener('gesturestart', e => e.preventDefault(), { passive: false })
addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, { passive: false })
addEventListener('dblclick', e => e.preventDefault())
// Two quick taps zoom an iPhone's page, whatever the styles say. So the page takes the second tap itself, and passes it on.
let lastTap = 0
addEventListener('touchend', e => {
  const quick = e.timeStamp - lastTap < 400; lastTap = quick ? 0 : e.timeStamp
  if (!quick || !e.cancelable || (e.target.closest?.('input') && !e.target.closest('.felt'))) return   // a text field needs its own double tap
  e.preventDefault()
  const t = e.changedTouches[0], b = e.target.closest?.('button, [data-close]')
  if (b && !b.disabled && !b.dataset.press && b.contains(document.elementFromPoint(t.clientX, t.clientY)) && Math.hypot(t.clientX - from.x, t.clientY - from.y) < 12) { buzz(); b.click() }
}, { passive: false })
const from = { x: 0, y: 0 }
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.dataset.press && e.detail) buzz() }, true)
addEventListener('touchstart', e => { const t = e.changedTouches[0]; from.x = t.clientX; from.y = t.clientY }, { passive: true })
/** For what works with the finger going down: the browser gets nothing to zoom, select or scroll with. */
const own = el => { el.dataset.press = 1; el.addEventListener('touchstart', e => { if (e.cancelable && !touchy.native) e.preventDefault() }, { passive: false }) }

// The look
const blue = 0xA9CFFF
function look() {
  root.style.colorScheme = root.dataset.look = mine.look
  document.querySelector('meta[name=theme-color]').content = mine.look === 'light' ? '#f1f1f3' : '#060607'
  const g = $('glow'); g.width = kosh.glowWidth; g.height = kosh.glowHeight
  g.getContext('2d').putImageData(kosh.paintGlow(blue, mine.look !== 'light'), 0, 0)
}
/** Many Android phones make all letters larger, up to twice. A button cannot grow as much. So they may be a fifth larger here, and no more. On the narrowest phones there is no room for that. */
function letters() {
  const most = innerWidth < 320 ? 1 : 1.2, pen = letters.pen ??= document.createElement('canvas').getContext('2d'), el = $('letters')
  pen.font = `100px ${getComputedStyle(el).fontFamily}`
  const larger = el.getBoundingClientRect().width / pen.measureText(el.textContent).width / (root.classList.contains('short') ? +root.style.getPropertyValue('--zoom') || 1 : 1)
  root.style.setProperty('--text', larger > most ? (most / larger).toFixed(3) : 1)
}
const fit = () => {
  const desk = innerWidth > 500 && innerHeight > 500 && !matchMedia('(pointer: coarse)').matches   // the drawing of a phone is for computers, not for tablets and phones that fold open
  root.classList.toggle('desk', desk); root.classList.toggle('short', desk && innerHeight < 880)
  root.style.setProperty('--zoom', Math.min(1, innerHeight / 880))
  letters(); above(desk)
}
// The keyboard of a phone covers the page, and an iPhone also moves the page up and may leave it there: only black is seen then.
// So while something is typed, the page is exactly the part that can be seen. The same way as in Kosh.
const view = window.visualViewport, typingIn = () => !!document.activeElement?.matches('input:not([type=checkbox])')
let full = 0, seen = 0, watching = 0
function above(desk) {
  const app = $('app'), put = (top, height) => {
    if (app.style.top === top && app.style.height === height) return
    Object.assign(app.style, { top, height, bottom: height && 'auto' }); root.classList.toggle('keyed', !!height)
  }
  if (desk || !view || !typingIn()) { put('', ''); full = app.offsetHeight; return }
  if (scrollY) scrollTo(0, 0)
  if (view.height < full - 80 && view.height > full * .3 && view.scale < 1.05) { seen = Math.round(view.height); put(`${Math.round(view.offsetTop)}px`, `${seen}px`) }
  // Until an iPhone says how high its keyboard is: as high as last time.
  else if (touchy.iphone) put('0px', `${seen && seen < full - 80 ? seen : Math.round(full * .53)}px`)
  else put('', '')
}
kosh.setPace(mine.motion); look(); fit(); addEventListener('resize', fit)
view?.addEventListener('resize', fit); view?.addEventListener('scroll', fit)
addEventListener('focusin', () => { clearInterval(watching); if (typingIn()) { fit(); watching = setInterval(fit, 150) } })
addEventListener('focusout', () => {
  setTimeout(() => { if (!typingIn()) { clearInterval(watching); fit() } })   // from one field to the next the keyboard stays
  setTimeout(() => { if (!typingIn()) { scrollTo(0, 0); fit() } }, 350)
})
for (const type of ['pageshow', 'focus']) addEventListener(type, () => { for (const ms of [0, 100, 400, 1200]) setTimeout(fit, ms) })
// To show a field, a phone also moves parts that are not meant to scroll, and never moves them back.
document.addEventListener('scroll', e => { const el = e.target; if (el instanceof HTMLElement && !el.matches('input') && el.scrollTop && getComputedStyle(el).overflowY === 'hidden') el.scrollTop = 0 }, true)
// The keyboard only opens when a text box is tapped. A button next to the box leaves it open if it was.
let typedIn = null
addEventListener('pointerdown', () => { typedIn = typingIn() ? document.activeElement : null }, true)
const stay = el => { if (typedIn === el) el.focus() }

// The line to the computer that talks to the TV
let ws, tv = { link: 'searching', screen: true, app: '', volume: null, muted: false, typing: false, timer: 0 }, apps = [], inputs = []
// The apps of the last time, so that their page is not empty while the TV is off.
try { const kept = JSON.parse(localStorage.lists ?? '{}'); if (Array.isArray(kept.apps) && Array.isArray(kept.inputs)) ({ apps, inputs } = kept) } catch { /* private window */ }
let probe, looks = [], ready = false, ahead = 0, heard = 0, again, tries = 0, held = [], signedOut = false, lostAt = Date.now()
function connect() {
  clearTimeout(again)
  if (signedOut) return
  if (ws) { ws.onclose = ws.onmessage = null; ws.close() }
  ws = null; ready = false; ahead = 0; heard = Date.now()
  // Says how it is after 1 and after 3 seconds, however often it has tried by then.
  looks.forEach(clearTimeout); looks = [1050, 3050].map(ms => lostAt + ms - Date.now()).filter(ms => ms > 0).map(ms => setTimeout(showState, ms))
  // First a small question, which can be dropped at once. An iPhone holds on to a line that nobody answers, and lets no new one through for 10 seconds, also when the TV is there again.
  probe?.abort()
  const me = probe = new AbortController(), late = setTimeout(() => me.abort(), 2500)
  fetch('manifest.webmanifest', { method: 'HEAD', cache: 'no-store', signal: me.signal }).then(() => true, () => false).then(there => {
    clearTimeout(late)
    if (probe !== me || signedOut) return
    if (there) return line()
    showState(); later()
  })
}
const later = () => { clearTimeout(again); again = setTimeout(connect, Math.min(250 * 2 ** tries++, 3000)) }
function line() {
  const me = ws = new WebSocket(`ws://${location.host}/live`)
  heard = Date.now()
  me.onmessage = e => {
    heard = Date.now()
    const m = JSON.parse(e.data)
    if (m.k === 'state') {
      if (!ready) {
        ready = true; tries = 0; me.send('{"k":"shelf"}')
        held.filter(h => Date.now() - h.at < 1500).forEach(h => me.send(h.text)); held = []
      }
      const { k, ...rest } = m; if (mine.home !== m.home) { mine.home = m.home; keep() } took(rest); showState(); renew(m.version)
    } else if (m.k === 'lists') { apps = m.apps; inputs = m.inputs; showLists(); if (apps.length) try { localStorage.lists = JSON.stringify({ apps, inputs }) } catch { /* private window */ } }
    else if (m.k === 'ok') ahead = Math.max(0, ahead - 1)
    else if (m.k === 'found') found(m)
    else if (m.k === 'shelf') { const { k, ...rest } = m; shelf = rest; showShelf() }
    else if (m.k === 'keyed') keyed(m)
    else if (m.k === 'pinned') { $('new-pin').value = ''; $('pin-save').disabled = true; $('new-pin').blur(); note('The PIN is changed') }
    else if (m.k === 'note') note(m.text)
    else if (m.k === 'error') { note(m.text); if (m.for === 'volume') { guess = null; showVolume() } }
  }
  me.onclose = e => {
    if (ready) lostAt = Date.now()
    ready = false; letGo(); showState()
    if (e.code === 4401) return login()
    later()
  }
}
/** This phone shows the page it kept, so that nothing is black while it looks for the TV. If the TV has another one by now, get it: at once when the remote has just been opened, otherwise it is there the next time. */
let renewing = false, used = false
addEventListener('pointerdown', () => { used = true }, { capture: true, passive: true })
async function renew(version) {
  if (!version || renewing || version === root.dataset.version) return
  renewing = true
  try {
    const fresh = await (await fetch(location.href, { cache: 'reload' })).text()
    if (fresh.includes(`data-version="${version}"`)) { if (!used && performance.now() < 15000) location.reload(); return }   // never again and again
  } catch { /* the line is gone: with the next connection */ }
  renewing = false
}
/** What is pressed while the phone is just waking up still counts, for a moment. */
function send(m, wait = true) {
  const text = JSON.stringify(m)
  if (ready && ws.readyState === 1) ws.send(text)
  else if (wait && held.length < 10) held.push({ text, at: Date.now() })
}
/** What repeats or moves goes only a little ahead of the answers. When the Wi-Fi stops for a moment, nothing piles up that would still come after the finger has left. */
const room = () => ready && ahead < 4
const live = () => { if (ready && tv.link === 'on') return true; note(ready ? 'Turn on the TV first' : 'No connection'); return false }
setInterval(() => {
  if (document.hidden || signedOut) return
  if (ready) { if (Date.now() - heard > 7000) { lostAt = Date.now(); connect(); showState() } else ws.send('{"k":"ping"}') }
  else { if (Date.now() - heard > 5000 && ws?.readyState !== 3) connect(); showState() }
}, 2500)
const wakeUp = () => { if (!document.hidden && !signedOut && (!ready || ws.readyState !== 1 || Date.now() - heard > 4000)) { tries = 0; lostAt = Date.now(); connect() } }
document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); else wakeUp() })
addEventListener('pageshow', wakeUp); addEventListener('online', wakeUp)

let noteEnd
function note(text) { $('note').textContent = text; $('note').hidden = false; clearTimeout(noteEnd); noteEnd = setTimeout(() => { $('note').hidden = true }, 2200) }
const hush = () => { clearTimeout(noteEnd); $('note').hidden = true }
const buzz = () => touchy.press()
const clock = t => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text }

// Movements, with the springs of Kosh. They only show what has already happened: nothing waits for them.
const move = (el, frames, ms) => { if (!kosh.still() && el.animate) el.animate(frames, { duration: ms * 1.6 * mine.motion, easing: root.style.getPropertyValue('--snappy') }) }   // the value itself: Safari takes no var() here
/** The white shape goes behind the chosen one, and the others make room. */
const slid = new Map()
function slide(box, jump) {
  const back = box.firstElementChild, on = box.querySelector('button.on'); if (!on?.offsetWidth) return
  const items = all('button', box), was = slid.get(box), places = items.map(i => i.offsetLeft), x = on.offsetLeft, width = on.offsetWidth
  if (was && was.x === x && was.width === width && back.offsetHeight === on.offsetHeight) return
  const at = new DOMMatrix(getComputedStyle(back).transform), moved = items.map(i => new DOMMatrix(getComputedStyle(i).transform).e)   // also in the middle of a movement
  for (const e of [back, ...items]) e.getAnimations().forEach(a => { if (!a.transitionProperty) a.cancel() })
  Object.assign(back.style, { width: `${width}px`, height: `${on.offsetHeight}px`, top: `${on.offsetTop}px`, transform: `translateX(${x}px)` })
  slid.set(box, { x, width, places })
  if (!was || jump) return
  move(back, [{ transform: `translateX(${at.e}px) scaleX(${at.a * was.width / width})` }, { transform: `translateX(${x}px)` }], 200)
  items.forEach((item, i) => { const by = was.places[i] + moved[i] - places[i]; if (by && item !== on) move(item, [{ transform: `translateX(${by}px)` }, { transform: 'none' }], 200) })
}
/** How much room there is for what is in the middle: phones differ, and Chrome takes some for its address bar. */
new ResizeObserver(([e]) => { const h = e.contentRect.height; if (!h) return; e.target.classList.toggle('roomy', h > 430); e.target.classList.toggle('small', h < 310); e.target.classList.toggle('tiny', h < 250) }).observe(document.querySelector('.stage'))
const sliders = new ResizeObserver(list => list.forEach(e => slide(e.target, true)))
/** The logo only covers the time until the page works. Then it leaves at once, and does not wait for the TV. */
let arrived = false
function arrive() {
  if (arrived) return
  arrived = true; $('wait').classList.add('gone'); $('app').classList.add('arrive')
  setTimeout(() => { $('wait').remove(); $('app').classList.remove('arrive') }, 900 * Math.max(1, mine.motion))
}

// What is going on
let waking = 0, wakeEnd
const places = { 'com.webos.app.home': 'Home', 'com.palm.app.settings': 'Settings' }
function showState() {
  const on = ready && tv.link === 'on', gone = Date.now() - lostAt, cover = !ready ? (gone > 3000 ? 'lost' : gone > 1000 ? 'searching' : '') : tv.link === 'on' ? (tv.screen ? '' : 'screen') : tv.link
  if (on) waking = 0
  put('what', on ? apps.find(a => a.id === tv.app)?.title ?? inputs.find(i => i.app === tv.app)?.title ?? places[tv.app] ?? 'TV' : 'TV')
  put('more-what', tv.timer && ready ? `Off at ${clock(tv.timer)}` : on ? 'On' : !ready ? 'Connecting' : tv.link === 'off' ? 'Off' : 'Looking for it')
  const say = {
    lost: mine.home === 'tv' ? ['tv', 'The TV does not answer', 'Is it on? If it is, open TV Remote on the TV once. This phone must be on the home Wi‑Fi.', 'Try again'] : ['wifi', 'No connection', 'Is this phone on the home Wi‑Fi, and the computer awake?', 'Try again'],
    searching: ['tv', 'Looking for the TV', '', ''],
    pairing: ['tv', 'Look at the TV', 'Choose Allow there with the old remote', ''],
    off: ['tv', waking > Date.now() ? 'Turning on' : 'The TV is off', waking > Date.now() ? 'This can take a few seconds' : '', waking > Date.now() ? '' : 'Turn on'],
    screen: ['tv', 'The screen is off', 'The sound keeps playing', 'Turn the screen on'] }[cover]
  $('over').hidden = !say
  if (say && $('over').dataset.now !== say.join()) {
    $('over').dataset.now = say.join(); $('over-icon').innerHTML = tile(say[0], blue, 56)
    put('over-title', say[1]); put('over-text', say[2]); put('over-do', say[3]); $('over-do').hidden = !say[3]
  }
  $('over').dataset.kind = cover; $('over').classList.toggle('busy', cover === 'searching' || cover === 'pairing' || (cover === 'off' && waking > Date.now()))
  $('pad').hidden = !!say || mine.mode !== 'pad'; $('arrows').hidden = !!say || mine.mode !== 'arrows'
  if (say) letGo()
  $('keys').classList.toggle('dim', !!say && cover !== 'screen')
  all('[data-mode]').forEach(b => { b.classList.toggle('on', b.dataset.mode === mine.mode); b.setAttribute('aria-pressed', b.dataset.mode === mine.mode) }); slide($('modes'))
  for (const id of ['keys', 'modes']) $(id).inert = id === 'modes' ? !!say : !!say && cover !== 'screen'
  $('remote').classList.toggle('watching', mine.mode === 'video')
  $('modes').classList.toggle('dim', !!say)
  showVideo(!say && mine.mode === 'video')
  $('mute').setAttribute('aria-pressed', tv.muted); $('mute').firstChild.innerHTML = sign(tv.muted ? 'muted' : 'speaker')
  const wants = on && tv.typing   // the TV has a text field open
  $('type-dot').hidden = $('go-type').hidden = !wants; $('type').classList.toggle('wanted', !!wants)
  put('type-note', on && tv.typing ? 'The TV is ready. What you type shows up there.' : 'Choose a search or text field on the TV first. Then what you type here shows up there.')
  put('timer-word', tv.timer ? `The TV goes off at ${clock(tv.timer)}` : mine.home === 'tv' ? 'The TV does this by itself' : 'Works while the computer is awake')
  const days = Math.floor(((tv.until ?? 0) - Date.now()) / 86400000); $('lease').hidden = mine.home !== 'tv' || !tv.until
  put('lease', days < 14 ? `This remote leaves the TV in ${Math.max(days, 0)} days. Open Developer Mode on the TV and choose Extend Session Time.` : `Runs on the TV itself, and renews itself every day. Good for ${days} days.`)
  put('pin-word', tv.firstPin ? 'This is still the PIN everybody starts with. Please choose your own.' : 'Other phones then have to type the new one once.')
  picks('timers', [['Off', 0], ['30 min', 30], ['1 hr', 60], ['2 hr', 120]], tv.timer ? timerPick : 0, v => { timerPick = v; send({ k: 'timer', min: v }) })
  all('#inputs button').forEach(b => b.classList.toggle('lit', on && b.dataset.app === tv.app))
  const both = (id, name, words, now) => picks(id, words, now, v => { tv[name] = v; send({ k: 'set', name, on: v }); showState() })
  both('skip-ads', 'skipAds', [['By itself', true], ['I press it', false]], tv.skipAds !== false); both('mute-ads', 'muteAds', [['On', false], ['Off', true]], !!tv.muteAds); both('sponsor', 'sponsor', [['Watch them', false], ['Skip them', true]], !!tv.sponsor)
  const night = more => { tv.night = { most: 0, from: 22, ...tv.night, ...more }; send({ k: 'night', ...tv.night, zone: -new Date().getTimezoneOffset() }); showState() }
  picks('night-most', [['Off', 0], ['10', 10], ['15', 15], ['20', 20], ['30', 30]], tv.night?.most ?? 0, most => night({ most }))
  picks('night-from', [['9 PM', 21], ['10 PM', 22], ['11 PM', 23]], tv.night?.from ?? 22, from => night({ from }))
  picks('speak-to', [['On the TV', 'tv'], ['On the phone', 'phone']], mine.speakTo, v => { mine.speakTo = v; keep(); showState() })
  const can = `${ready}${tv.canSearch}`; if (can !== couldSearch) { couldSearch = can; showFind() }
  showVolume(); showShelf()
}
let couldSearch, timerPick = -1
$('over-do').onclick = () => {
  const kind = $('over').dataset.kind
  if (kind === 'lost') { tries = 0; connect() }
  if (kind === 'screen') send({ k: 'screen', on: true })
  if (kind === 'off') {
    waking = Date.now() + 20000; send({ k: 'power', on: true }); showState()
    clearTimeout(wakeEnd); wakeEnd = setTimeout(() => { if (waking) { waking = 0; showState(); if (tv.link === 'off') note('The TV did not wake up. Use its own remote.') } }, 20000)
  }
}

// Volume: the number answers at once, and then follows the TV.
let guess = null, guessEnd, shown = { level: 0 }, stopPour
const pour = $('pour')
pour.innerHTML = `<svg viewBox="0 0 100 132" preserveAspectRatio="none"><linearGradient id="liquid" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="132"><stop style="stop-color:${colour(blue)};stop-opacity:.6"/><stop offset="1" style="stop-color:${colour(blue)};stop-opacity:.25"/></linearGradient><path style="fill:${colour(blue)};opacity:.22"/><path fill="url(#liquid)"/></svg>`
function showVolume() {
  const v = ready && tv.link !== 'off' ? guess ?? tv.volume : null
  put('level', v === null ? '–' : String(v))
  $('level').classList.toggle('m', tv.muted)
  const to = (v ?? 0) / 100
  if (to === shown.to) return
  shown.to = to; stopPour?.()
  stopPour = glide(shown.level, to, 260, l => {
    shown.level = l
    const [a, b] = all('path', pour)
    a.setAttribute('d', wave(132, l, 1.35, 5)); b.setAttribute('d', wave(132, l, 1, 4))
  })
}
function volume(up, again) {
  send({ k: 'volume', up, ...again && { r: 1 } }, !again)
  const v = guess ?? tv.volume
  if (v !== null) { guess = Math.max(0, Math.min(100, v + (up ? 1 : -1))); showVolume() }
  clearTimeout(guessEnd); guessEnd = setTimeout(() => { guess = null; showVolume() }, 700)
}

// Keys answer when the finger goes down. Some repeat while it stays.
const holding = new Map()
function letGo() { for (const stop of holding.values()) stop(); holding.clear() }
function key(el, act, repeat, gap = 380) {
  own(el)
  el.addEventListener('pointerdown', e => {
    if (e.button || holding.has(e.pointerId)) return
    buzz(); act()
    let t; el.classList.add('pushed', 'held'); holding.set(e.pointerId, () => { clearTimeout(t); el.classList.remove('pushed', 'held') })
    if (repeat) { const more = () => { if (room()) { ahead++; act(true); touchy.tick() } t = setTimeout(more, repeat) }; t = setTimeout(more, gap) }
  })
  el.addEventListener('contextmenu', e => e.preventDefault())
  el.addEventListener('click', e => { if (e.detail === 0) act() })   // from a keyboard or a screen reader
}
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { holding.get(e.pointerId)?.(); holding.delete(e.pointerId) }, true)
addEventListener('blur', letGo)
all('[data-key]').forEach(b => key(b, again => send({ k: 'button', n: b.dataset.key, ...again && { r: 1 } }, !again), 'hold' in b.dataset ? 120 : 0))
all('[data-volume]').forEach(b => key(b, again => volume(b.dataset.volume === 'up', again), 130))
key($('mute'), () => { const on = !tv.muted; send({ k: 'mute', on }); tv.muted = on; showState() })
all('[data-mode]').forEach(b => key(b, () => { mine.mode = b.dataset.mode; keep(); letGoVideo(); showState() }))

// The touchpad: one finger moves, a tap chooses, two fingers or the strip scroll.
const fingers = new Map(), speeds = [1.3, 2.1, 3.1]
let moves = 0, dx = 0, dy = 0, roll = 0, frame = 0, two = false, fling = 0
function flush() {
  frame = 0
  if (!room()) {   // wait for the TV, and forget it if that takes long
    if (!ready || Date.now() - heard > 500) { dx = dy = roll = fling = 0; return }
    return void soon()
  }
  if (fling) { roll += fling; fling *= .93; if (Math.abs(fling) < .4) fling = 0 }
  const x = Math.trunc(dx), y = Math.trunc(dy), r = Math.trunc(roll)
  dx -= x; dy -= y; roll -= r
  const mark = (x || y || r) && ++moves % 6 === 0 ? { r: 1 } : null
  if (mark) ahead++
  if (x || y) send({ k: 'move', x, y, ...!r && mark }, false)
  if (r) send({ k: 'scroll', y: r, ...mark }, false)
  if (fling) soon()
}
const soon = () => { frame ||= requestAnimationFrame(flush) }
let felt = 0
// A small tick for every bit of scrolling, like the wheel of a mouse
const scrolled = d => { roll += d * mine.turn * .55; soon(); felt += Math.abs(d); if (felt > 26) { felt = 0; tickPad() } }
const pad = $('pad'), strip = $('strip'), spot = $('spot')
own(pad)
const tickPad = touchy.slide(pad, true)
pad.addEventListener('pointerdown', e => {
  if (e.button) return
  pad.setPointerCapture(e.pointerId); fling = 0
  const box = pad.getBoundingClientRect(), edge = strip.getBoundingClientRect(), side = e.clientX >= edge.left
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, t: e.timeStamp, far: false, side, v: 0, left: box.left, top: box.top, zoom: box.width / pad.offsetWidth })
  if (side) strip.classList.add('held')
  two = fingers.size > 1
  if (!side && !two) { place(e); spot.classList.add('on') } else spot.classList.remove('on')
})
function place(e) { const f = fingers.get(e.pointerId); spot.style.transform = `translate(${(e.clientX - f.left) / f.zoom}px, ${(e.clientY - f.top) / f.zoom}px)` }
pad.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId)
  if (!f) return
  const mx = e.clientX - f.x, my = e.clientY - f.y, ms = Math.max(e.timeStamp - f.t, 1)
  // A finger is never quite still: a tap must not nudge the pointer away from what it is on.
  if (!f.far) { if (Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 6) return; f.far = true; $('hint').classList.add('gone') }
  f.x = e.clientX; f.y = e.clientY; f.t = e.timeStamp
  if (f.side || two) { const d = my / (two && !f.side ? fingers.size : 1); f.v = f.v * .6 + d / ms * 16 * .4; scrolled(d); return }
  const gain = speeds[mine.speed] * (1 + Math.min(Math.hypot(mx, my) / ms * .7, 1.8))
  dx += mx * gain; dy += my * gain; soon(); place(e)
})
function lift(e, cancelled) {
  const f = fingers.get(e.pointerId)
  if (!f) return
  fingers.delete(e.pointerId); spot.classList.remove('on')
  if (f.side) {
    strip.classList.remove('held')
    // The arrows of the strip are buttons too: a tap scrolls one step.
    if (!cancelled && !f.far) { buzz(); const box = strip.getBoundingClientRect(); fling = (e.clientY < box.top + box.height / 2 ? 7 : -7) * mine.turn; soon() }
  }
  if (!cancelled && !f.far && !f.side && !two && e.timeStamp - f.at < 350) { buzz(); send({ k: 'click' }) }
  if (!cancelled && (f.side || two) && f.far && e.timeStamp - f.t < 60 && Math.abs(f.v) > 3) { fling = f.v * mine.turn * .55; soon() }
  if (!fingers.size) two = false
}
pad.addEventListener('pointerup', e => lift(e)); pad.addEventListener('pointercancel', e => lift(e, true))
pad.addEventListener('contextmenu', e => e.preventDefault())
pad.addEventListener('wheel', e => { e.preventDefault(); scrolled(-e.deltaY * .4) }, { passive: false })

// Video: in YouTube to the second, with a bar to drag. Elsewhere with the arrow keys, about 10 seconds each.
let video = null, videoAt = 0, dragging = null, jumped = 0, jumpEnd, playGuess = null, playEnd, shownPlay
const stamp = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}` }
const place0 = () => video ? Math.min(video.time + (video.playing ? (performance.now() - videoAt) / 1000 * (tv.speed ?? 1) : 0), video.duration) : 0
const playing = () => playGuess ?? (video ? video.playing : tv.playing) ?? true
function showVideo(on) {
  if ($('video').hidden === on) $('video').hidden = !on
  if (!on) return void letGoVideo()
  $('video-ok').hidden = !!video; $('skip-ad').hidden = !(video?.ad && video.skip)
  const ad = !!video?.ad
  $('time').hidden = !video || ad; $('tube').hidden = !video || ad; $('steps').style.visibility = $('back').style.visibility = $('ahead').style.visibility = ad ? 'hidden' : ''
  put('video-name', ad ? 'An ad is playing' : video?.title || '')
  put('video-note', ad ? (video.skip ? '' : tv.skipAds ? 'Skipped as soon as YouTube allows it' : '') : video ? video.by || 'Slide anywhere to jump' : 'Some apps want OK after a jump')
  put('speed-now', `${tv.speed ?? 1}×`)
  const name = playing() ? 'pause' : 'play'
  if (shownPlay !== name) { shownPlay = name; $('play').innerHTML = sign(name, 34); if (arrived) move($('play').firstElementChild, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200) }
  put2($('back').querySelector('.num'), `${mine.step}`); put2($('ahead').querySelector('.num'), `${mine.step}`)
  picks('steps', [10, 20, 30, 40].map(n => [`${n} sec`, n]), mine.step, v => { mine.step = v; keep(); showVideo(true) })
  tick()
}
const put2 = (el, text) => { if (el.textContent !== text) el.textContent = text }
function tick() {
  if (!video || $('video').hidden) return
  const t = dragging ?? place0(), part = video.duration ? t / video.duration : 0
  $('done').style.transform = `scaleX(${part})`; $('knob').style.left = `${part * 100}%`
  put('at', stamp(t)); put('length', stamp(video.duration)); $('track').setAttribute('aria-valuetext', stamp(t))
}
setInterval(tick, 250)
function took(m) {   // news from the TV
  tv = m; video = m.video ?? null; videoAt = performance.now()
  if (playGuess !== null && (video ? video.playing : tv.playing) === playGuess) playGuess = null
}
const showJump = by => { put('jump', by ? `${by > 0 ? '+' : '−'}${Math.abs(by)} sec` : ''); $('jump').parentNode.classList.toggle('jumping', !!by) }
function sayJump(by) { showJump(by); clearTimeout(jumpEnd); jumpEnd = setTimeout(() => { jumped = 0; showJump(0) }, 1100) }
function skip(by, again) {
  if (video?.ad) return
  send({ k: 'skip', by, ...again && { r: 1 } }, !again); jumped = Math.sign(jumped) === Math.sign(by) ? jumped + by : by; sayJump(jumped)
  if (video) { video = { ...video, time: Math.max(0, Math.min(video.duration, place0() + by)) }; videoAt = performance.now(); tick() }
}
key($('back'), again => skip(-mine.step, again), 600, 600); key($('ahead'), again => skip(mine.step, again), 600, 600)
key($('play'), () => { const on = !playing(); send({ k: 'play', on }); if (video) { video = { ...video, time: place0() }; videoAt = performance.now() } playGuess = on; clearTimeout(playEnd); playEnd = setTimeout(() => { playGuess = null; showState() }, 2500); showState() })
$('skip-ad').onclick = () => send({ k: 'skipad' })
const speeds2 = [1, 1.25, 1.5, 2, 0.75]
$('speed-now').onclick = () => { const to = speeds2[(speeds2.indexOf(tv.speed) + 1) % speeds2.length]; tv.speed = to; put('speed-now', `${to}×`); send({ k: 'speed', to }) }
$('previous').onclick = () => send({ k: 'previous' }); $('next').onclick = () => send({ k: 'next' })
// The bar
const track = $('track'); own(track)
const tickTrack = touchy.slide(track, true)
let tickAt = 0
const spotOn = e => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * video.duration }
let trackId = null, swipe = null
function letGoVideo() { trackId = null; dragging = null; swipe = null; track.classList.remove('held') }
track.addEventListener('pointerdown', e => { if (!video || video.ad || trackId !== null) return; trackId = e.pointerId; track.setPointerCapture(trackId); track.classList.add('held'); dragging = spotOn(e); tick() })
track.addEventListener('pointermove', e => { if (e.pointerId === trackId && video) { dragging = spotOn(e); if (Math.abs(e.clientX - tickAt) > 14) { tickAt = e.clientX; tickTrack() } tick() } })
track.addEventListener('pointerup', e => {
  if (e.pointerId !== trackId || !video) return void letGoVideo()
  const to = spotOn(e); buzz(); send({ k: 'seek', to }); video = { ...video, time: to }; videoAt = performance.now(); letGoVideo(); tick()
})
track.addEventListener('pointercancel', () => { letGoVideo(); tick() })
track.addEventListener('keydown', e => { const by = { ArrowLeft: -10, ArrowRight: 10 }[e.key]; if (by) skip(by) })
// Sliding anywhere: every 5 seconds is a short way. Two taps on a side skip, as in the YouTube app.
const area = $('swipe'); own(area)
const tickArea = touchy.slide(area, false)
let tapped = null
area.addEventListener('pointerdown', e => { if (swipe || video?.ad) return; area.setPointerCapture(e.pointerId); swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, by: 0, far: false } })
area.addEventListener('pointermove', e => {
  if (swipe?.id !== e.pointerId) return
  const dx = e.clientX - swipe.x
  if (!swipe.far && Math.abs(dx) < 14) return
  swipe.far = true
  const old = swipe.by, unit = video ? 5 : 10, by = Math.trunc(dx / (video ? 12 : 26)) * unit
  swipe.by = video ? Math.max(-place0(), Math.min(video.duration - place0(), by)) : Math.max(-120, Math.min(120, by)); swipe.by = Math.round(swipe.by)
  if (swipe.by !== old) tickArea()
  clearTimeout(jumpEnd); jumped = 0; showJump(swipe.by)
  if (video) { dragging = place0() + swipe.by; tick() }
})
area.addEventListener('pointerup', e => {
  if (swipe?.id !== e.pointerId) return
  const s = swipe; swipe = null; dragging = null
  if (s.far) { if (s.by) { buzz(); skip(s.by) } else showJump(0); return }
  const r = area.getBoundingClientRect(), side = e.clientX < r.left + r.width / 2 ? -1 : 1
  if (tapped?.side === side && e.timeStamp - tapped.at < 450) { buzz(); skip(side * mine.step) }
  tapped = { side, at: e.timeStamp }
})
area.addEventListener('pointercancel', () => { swipe = null; dragging = null; showJump(0); tick() })

// YouTube: search on the phone, watch on the TV
let hits = null, why = '', asked = '', askEnd
const olds = () => (mine.olds ??= [])
function row(v) {
  const el = document.createElement('div'); el.className = 'hit'
  const b = document.createElement('button'); b.type = 'button'; b.className = 'press'
  const t = document.createElement('span'); t.className = 'thumb'
  const i = new Image(); i.alt = ''; i.loading = 'lazy'; i.draggable = false; i.src = `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`; i.onerror = () => i.remove(); t.append(i)
  if (v.live || v.length) { const l = document.createElement('i'); l.className = `caption num${v.live ? ' live' : ''}`; l.textContent = v.live ? 'Live' : stamp(v.length); t.append(l) }
  const w = document.createElement('span'); w.className = 'col grow'
  const n = document.createElement('span'); n.className = 'small b two'; n.textContent = v.title
  const by = document.createElement('span'); by.className = 'caption m one'; by.textContent = v.by; w.append(n, by); b.append(t, w)
  b.onclick = () => { if (!live()) return; send({ k: 'watch', id: v.id }); mine.mode = 'video'; keep(); tab('remote'); showState(); note('Playing on the TV') }
  const add = document.createElement('button'); add.type = 'button'; add.className = 'press inner circle add'; add.setAttribute('aria-label', `Add to the queue: ${v.title}`); add.innerHTML = sign('plus', 18)
  add.onclick = () => live() && send({ k: 'queue', id: v.id })
  el.append(b, add); return el
}
/** YouTube searches on the TV itself, and the arrows are ready to choose. */
function onTv(q) {
  if (!live()) return
  send({ k: 'tvsearch', q }); remember(q); mine.mode = 'arrows'; keep(); tab('remote'); showState(); note('Results are on the TV')
}
const remember = q => { if (!/^https?:/.test(q)) { mine.olds = [q, ...olds().filter(x => x !== q)].slice(0, 8); keep() } }
// Speaking: a page without https may not use the microphone, but the keyboard's own microphone may.
let speaking = false, spoken = false, before = 0, quiet
function endSpeak() { speaking = spoken = false; clearTimeout(quiet); $('speak-card').hidden = true }
function speak() {
  tab('find'); $('q').value = ''; hits = null; why = ''; asked = ''; speaking = true; before = 0; showFind()
}
/** Spoken words come several letters at a time; typed ones come one by one and wait for Search. */
function hear() {
  const n = $('q').value.length; if (n - before > 1) spoken = true; before = n; clearTimeout(quiet); if (!n) spoken = false
  if (spoken && $('q').value.trim()) quiet = setTimeout(() => { if (speaking) said() }, 1800)
}
function said() { const q = $('q').value.trim(), there = mine.speakTo === 'tv' && ready && tv.link === 'on' && !/^https?:/.test(q); endSpeak(); if (!q) return; if (there) { $('q').blur(); onTv(q) } else ask() }
$('q-speak').onclick = speak
$('speak-sign').innerHTML = sign('mic', 34)
function showWords() { $('speak-card').hidden = !speaking || !!$('q').value; const q = $('q').value.trim(); $('q-clear').hidden = !$('q').value; $('on-tv').hidden = !q || /^https?:/.test(q); put('on-tv-text', `Search on the TV: ${q}`) }
$('on-tv').onclick = () => onTv($('q').value.trim())
function showFind() {
  showWords(); $('key-card').hidden = !!tv.canSearch && why !== 'key' || !ready || speaking
  const say = text => { const p = document.createElement('p'); p.className = 'small m'; p.textContent = text; return p }
  if (asked) return void $('list').replaceChildren(say('Searching'))
  if (why && why !== 'nokey') return void $('list').replaceChildren(say({ full: 'The free searches for today are used up. Results now open on the TV.', key: 'Google does not accept the key any more. Paste a new one.', net: 'YouTube did not answer. Try again.' }[why]))
  if (speaking) return void $('list').replaceChildren()
  if (hits) return void $('list').replaceChildren(...hits.length ? hits.map(row) : why ? [] : [say('Nothing found')])
  $('list').replaceChildren(...olds().map(q => { const b = document.createElement('button'), n = document.createElement('span'); b.type = 'button'; b.className = 'press row old'; b.innerHTML = `<span class="sign m">${sign('search', 18)}</span>`; n.className = 'one grow'; n.textContent = q; b.append(n); b.onclick = () => { $('q').value = q; ask() }; return b }))
}
function ask() {
  const q = $('q').value.trim()
  if (!q) return
  $('q').blur(); asked = q; why = ''; hits = null; showFind(); send({ k: 'search', q })
  clearTimeout(askEnd); askEnd = setTimeout(() => { if (asked === q) { asked = ''; why = 'net'; showFind(); if (looking()) onTv(q) } }, 12000)
}
/** Only while somebody looks at this page: never take over the TV later on. */
const looking = () => !$('find').hidden && !document.hidden && ready && tv.link === 'on'
function found(m) {
  if (m.q !== asked) return          // an older question
  asked = ''; clearTimeout(askEnd); hits = m.why ? null : m.list; why = m.why ?? ''; showFind(); $('results').scrollTop = 0
  if (hits?.length) remember(m.q)
  // No results on the phone for any reason: the TV searches by itself
  if (why && looking()) onTv(m.q)
}
function keyed(m) {
  $('key-save').disabled = false; put('key-save', 'Save')
  if (!m.ok) return put('key-note', m.why === 'net' ? 'Google did not answer. Try again.' : 'Google does not accept this key. Is YouTube Data API v3 switched on for it?')
  $('key').value = ''; put('key-note', ''); why = ''; tv.canSearch = true; note('Search is ready'); showFind(); if ($('q').value) ask()
}
$('look-form').onsubmit = e => { e.preventDefault(); speaking ? said() : ask() }
$('q').addEventListener('input', () => { if (speaking) hear(); if (!$('q').value) { hits = null; why = ''; asked = '' } showWords(); if (!$('q').value) showFind() })
$('q-clear').onclick = () => { $('q').value = ''; before = 0; spoken = false; clearTimeout(quiet); hits = null; why = ''; asked = ''; showFind(); stay($('q')) }
$('key-save').onclick = () => { if (!$('key').value.trim()) return; put('key-note', ''); $('key-save').disabled = true; put('key-save', 'Checking'); send({ k: 'key', key: $('key').value }); setTimeout(() => { $('key-save').disabled = false; put('key-save', 'Save') }, 9000) }

// Apps
function face(a) {
  const el = document.createElement('span'); el.className = 'app inner tile'
  if (a.back) el.style.background = a.back
  const words = () => { el.textContent = a.title; el.classList.add('caption', 'center') }
  if (a.icon) { const i = new Image(); i.alt = ''; i.draggable = false; i.onerror = () => { words(); if (!ready) drawnApps = '' }; i.src = `/icon/${encodeURIComponent(a.id)}`; el.append(i) } else words()
  return el
}
function openApp(a) { if (!live()) return; send({ k: 'app', id: a.id }); note(`Opening ${a.title}`) }
let drawnApps
function showLists() {
  const now = JSON.stringify([apps, inputs])
  if (now === drawnApps) return
  drawnApps = now
  shelfWas = ''
  $('all').replaceChildren(...apps.map(a => {
    const b = document.createElement('button'), pic = face(a), name = document.createElement('span')
    b.type = 'button'; b.className = 'press big'; name.className = 'caption one'; name.textContent = a.title; b.append(pic, name)
    b.onclick = () => openApp(a)
    return b
  }))
  put('edit-note', apps.length ? 'Tap one to open it on the TV' : 'They show up when the TV is on')
  $('inputs').replaceChildren(...inputs.map(i => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'press glass card row'; b.dataset.app = i.app
    const text = document.createElement('span'); text.className = 'col grow'
    const name = document.createElement('span'); name.className = 'b one'; name.textContent = i.title
    const sub = document.createElement('span'); sub.className = 'small m one'; sub.textContent = i.used ? 'Connected' : 'Empty'
    text.append(name, sub); b.innerHTML = tile('tv', i.used ? blue : 0xD8DAE0, 36); b.append(text)
    b.onclick = () => { if (!live()) return; send({ k: 'input', id: i.id }); note(`Showing ${i.title}`) }
    return b
  }))
  if (!inputs.length) { const p = document.createElement('p'); p.className = 'small m'; p.style.padding = '4px 12px'; p.textContent = 'These show up when the TV is on'; $('inputs').append(p) }
  showState()
}

// More
function picks(id, list, now, choose) {
  const box = $(id)
  if (!box.children.length) list.forEach(([name]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'press inner pill small'; b.textContent = name; box.append(b) })
  list.forEach(([, v], i) => { const b = box.children[i]; b.classList.toggle('on', v === now); b.setAttribute('aria-pressed', v === now); b.onclick = () => choose(v) })
}
// An Android phone can hide the address bar, but only right after a finger was on the page.
const canFill = !touchy.iphone && !!document.fullscreenEnabled && matchMedia('(pointer: coarse)').matches
addEventListener('click', () => setTimeout(fill)); addEventListener('pointerup', () => fill())
function fill() { if (canFill && mine.full && !document.fullscreenElement) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) }
function showMine() {
  const set = (name, after) => v => { mine[name] = v; keep(); showMine(); after?.() }
  touchy.level = mine.buzz
  picks('buzz', touchy.iphone ? [['Off', 0], ['On', 2]] : [['Off', 0], ['Light', 1], ['Strong', 2]], mine.buzz, v => { mine.buzz = v; keep(); showMine() })
  put('buzz-note', touchy.iphone ? 'Also needs System Haptics, in the iPhone settings under Sounds & Haptics' : '')
  picks('speed', [['Slow', 0], ['Normal', 1], ['Fast', 2]], mine.speed, set('speed'))
  picks('turn', [['Like a phone', 1], ['Other way', -1]], mine.turn, set('turn'))
  picks('look', [['Dark', 'dark'], ['Light', 'light']], mine.look, set('look', look))
  $('whole').hidden = $('whole-line').hidden = !canFill
  picks('full', [['Off', false], ['On', true]], mine.full, v => { mine.full = v; keep(); showMine(); if (!v && document.fullscreenElement) document.exitFullscreen().catch(() => {}) })
  kosh.setPace(mine.motion); root.toggleAttribute('data-still', !mine.motion)
  picks('motion', [['Off', 0], ['Fast', .6], ['Normal', 1], ['Slow', 1.5]], mine.motion, set('motion'))
  put('motion-note', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'This phone has Reduce Motion on in its own settings, so nothing moves here' : 'The remote answers at once at every speed')
}
function tab(name) {
  if (typingIn()) document.activeElement.blur()
  hush(); endSpeak()
  const pages = all('.tab'), was = pages.findIndex(t => !t.hidden), now = pages.findIndex(t => t.id === name)
  root.style.setProperty('--from', `${Math.sign(now - was) * 34}px`)
  pages.forEach(t => { t.hidden = t.id !== name })
  all('[data-tab]').forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current') }); slide($('tabs'))
  if (name === 'saved') { send({ k: 'shelf' }, false); showShelf() }
  if (name === 'find') showFind(); else if (name !== 'remote') send({ k: 'refresh' }, false)
}
all('[data-tab]').forEach(b => { b.setAttribute('aria-label', b.lastElementChild.textContent); b.onclick = () => { root.classList.add('moved'); tab(b.dataset.tab) } })

// Pop-ups
/** What is behind a pop-up or the PIN cannot be reached, by a keyboard or a screen reader either. */
const veil = () => { const shutOut = !$('login').hidden || all('.pop').some(p => !p.hidden && !p.classList.contains('closing')); all('.tab, .bar').forEach(e => { e.inert = shutOut }) }
function open(id) { hush(); const p = $(id); clearTimeout(p.ending); p.classList.remove('closing'); p.hidden = false; veil() }
function shut(id) { const p = $(id); if (p.hidden) return; p.classList.add('closing'); veil(); document.activeElement?.blur?.(); clearTimeout(p.ending); p.ending = setTimeout(() => { p.hidden = true; p.classList.remove('closing') }, 260 * mine.motion) }
all('[data-close]').forEach(b => { b.onclick = () => shut(b.closest('.pop').id) })
addEventListener('keydown', e => { if (e.key === 'Escape') all('.pop').forEach(p => shut(p.id)) })
$('power').onclick = () => { if (ready && tv.link === 'on') open('off-pop'); else if (ready && tv.link === 'off' && !waking) $('over-do').click() }
$('turn-off').onclick = () => { send({ k: 'power', on: false }); shut('off-pop'); note('Turning off') }
$('tv-settings').onclick = () => { if (!live()) return; send({ k: 'button', n: 'MENU' }); note('Look at the TV') }
$('screen-off').onclick = () => { send({ k: 'screen', on: false }); shut('off-pop') }

// For you: favourites, videos to go on with, and the apps used last
let shelf = { apps: [], videos: [], watched: [], recent: [] }, shelfWas
const make = (kind, name, text) => { const el = document.createElement(kind); el.className = name; if (kind === 'button') el.type = 'button'; if (text !== undefined) el.textContent = text; return el }
const small = (name, label, act, lit) => { const b = make('button', `press inner circle add${lit === undefined ? '' : ` star${lit ? ' kept' : ''}`}`); b.innerHTML = sign(name, 18); b.setAttribute('aria-label', label); if (lit !== undefined) b.setAttribute('aria-pressed', lit); b.onclick = act; return b }
const starred = id => shelf.videos.some(v => v.id === id)
function fav(what, on) { if (!ready) return void note('No connection'); send({ k: 'fav', ...what, on }) }
/** A video: the picture, its name, and one small button. */
function film(v, act, button) {
  const el = make('div', 'hit'), t = make('span', 'thumb'), w = make('span', 'col grow'), i = new Image()
  Object.assign(i, { alt: '', loading: 'lazy', draggable: false, src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, onerror: () => i.remove() }); t.append(i)
  if (v.time) { const far = make('span', 'far'); far.style.setProperty('--far', `${v.time / v.duration * 100}%`); t.append(far) }
  w.append(make('span', 'small b two', v.title || 'A video'), make('span', 'caption m one', v.note ?? v.by))
  const b = make(act ? 'button' : 'div', 'press'); b.append(t, w); if (act) b.onclick = act
  el.append(b, button); return el
}
function watchOn(m) { if (!live()) return; send(m); mine.mode = 'video'; keep(); tab('remote'); showState(); note('Playing on the TV') }
const appTile = (a, act) => { const b = make('button', 'press big'); b.append(face(a), make('span', 'caption one', a.title)); b.onclick = act; return b }
/** Drawn only while it is open, and only if something is different: a picture must not flicker, and a button must not go away under the finger. */
function showShelf() {
  if ($('saved').hidden) { shelfWas = ''; return }
  const known = ids => ids.map(id => apps.find(a => a.id === id)).filter(Boolean), now = tv.youtube && video?.id && !video.ad ? { id: video.id, title: video.title, by: video.by } : null
  const go = shelf.watched.filter(v => v.id !== now?.id), last = known(shelf.recent)
  const is = JSON.stringify([shelf.apps, shelf.videos, go, last, now, apps.length]); if (is === shelfWas) return
  shelfWas = is
  $('now-part').hidden = !now; $('go-part').hidden = !go.length; $('last-part').hidden = !last.length
  $('now-list').replaceChildren(...now ? [film(now, null, small('star', starred(now.id) ? 'Take away from the favourites' : 'Add to the favourites', () => fav({ video: now.id }, !starred(now.id)), starred(now.id)))] : [])
  const more = make('button', 'press big more-apps'), plus = make('span', 'app inner tile'); plus.innerHTML = sign('plus', 24); more.append(plus, make('span', 'caption one', 'Choose')); more.onclick = () => { open('pick-pop'); showShelf() }
  $('fav-apps').replaceChildren(...known(shelf.apps).map(a => appTile(a, () => { if (!live()) return; openApp(a) })), more)
  const videos = shelf.videos.map(v => film(v, () => watchOn({ k: 'watch', id: v.id }), small('star', `Take away from the favourites: ${v.title}`, () => fav({ video: v.id }, false), true)))
  const hint = make('p', 'small m', 'To keep a video here, play it on the TV and tap its star.'); hint.id = 'part-hint'
  $('fav-videos').replaceChildren(...videos.length ? videos : [hint])
  $('go-list').replaceChildren(...go.map(v => film({ ...v, note: `${stamp(v.time)} of ${stamp(v.duration)}` }, () => watchOn({ k: 'resume', id: v.id }), small('close', `Take away: ${v.title}`, () => ready ? send({ k: 'forget', id: v.id }) : note('No connection')))))
  $('last-list').replaceChildren(...last.map(a => {
    const el = make('div', 'hit last'), b = make('button', 'press'); b.append(face(a), make('span', 'b one grow', a.title))
    b.onclick = () => { if (!live()) return; openApp(a) }
    el.append(b, small('close', `Close ${a.title}`, () => live() && send({ k: 'close', id: a.id }))); return el
  }))
  $('pick-apps').replaceChildren(...apps.map(a => { const on = shelf.apps.includes(a.id), b = appTile(a, () => fav({ app: a.id }, !on)), mark = make('span', 'mark circle'); mark.innerHTML = sign('tick', 14); b.append(mark); b.setAttribute('aria-pressed', on); return b }))
}

// Typing: only what changed goes to the TV, so correcting a word works too.
const words = $('words')
let there = '', typeSoon
function typed() {
  clearTimeout(typeSoon); typeSoon = null
  const was = [...there], now = [...words.value]; let same = 0
  while (same < was.length && same < now.length && was[same] === now[same]) same++
  if (same === was.length && same === now.length) return
  send({ k: 'text', gone: was.length - same, add: now.slice(same).join('') }); there = words.value
}
words.addEventListener('input', () => { typeSoon ??= setTimeout(typed, 60) })
$('type').onclick = $('go-type').onclick = () => { words.value = there = ''; open('type-pop') }
$('type-form').onsubmit = e => { e.preventDefault(); typed(); send({ k: 'enter' }); shut('type-pop') }
$('clear').onclick = () => { words.value = ''; typed(); stay(words) }
$('erase').onclick = () => { typed(); if (words.value) { words.value = [...words.value].slice(0, -1).join(''); typed() } else send({ k: 'text', gone: 1, add: '' }); stay(words) }

// The PIN, once for each phone
$('login-icon').innerHTML = tile('tv', blue, 64)
function login() { signedOut = true; $('login').hidden = false; veil(); $('pin').value = '' }
let asking = false
async function tryPin() {
  if (asking) return
  asking = true
  try {
    const r = await fetch('/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: $('pin').value }) })
    if (r.ok) { signedOut = false; $('login').hidden = true; veil(); $('pin').blur(); tries = 0; lostAt = Date.now(); connect() }
    else { put('login-note', r.status === 429 ? 'Too many tries. Wait 10 minutes.' : 'That is not the PIN'); $('pin').value = '' }
  } catch { put('login-note', 'No connection'); $('pin').value = '' }
  asking = false
}
$('pin').addEventListener('input', () => { $('pin').value = $('pin').value.replace(/\D/g, ''); if ($('pin').value) put('login-note', ''); if ($('pin').value.length === 4) tryPin() })
// The keyboard takes half of the page: bring the box into the other half.
$('new-pin').addEventListener('focus', () => { for (const ms of [120, 450, 900]) setTimeout(() => { if (document.activeElement === $('new-pin')) $('pin-card').scrollIntoView({ block: 'center' }) }, ms) })
$('new-pin').addEventListener('input', () => { $('new-pin').value = $('new-pin').value.replace(/\D/g, ''); $('pin-save').disabled = $('new-pin').value.length !== 4 })
$('pin-save').onclick = () => { if (!ready) return note('No connection'); send({ k: 'pin', pin: $('new-pin').value }, false) }
$('login-form').onsubmit = e => { e.preventDefault(); if ($('pin').value.length === 4) tryPin() }

touchy.buttons($('app')); showMine(); showLists(); tab('remote'); showState(); sliders.observe($('modes')); sliders.observe($('tabs')); connect(); arrive()
