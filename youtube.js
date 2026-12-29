// What plays in the YouTube app on the TV, and jumping in it: the way the YouTube app on a phone does it.
// This is the only part that uses the internet. Without it, skipping still works with the arrow keys.
import { EventEmitter } from 'node:events'
import { randomUUID } from 'node:crypto'
import dgram from 'node:dgram'

const sleep = ms => new Promise(r => { setTimeout(r, ms).unref?.() })
const num = x => { const n = Number(x); return Number.isFinite(n) ? n : 0 }

/** Splits the stream: a line with a length, then a list. The length is not used, since not everybody counts an emoji the same: the list ends where its brackets close. */
export function chunks(then) {
  let text = '', at = -1, deep = 0, quoted = false, start = 0
  return more => {
    text += more
    for (;;) {
      if (at < 0) {
        const line = text.indexOf('\n')
        if (line < 0) return
        if (!/^\s*\d*\s*$/.test(text.slice(0, line))) throw new Error('not understood')
        if (!text.slice(0, line).trim()) { text = text.slice(line + 1); continue }
        at = start = line + 1; deep = 0; quoted = false
      }
      let end = 0
      for (; at < text.length; at++) {
        const c = text[at]
        if (quoted) { if (c === '\\') { if (at + 1 >= text.length) break; at++ } else if (c === '"') quoted = false }
        else if (c === '"') quoted = true
        else if (c === '[' || c === '{') deep++
        else if ((c === ']' || c === '}') && --deep === 0) { end = at + 1; break }
      }
      if (!end) return
      const list = JSON.parse(text.slice(start, end)); text = text.slice(end); at = -1
      for (const [id, [name, ...rest]] of list) then(id, name, rest[0])
    }
  }
}

