// Gives the phones their page, and passes what they press on to the TV.
import { createServer } from 'node:http'
import { connect } from 'node:net'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { WebSocketServer } from 'ws'
import { TV, homeNets } from './tv.js'
import { YouTube, youtubeScreen } from './youtube.js'
import { Search, isVideo } from './search.js'
import { Shelf, quiet } from './shelf.js'
import { Sponsor } from './sponsor.js'
import { chooseTV, firstPin, newConfig } from './setup.js'

const at = name => fileURLToPath(new URL(name, import.meta.url))
const hash = text => createHash('sha256').update(text).digest('hex')
const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', webmanifest: 'application/manifest+json' }
const files = ['index.html', 'style.css', 'old.js', 'kosh.js', 'page.css', 'page.js', 'haptics.js', 'manifest.webmanifest', 'icon-180.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', ...readdirSync(at('public')).filter(f => /^start-[\dx-]+\.png$/.test(f))]
const buttons = new Set(['UP', 'DOWN', 'LEFT', 'RIGHT', 'ENTER', 'BACK', 'HOME', 'EXIT', 'MENU', 'PLAY', 'PAUSE', 'REWIND', 'FASTFORWARD'])

const plain = ip => String(ip).replace(/^::ffff:/, '')
export const atHome = ip => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(plain(ip)) || /^(::1$|fe80:|f[cd][0-9a-f]{2}:)/i.test(ip)
/** Only our own addresses: a website elsewhere cannot pretend to be this page. */
export const ourName = host => {
  let name; try { name = new URL(`http://${host}`).hostname } catch { return false }
  return name === 'localhost' || name.endsWith('.local') || (/^[\d.]+$/.test(name) && atHome(name))
}

/** The colours of Kosh, for the browsers of older Android phones too. They do not know light-dark() (before Chrome 123) and
    color-mix() (before 111), and then show no colours at all. `--lit` or `--dim` is empty, the other one lets its colour through.
    Letters get `--text`, so that a phone with very large text does not push them out of the buttons: see letters() in page.js. */