export class YouTube extends EventEmitter {
  constructor({ screen, api = 'https://www.youtube.com/api/lounge', retry = 3000 }) {
    super(); Object.assign(this, { screen, api, retry, id: randomUUID(), video: null, speed: 1, skipAds: false, wanted: false, order: Promise.resolve() })
  }
  /** On while YouTube is open on the TV and a phone is looking. */
  want(on) {
    if (on === this.wanted) return
    this.wanted = on
    if (on) this.running ??= this.run().finally(() => { this.running = null; if (this.wanted) { this.wanted = false; this.want(true) } })
    else { this.stop?.abort(); this.show(null) }
  }
  get linked() { return !!(this.sid && (this.video?.duration || this.video?.ad)) }
  show(v) { if (!v) { this.aim = null; this.forget() } this.video = v; this.emit('video') }
  /** Where the video is at this moment. */
  now() {
    const v = this.video
    if (!v?.duration) return v?.ad ? { time: 0, duration: 0, playing: false, ad: true, skip: v.skip, id: v.id ?? '' } : null   // an ad before the video
    // On its way to another place: that place counts, not the old one the TV may still report.
    if (this.aim?.sent && Date.now() - this.aim.sent > 2500) this.aim = null
    const from = this.aim ?? v, time = v.playing ? from.time + (Date.now() - from.at) / 1000 * this.speed : from.time
    return { time: Math.min(Math.max(time, 0), v.duration), duration: v.duration, playing: v.playing, ad: v.ad, skip: v.skip, id: v.id ?? '' }
  }
  async run() {
    let wait = this.retry
    while (this.wanted) {
      this.stop = new AbortController(); this.worked = false
      try { await this.session(); wait = this.retry } catch { wait = this.worked ? this.retry : Math.min(wait * 2, 60000) }
      this.stop.abort(); this.sid = this.gid = null
      if (this.video) this.show(null)
      const until = Date.now() + wait
      while (this.wanted && Date.now() < until) await sleep(100)
    }
  }
  url(more) { return `${this.api}/bc/bind?${new URLSearchParams({ name: 'TV Remote', loungeIdToken: this.token, SID: this.sid, AID: this.aid, gsessionid: this.gid, device: 'REMOTE_CONTROL', app: 'youtube-desktop', VER: 8, v: 2, ...more })}` }
  async post(url, body, ms = 8000) {
    const r = await fetch(url, { method: 'POST', body: new URLSearchParams(body), signal: AbortSignal.any([this.stop.signal, AbortSignal.timeout(ms)]) })
    if (r.status === 401) this.token = null
    if (!r.ok) throw new Error(`YouTube ${r.status}`)
    return r.text()
  }
  async session() {
    const id = await this.screen()
    if (!id) throw new Error('no screen')
    if (!this.token || this.tokenFor !== id) {
      this.token = JSON.parse(await this.post(`${this.api}/pairing/get_lounge_token_batch`, { screen_ids: id })).screens[0].loungeToken; this.tokenFor = id
    }
    this.aid = 0; this.ofs = 1; this.speed = 1
    const read = () => chunks((n, name, data) => { this.aid = n; this.event(name, data) })
    read()(await this.post(`${this.api}/bc/bind?RID=1&VER=8&CVER=1&auth_failure_option=send_error`, { app: 'web', 'mdx-version': 3, name: 'TV Remote', id: this.id, device: 'REMOTE_CONTROL', capabilities: 'que,dsdtr,atp,vsp', magnaKey: 'cloudPairedDevice', ui: false, deviceContext: 'user_agent=dunno&window_width_points=&window_height_points=&os_name=android&ms=', theme: 'cl', loungeIdToken: this.token }))
    if (!this.sid || !this.gid) throw new Error('no session')
    this.tell('getNowPlaying').catch(() => {})
    while (this.wanted && this.sid) {
      // It says something every 30 seconds at least: quiet for a minute means the line is dead.
      const quiet = new AbortController(); let timer
      const hear = () => { clearTimeout(timer); timer = setTimeout(() => quiet.abort(), 60000) }
      hear()
      try {
        const r = await fetch(this.url({ RID: 'rpc', CI: 0, TYPE: 'xmlhttp' }), { signal: AbortSignal.any([this.stop.signal, quiet.signal]) })
        if (r.status === 401) this.token = null
        if (!r.ok) throw new Error(`YouTube ${r.status}`)
        const feed = read(), text = new TextDecoder(); let any = false
        for await (const part of r.body) { hear(); any = this.worked = true; feed(text.decode(part, { stream: true })) }
        if (!any) await sleep(500)
      } finally { clearTimeout(timer) }
    }
  }
  event(name, d) {
    if (name === 'c') this.sid = d
    else if (name === 'S') this.gid = d
    else if (name === 'loungeScreenDisconnected') { this.sid = null; this.token = null; this.stop.abort() }
    else if ((name === 'nowPlaying' || name === 'onStateChange') && d) {
      if (name === 'nowPlaying' && !d.videoId) return this.show(null)
      const state = num(d.state)
      if (this.aim?.sent && Math.abs(num(d.currentTime) - this.aim.time) < 4) this.aim = null
      this.show({ id: d.videoId || this.video?.id, time: num(d.currentTime), duration: num(d.duration), playing: state === 1, ad: state === 1081, skip: false, at: Date.now() })
    } else if (name === 'onAdStateChange' && d && ['0', '1082'].includes(String(d.adState))) {
      // Over, or skipped. Ask where the video itself is.
      if (this.video) this.show({ ...this.video, ad: false, skip: false, at: Date.now() })
      this.tell('getNowPlaying').catch(() => {})
    } else if (name === 'onPlaybackSpeedChanged' && d) { this.pace(num(d.playbackSpeed) || 1)
    } else if ((name === 'adPlaying' || name === 'onAdStateChange') && d) this.show({ ...this.video ?? { time: 0, duration: num(d.duration) }, ad: true, skip: String(d.isSkipEnabled) === 'true', playing: false, at: Date.now() }), this.autoSkip()
  }
  tell(what, more = {}) {
    return this.order = this.order.catch(() => {}).then(() => {
      if (!this.sid) throw new Error('gone')
      const ofs = this.ofs++, body = { count: 1, ofs, req0__sc: what }
      for (const [k, v] of Object.entries(more)) body[`req0_${k}`] = v
      return this.post(this.url({ CVER: 1, RID: this.ofs }), body, 5000)
    })
  }
  /** Quick presses add up, and go to the TV as one jump. */
  seek(to) {
    const v = this.now()
    if (!v || v.ad) return Promise.resolve()
    const time = Math.min(Math.max(to, 0), Math.max(v.duration - 1, 0))
    const aim = this.aim = { time, at: Date.now() }
    this.show(this.video)
    this.forget()
    return new Promise((yes, no) => { this.forgotten = yes; this.soon = setTimeout(() => { aim.sent = Date.now(); this.tell('seekTo', { newTime: time.toFixed(1) }).then(yes, no) }, 220) })
  }
  /** A jump that is still waiting must not land in the next video. */
  forget() { clearTimeout(this.soon); this.forgotten?.(); this.forgotten = null }
  skip(by) { const v = this.now(); return v ? this.seek(v.time + by) : Promise.resolve() }
  play(on) { return this.tell(on ? 'play' : 'pause') }
  /** Presses YouTube's own Skip button, as soon as there is one. */
  autoSkip() {
    clearTimeout(this.later)
    if (!this.skipAds || !this.video?.skip) return
    const rest = 1500 - (Date.now() - (this.skipped ?? 0))
    if (rest > 0) { this.later = setTimeout(() => this.autoSkip(), rest); this.later.unref?.(); return }   // a second ad right after the first
    this.skipped = Date.now(); this.skipAd().catch(() => {})
  }
  async watch(id, time = 0) { this.aim = null; this.forget(); await this.tell('setPlaylist', { videoId: id, ...time && { currentTime: time } }) }
  queue(id) { return this.tell('addVideo', { videoId: id }) }
  next() { this.aim = null; this.forget(); return this.tell('next') }
  previous() { this.aim = null; this.forget(); return this.tell('previous') }
  async setSpeed(to) { await this.tell('setPlaybackSpeed', { playbackSpeed: to }); this.pace(to) }
  /** From here on at another speed: the time until now was at the old one. */
  pace(to) { const v = this.now(); if (v?.duration && to !== this.speed) this.video = { ...this.video, time: v.time, at: Date.now() }; this.speed = to; this.emit('video') }
  skipAd() { return this.tell('skipAd') }
}