export function forOlder(text) {
  for (const word of ['light-dark(', 'color-mix(in srgb, var(--ink) ']) for (let from = 0; ;) {
    const at = text.indexOf(word, from); if (at < 0) break
    const start = at + word.length, parts = ['']; let i = start, deep = 0
    for (; deep >= 0; i++) { const c = text[i]; if (c === undefined) return text; if ('([{'.includes(c)) deep++; if (')]}'.includes(c)) deep--; if (deep < 0) break; if (c === ',' && !deep) parts.push(''); else parts[parts.length - 1] += c }
    const [a, b] = parts.map(p => p.trim())
    const now = word[0] === 'l' ? `var(--lit, ${a}) var(--dim, ${b})` : b === 'transparent' ? `rgb(var(--ink-rgb) / ${a})` : null
    if (now) text = text.slice(0, at) + now + text.slice(i + 1)
    from = now ? at : start
  }
  return text.replace(/\b(font-size: |font: \d+ )([\d.]+px)(?=[;/ }])/g, '$1calc($2 * var(--text, 1))')
}
/** `home`: where this runs. 'tv' when it is the app on the TV itself. */
export function serve({ tv, yt, search, sponsor, config, save: write = () => {}, now = Date.now, home = 'computer', about = () => ({}) }) {
  // A full disk must not stop the remote.
  const save = () => { try { write() } catch (e) { console.error(`Could not save: ${e.message}`) } }
  const ours = []                               // our own scripts, the only ones that may run in the page
  let version = ''                              // of the page: a phone that kept an older one sees it here
  const pages = new Map(files.filter(f => existsSync(at(`public/${f}`))).map(f => {
    let data = readFileSync(at(`public/${f}`))
    // The page brings its styles and scripts along: one trip to the TV, and nothing is black while the phone waits for the rest.
    if (f === 'index.html') data = Buffer.from(String(data)
      .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g, (_, x) => `<style>${forOlder(readFileSync(at(`public/${x}`), 'utf8'))}</style>`)
      .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, x) => { const s = forOlder(readFileSync(at(`public/${x}`), 'utf8')); ours.push(`'sha256-${createHash('sha256').update(s).digest('base64')}'`); return `<script>${s}</script>` }))
    if (f === 'index.html') { version = hash(data).slice(0, 16); data = Buffer.from(String(data).replace('<html ', `<html data-version="${version}" `)) }
    return [`/${f}`, { data, small: /\.png$/.test(f) ? null : gzipSync(data), type: types[f.split('.').pop()], tag: `"${hash(data).slice(0, 16)}"` }]
  }))
  pages.set('/', pages.get('/index.html'))
  const wrong = new Map()                       // who typed a wrong PIN, and when
  let timer = config.timer ?? 0, offSince = 0, turningOff = false
  const known = req => {
    const token = /(?:^|;\s*)remote=([0-9a-f]{64})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1]
    return !!token && config.phones.includes(hash(token)) && hash(token)
  }
  const fine = req => atHome(req.socket.remoteAddress) && ourName(req.headers.host ?? '')
  const same = req => { try { return new URL(req.headers.origin).host === req.headers.host } catch { return false } }

  const server = createServer((req, res) => {
    const end = (code, body = '', head = {}) => { res.writeHead(code, { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', ...head }); res.end(req.method === 'HEAD' ? undefined : body) }
    if (!fine(req)) return end(403, 'Only at home')
    const path = req.url.split('?')[0]
    if (path === '/login' && req.method === 'POST') return login(req, end)
    if (req.method !== 'GET' && req.method !== 'HEAD') return end(405)
    if (path.startsWith('/icon/')) {
      if (!known(req)) return end(401)
      let id; try { id = decodeURIComponent(path.slice(6)) } catch { return end(400) }
      return void tv.icon(id).then(i => i ? end(200, i.data, { 'Content-Type': i.type, 'Cache-Control': 'private, max-age=604800' }) : end(404))
    }
    const page = pages.get(path)
    if (!page) return end(404, 'Nothing here')
    // The phone keeps the page and shows it at once, also while the TV is slow, asleep or not there: without this the screen
    // stays black until the TV answers. The page asks for a new one itself when `version` is another (renew in page.js).
    // No date: the clock of a TV that has just started can be wrong, and the phone would think the page is years old.
    const kept = page.type === types.html || page.type === types.png
    if (kept) res.sendDate = false
    const head = { 'Content-Type': page.type, 'Cache-Control': kept ? 'private, max-age=31536000' : 'no-cache', ETag: page.tag, 'Content-Security-Policy': `default-src 'self'; script-src 'self' ${ours.join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' https://i.ytimg.com; connect-src 'self' ws:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`, Vary: 'Accept-Encoding' }
    req.headers['if-none-match'] === page.tag ? end(304, '', head)
      : page.small && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '') ? end(200, page.small, { ...head, 'Content-Encoding': 'gzip' }) : end(200, page.data, head)
  })

  function login(req, end) {
    if (!same(req) || !/^application\/json/.test(req.headers['content-type'] ?? '')) return end(403)
    const who = plain(req.socket.remoteAddress), t = now()
    for (const [ip, list] of wrong) { const left = list.filter(x => t - x < 600000); left.length ? wrong.set(ip, left) : wrong.delete(ip) }
    const many = () => (wrong.get(who)?.length ?? 0) >= 5 || [...wrong.values()].reduce((n, l) => n + l.length, 0) >= 20
    const wait = () => end(429, '{"error":"wait"}', { 'Content-Type': types.webmanifest })
    if (many()) { req.resume(); return wait() }
    let body = ''
    req.on('error', () => {})
    req.on('data', c => { body += c; if (body.length > 200) req.destroy() })
    req.on('end', () => {
      if (many()) return wait()   // again: a thousand tries may have started at the same moment
      let pin; try { pin = String(JSON.parse(body).pin) } catch { return end(400) }
      if (!timingSafeEqual(Buffer.from(hash(pin)), Buffer.from(hash(config.pin)))) { wrong.set(who, [...wrong.get(who) ?? [], t]); return end(401) }
      wrong.delete(who)
      const token = randomBytes(32).toString('hex')
      config.phones = [...config.phones, hash(token)].slice(-30); save()
      end(204, '', { 'Set-Cookie': `remote=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=34560000` })
    })
  }

  // The phones
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false })
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => {})
    if (!fine(req) || !same(req) || req.url !== '/live') return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    wss.handleUpgrade(req, socket, head, ws => {
      ws.on('error', () => {})
      ws.phone = known(req); if (!ws.phone) return ws.close(4401, 'pin')
      ws.alive = true; ws.on('pong', () => { ws.alive = true })
      ws.send(JSON.stringify(state())); ws.send(JSON.stringify(lists()))
      watch(); ws.on('close', () => setImmediate(watch))
      ws.on('message', raw => {
        ws.alive = true
        let m; try { m = JSON.parse(raw) } catch { return }
        if (!m || typeof m !== 'object') return
        if (m.k === 'ping') return ws.send('{"k":"pong"}')
        if (m.r) ws.send('{"k":"ok"}')   // it arrived: the phone sends no more than a few ahead of this
        // Wrapped, so that nothing a phone sends can stop the remote for the others.
        Promise.resolve().then(() => act(m, ws)).catch(e => { if (ws.readyState !== 1) return; ws.send(JSON.stringify({ k: 'error', for: m.k, text: e.say ?? (e.message === 'gone' ? 'The TV did not answer' : 'The TV did not do that') })); ws.send(JSON.stringify(state())) })   // and how it really is
      })
    })
  })
  const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue } ws.alive = false; ws.ping() } }, 15000)

  const onYouTube = () => tv.state.link === 'on' && /youtube/i.test(tv.state.app)
  const state = () => ({ k: 'state', version, home, ...about(), ...tv.state, timer, youtube: onYouTube(), video: seen(), speed: yt?.speed ?? 1, skipAds: config.skipAds !== false, muteAds: !!config.muteAds, sponsor: !!config.sponsor, most: most(), night: { most: config.night?.most ?? 0, from: config.night?.from ?? 22 }, canSearch: !!search?.key, firstPin: config.pin === firstPin })
  const most = () => quiet(config.night, now())
  const shelf = new Shelf({ kept: config.shelf, now, save: () => { config.shelf = shelf.all; save() }, tell: () => tell(onShelf()) }), onShelf = () => ({ k: 'shelf', ...shelf.all })
  const opened = () => { const id = tv.state.app; if (id && tv.apps.length && tv.state.link === 'on') shelf.opened(id, id !== 'com.tvremote.home' && tv.apps.some(a => a.id === id) && !tv.inputs.some(i => i.app === id)) }
  let named = { id: '' }
  const seen = () => { const v = onYouTube() ? yt?.now() : null; return v ? { ...v, title: named.id === v.id ? named.title : '', by: named.id === v.id ? named.by : '' } : null }
  // For skipping ads it also listens when no phone is looking.
  const watch = () => { if (yt) { yt.skipAds = config.skipAds !== false; yt.want(onYouTube() && (wss.clients.size > 0 || yt.skipAds || !!config.muteAds || !!config.sponsor)) } }
  // The sound goes off for an ad, and comes back only if it was this that took it away. Written down, so that it
  // comes back after the TV was off, the line was gone, or this program stopped in the middle.
  let hushing = false, told = { on: false, at: 0 }
  async function sound() {
    if (hushing || tv.state.link !== 'on') return
    const ad = !!config.muteAds && onYouTube() && !!yt?.video?.ad, muted = Date.now() - told.at < 1500 ? told.on : tv.state.muted
    const to = ad && !config.hushed && !muted ? true : !ad && config.hushed ? false : null
    if (to === null) return
    hushing = true
    try {
      if (to) { config.hushed = true; save() }
      await tv.mute(to); told = { on: to, at: Date.now() }
      if (!to) { delete config.hushed; save() }
    } catch { if (to) { delete config.hushed; save() } } finally { hushing = false }
    setTimeout(sound, 50).unref()   // it may have changed meanwhile
  }
  // A video goes on where it was left. YouTube may begin it at the start all the same: then it is moved there, once.
  let resume = null
  function goOn() {
    const v = yt?.now()
    if (!resume || !v?.duration || v.ad || v.id !== resume.id) { if (resume && now() > resume.until) resume = null; return }
    const { time } = resume; resume = null
    if (v.time < time - 15) yt.seek(time).catch(() => {})
  }
  function follow() {
    if (!yt) return
    goOn()
    const v = seen()
    if (!resume) shelf.watching(v)
    if (!v || !sponsor || !config.sponsor || resume || !yt.linked) return
    const to = sponsor.over(v)
    if (to) yt.seek(to).then(() => tell({ k: 'note', text: 'Skipped a sponsor part' }), () => {})
  }
  function onVideo() {
    const v = yt.video, id = v?.id
    if (search && isVideo(id) && named.id !== id) { named = { id, title: '', by: '' }; search.name(id).then(n => { if (named.id === id) { named = { id, ...n }; tell(state()) } }, () => {}) }
    sound(); tell(state())
  }
  const lists = () => ({ k: 'lists', apps: tv.apps.map(({ id, title, back, icon }) => ({ id, title, back, icon: !!icon })), inputs: tv.inputs })
  const tell = m => { const text = JSON.stringify(m); for (const ws of wss.clients) if (ws.readyState === 1) ws.send(text) }
  const onState = () => { if (tv.state.muted === told.on) told.at = 0   // the TV says so itself now
    // Two quick steps at night can pass the limit before the TV says how loud it is.
    if (louder > now() - 2000 && most() !== null && tv.state.volume > most() && tv.state.volume <= most() + 2) { louder = 0; tv.level(most()).catch(() => {}) }
    opened(); watch(); sound(); tell(state()) }, onLists = () => { opened(); tell(lists()) }
  let louder = 0
  tv.on('state', onState); tv.on('lists', onLists); yt?.on('video', onVideo)

  const step = (n, most) => Number.isFinite(n) ? Math.max(-most, Math.min(most, Math.round(n))) : 0
  const say = text => Object.assign(new Error('said'), { say: text })
  const isOn = () => { if (tv.state.link !== 'on') throw say('Turn on the TV first') }
  /** Opens YouTube on the TV at some place. */
  function openYouTube(where) {
    const app = tv.apps.length ? tv.apps.find(a => /^youtube/.test(a.id)) : { id: 'youtube.leanback.v4' }   // the list may still be on its way
    if (!app) throw say('YouTube is not on this TV')
    return tv.request('system.launcher/launch', { id: app.id, params: { contentTarget: `https://www.youtube.com/tv?${where}` } }, 8000)
  }
  async function play(id, time = 0) { isOn(); resume = time ? { id, time, until: now() + 90000 } : null; return onYouTube() && yt?.sid ? yt.watch(id, time) : openYouTube(`v=${id}${time ? `&t=${time}` : ''}`) }
  const inYouTube = () => { isOn(); if (!onYouTube() || !yt?.sid) throw say('Open YouTube on the TV first') }
  const reply = (ws, x) => { if (ws.readyState === 1) ws.send(JSON.stringify(x)) }
  function act(m, ws) {
    switch (m.k) {
      case 'move': return tv.point(step(m.x, 600), step(m.y, 600))
      case 'scroll': return tv.scroll(step(m.y, 400))
      case 'click': return tv.click()
      case 'button': return buttons.has(m.n) ? tv.button(m.n, !!m.r) : undefined
      // YouTube can jump to the second. Other apps get arrow keys, about 10 seconds each.
      case 'skip': { const by = step(m.by, 3600); return by === 0 || (onYouTube() && yt?.video?.ad) ? undefined : onYouTube() && yt?.linked ? yt.skip(by) : tv.arrows(Math.sign(by) * Math.max(1, Math.round(Math.abs(by) / 10))) }
      case 'seek': return onYouTube() && yt?.linked && Number.isFinite(m.to) ? yt.seek(m.to) : undefined
      case 'play': return onYouTube() && yt?.linked ? yt.play(!!m.on).catch(() => tv.button(m.on ? 'PLAY' : 'PAUSE')) : tv.button(m.on ? 'PLAY' : 'PAUSE')
      case 'skipad': return onYouTube() ? yt?.skipAd() : undefined
      case 'watch': return isVideo(m.id) ? play(m.id) : undefined
      // YouTube's own search, on the TV: no key and no limit
      case 'tvsearch': { const q = typeof m.q === 'string' ? m.q.trim().slice(0, 200) : ''; if (!q) return; isOn(); return openYouTube(`launch=search&q=${encodeURIComponent(q)}`) }
      case 'queue': if (!isVideo(m.id)) return; inYouTube(); return yt.queue(m.id).then(() => reply(ws, { k: 'note', text: 'Added to the queue' }))
      case 'next': inYouTube(); return yt.next()
      case 'previous': inYouTube(); return yt.previous()
      case 'speed': if (![0.75, 1, 1.25, 1.5, 1.75, 2].includes(m.to)) return; inYouTube(); return yt.setSpeed(m.to)
      case 'set': if (!['skipAds', 'muteAds', 'sponsor'].includes(m.name)) return; config[m.name] = !!m.on; save(); watch(); if (yt) onVideo(); return
      // Every other phone has to type the new one: somebody may have come in with the old one.
      case 'pin': if (typeof m.pin !== 'string' || !/^\d{4}$/.test(m.pin)) return; config.pin = m.pin; config.phones = config.phones.filter(p => p === ws.phone); save()
        for (const x of wss.clients) if (x.phone !== ws.phone) x.close(4401, 'pin')
        reply(ws, { k: 'pinned' }); return tell(state())
      case 'search': return typeof m.q === 'string' && search ? search.find(m.q).then(list => reply(ws, { k: 'found', q: m.q, list }), e => reply(ws, { k: 'found', q: m.q, list: [], why: ['nokey', 'key', 'full'].includes(e.message) ? e.message : 'net' })) : undefined
      case 'key': return typeof m.key === 'string' && /^[\w-]{20,100}$/.test(m.key.trim()) && search ? search.tryKey(m.key.trim()).then(() => { config.youtubeKey = m.key.trim(); save(); reply(ws, { k: 'keyed', ok: true }); tell(state()) }, e => reply(ws, { k: 'keyed', ok: false, why: e.message })) : reply(ws, { k: 'keyed', ok: false, why: 'key' })
      case 'volume': {
        const top = most(), v = tv.state.volume
        if (m.up && top !== null && v !== null) { if (v + tv.volumes >= top) throw say(`Quiet at night: not above ${Math.max(top, 0)}`); louder = now() }
        return tv.volume(!!m.up)
      }
      case 'night': if (![0, 10, 15, 20, 30].includes(m.most) || ![21, 22, 23].includes(m.from) || !Number.isInteger(m.zone) || Math.abs(m.zone) > 840) return; config.night = { most: m.most, from: m.from, zone: m.zone }; mostWas = most(); save(); return tell(state())
      // Favourites, videos that were not finished, and the apps used last
      case 'shelf': return reply(ws, onShelf())
      case 'fav': {
        if (typeof m.app === 'string') return m.on && !tv.apps.some(a => a.id === m.app) ? undefined : shelf.app(m.app, !!m.on)
        if (!isVideo(m.video)) return
        if (!m.on) return shelf.video({ id: m.video }, false)
        const v = [named, ...shelf.watched].find(x => x.id === m.video && x.title); shelf.video(v ?? { id: m.video }, true)
        return v || !search ? undefined : search.name(m.video).then(n => { if (shelf.videos.some(x => x.id === m.video)) shelf.video({ id: m.video, ...n }, true) }, () => {})
      }
      case 'resume': { const v = shelf.watched.find(w => w.id === m.id); return v ? play(v.id, Math.max(v.time - 3, 1)) : undefined }
      case 'forget': return shelf.watched.some(w => w.id === m.id) ? shelf.forget(m.id) : undefined
      case 'close': {
        if (!shelf.recent.includes(m.id)) return
        isOn(); const name = tv.apps.find(a => a.id === m.id)?.title ?? 'The app'
        return tv.close(m.id).then(() => `${name} is closed`, e => { if (/gone|no answer|401|permission/i.test(e.message)) throw e; return `${name} was not open any more` }).then(text => { shelf.closed(m.id); reply(ws, { k: 'note', text }) })
      }
      case 'mute': told = { on: !!m.on, at: Date.now() }; return tv.mute(!!m.on)
      case 'app': return tv.apps.some(a => a.id === m.id) ? tv.open(m.id) : undefined
      case 'input': return tv.inputs.some(i => i.id === m.id) ? tv.input(m.id) : undefined
      case 'text': return typeof m.add === 'string' ? tv.text(Math.abs(step(m.gone, 500)), m.add.slice(0, 500)) : undefined
      case 'enter': return tv.enter()
      case 'screen': return tv.screen(!!m.on)
      case 'power': if (!m.on) setTimer(0); return tv.power(!!m.on)
      case 'timer': return setTimer([15, 30, 45, 60, 90, 120].includes(m.min) ? now() + m.min * 60000 : 0)
      case 'refresh': return tv.refresh()
    }
  }
  function setTimer(when) { timer = config.timer = when; offSince = 0; save(); tell(state()) }
  let mostWas = null
  function check() {
    sound(); if (most() !== mostWas) { mostWas = most(); tell(state()) }
    if (!timer) return
    // Switched off by hand a while ago: the timer was for that evening, not for the next one.
    if (tv.state.link !== 'off') offSince = 0
    else if (now() - (offSince ||= now()) > 180000) return setTimer(0)
    if (now() < timer || turningOff) return
    // This computer was asleep and woke up much later: do not switch off a TV somebody is watching.
    if (now() - timer > 120000) return setTimer(0)
    // If the line is just gone, or the TV does not listen, it tries again until then.
    if (tv.state.link !== 'on') return
    turningOff = true; const was = timer
    tv.power(false).then(() => { if (timer === was) setTimer(0) }, () => {}).finally(() => { turningOff = false })
  }
  const clock = setInterval(check, 1000), following = setInterval(follow, 500)

  server.on('close', () => { clearInterval(beat); clearInterval(clock); clearInterval(following); tv.off('state', onState); tv.off('lists', onLists); yt?.off('video', onVideo); yt?.want(false) })
  return Object.assign(server, { check, tell: () => tell(state()), shut: () => { for (const ws of wss.clients) ws.terminate(); server.close(); server.closeAllConnections() } })
}

if (!globalThis.onTheTV && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
async function main() {
  const file = at('config.json'), fresh = !existsSync(file)
  const config = { ...newConfig(), ...(fresh ? {} : JSON.parse(readFileSync(file, 'utf8'))) }
  const save = () => { writeFileSync(`${file}.new`, JSON.stringify(config, null, 2), { mode: 0o600 }); renameSync(`${file}.new`, file) }
  if (process.argv.includes('--new-pin')) {
    const running = await new Promise(yes => { const s = connect(config.port, '127.0.0.1', () => { s.destroy(); yes(true) }); s.on('error', () => yes(false)) })
    if (running) { console.error('The remote is running. Stop it first (Ctrl C), then do this again.'); process.exit(1) }
    const pin = process.argv[process.argv.indexOf('--new-pin') + 1] ?? ''
    if (!/^\d{4}$/.test(pin)) { console.error('Give the new PIN, 4 digits:  npm run pin -- 5678'); process.exit(1) }
    config.pin = pin; config.phones = []; save(); console.log(`New PIN: ${config.pin}\nEvery phone has to type it once. Start the remote again to use it.`); process.exit() }
  const setup = process.argv.indexOf('--setup')
  if (setup > 0 || !config.tv.ip) {
    console.log('Looking for the TV ...')
    try { config.tv = await chooseTV(setup > 0 ? process.argv[setup + 1] : '') } catch (e) { console.error(e.message); process.exit(1) }
    save(); console.log(`Found the TV at ${config.tv.ip}. The first time, the TV asks for permission: choose Yes on it.`)
    if (setup > 0) { console.log('Now: npm start'); process.exit() }
  }
  const tv = new TV({ ...config.tv, keyFile: at('.tv-client-key') })
  let was
  tv.on('state', s => { if (s.link !== was) console.log(`${new Date().toLocaleTimeString()}  TV: ${was = s.link}`) })
  tv.on('note', text => console.log(text))
  tv.on('moved', ip => { config.tv.ip = ip; save(); console.log(`The TV is now at ${ip}`) })
  const yt = new YouTube({ screen: () => youtubeScreen(config.tv.ip) })
  const server = serve({ tv, yt, search: new Search({ key: config.youtubeKey }), sponsor: new Sponsor(), config, save })
  // Never leave the TV without sound because this stops during an ad.
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(s, async () => {
    if (config.hushed) await Promise.race([tv.mute(false).then(() => { delete config.hushed; save() }), new Promise(r => setTimeout(r, 1000))]).catch(() => {})
    process.exit()
  })
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${config.port} is in use: the remote may be running already.` : e.message); process.exit(1) })
  server.listen(config.port, () => {
    console.log(`\nOpen this on a phone on the same Wi-Fi:`)
    for (const a of homeNets()) console.log(`  http://${a.address}:${config.port}`)
    console.log(`PIN: ${config.pin}${config.pin === firstPin ? '   Everybody knows this one. Choose your own under More on the phone.' : ''}\n`)
    tv.run()
  })
}