/** Asks the TV itself for the ID of its YouTube app. */
export async function youtubeScreen(ip) {
  const where = await new Promise(done => {
    const s = dgram.createSocket('udp4'), end = x => { clearTimeout(t); try { s.close() } catch {} done(x) }, t = setTimeout(() => end(null), 3000)
    s.on('error', () => end(null))
    s.on('message', (m, from) => { const l = /^location:\s*(\S+)/im.exec(m)?.[1]; if (from.address === ip && l && URL.canParse(l) && new URL(l).hostname === ip) end(l) })
    s.bind(() => { const ask = Buffer.from('M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 1\r\nST: urn:dial-multiscreen-org:service:dial:1\r\n\r\n'); for (let i = 0; i < 2; i++) s.send(ask, 1900, '239.255.255.250', () => {}) })
  })
  if (!where) return null
  const apps = (await fetch(where, { signal: AbortSignal.timeout(4000) })).headers.get('application-url')
  if (!apps || new URL(apps).hostname !== ip) return null
  const r = await fetch(`${apps.replace(/\/$/, '')}/YouTube`, { headers: { Origin: 'https://www.youtube.com' }, redirect: 'error', signal: AbortSignal.timeout(4000) })
  return /<screenId>\s*([^<\s]+)\s*<\/screenId>/.exec(await r.text())?.[1] ?? null
}
