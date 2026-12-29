// The link to the TV: one connection that stays open, so a tap never waits for a new one.
import { EventEmitter } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
import dgram from 'node:dgram'
import https from 'node:https'
import os from 'node:os'
import WebSocket from 'ws'

const register = JSON.parse(readFileSync(new URL('./register.json', import.meta.url)))
const sleep = ms => new Promise(r => setTimeout(r, ms))
const asleep = power => /standby|suspend|power off/i.test(power ?? '')

export class TV extends EventEmitter {
  constructor({ ip, uuid, macs = [], keyFile, port = 3001, find = findTV, wake = sendWake, retry = 1500 }) {
    super()
    Object.assign(this, { ip, uuid, macs, keyFile, port, find, wake, retry })
    try { this.key = readFileSync(keyFile, 'utf8').trim() } catch { this.key = '' }
    // link: 'searching' | 'pairing' | 'on' | 'off'
    this.state = { link: 'searching', screen: true, app: '', volume: null, muted: false, typing: false, playing: null }
    this.apps = []; this.inputs = []; this.icons = new Map()
    this.waiting = new Map(); this.subs = new Map(); this.n = 0
    this.move = { x: 0, y: 0 }; this.roll = 0; this.volumes = 0
    this.order = Promise.resolve(); this.words = Promise.resolve()
  }

  set(change) {
    const old = JSON.stringify(this.state)
    Object.assign(this.state, change)
    if (JSON.stringify(this.state) !== old) this.emit('state', this.state)
  }

  async run() {
    let missed = 0
    while (!this.stopped) {
      const held = await this.connect()
      if (this.stopped) return
      missed = held ? 0 : missed + 1
      if (!held) this.set({ link: 'off', typing: false })
      // Its address may have changed: look for the same TV by its own ID.
      if (missed && missed % 3 === 0) {
        const ip = await this.find(this.uuid).catch(() => null)
        if (ip && ip !== this.ip) { this.ip = ip; this.emit('moved', ip) }
      }
      await sleep(this.waking > Date.now() ? 400 : this.retry)
    }
  }

  stop() { this.stopped = true; clearTimeout(this.lists); this.main?.terminate(); this.pointer?.terminate() }

  /** Resolves when the connection is gone: true if it had worked. */
  connect() {
    return new Promise(done => {
      let ready = false, alive = true, beat
      // The TV signs its own certificate, so there is nothing to check it against.
      const ws = this.main = new WebSocket(`wss://${this.ip}:${this.port}`, { rejectUnauthorized: false, handshakeTimeout: 2500, perMessageDeflate: false, maxPayload: 8 << 20 })
      const slow = setTimeout(() => ws.terminate(), 5000)
      ws.on('open', () => ws.send(JSON.stringify({ id: 'hello', type: 'hello' })))
      ws.on('pong', () => { alive = true })
      ws.on('message', raw => {
        alive = true
        let d; try { d = JSON.parse(raw) } catch { return }
        const p = d.payload ?? {}
        if (d.type === 'hello') {   // it answers this one without an id
          // Never hand the key to another device that got this address.
          if (this.uuid && p.deviceUUID !== this.uuid) return ws.terminate()
          clearTimeout(slow)
          ws.send(JSON.stringify({ id: 'register', type: 'register', payload: { ...register, ...(this.key && { 'client-key': this.key }) } }))
          beat = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping() }, 4000)
        } else if (d.id === 'register') {
          if (d.type === 'registered') {
            if (p['client-key'] && p['client-key'] !== this.key) {
              this.key = p['client-key']
              try { if (this.keyFile) writeFileSync(this.keyFile, this.key, { mode: 0o600 }) } catch (e) { this.emit('note', `Could not save the key of the TV: ${e.message}`) }
            }
            ready = true; this.begin(ws)
          } else if (d.type === 'error') { this.emit('note', `The TV said no: ${d.error}`); ws.terminate() }
          else if (p.pairingType) this.set({ link: 'pairing' })
        } else if (this.waiting.has(d.id)) {
          const { yes, no, timer } = this.waiting.get(d.id)
          clearTimeout(timer); this.waiting.delete(d.id)
          d.type === 'error' || p.returnValue === false ? no(new Error(d.error || p.errorText || 'refused')) : yes(p)
        } else if (d.type !== 'error') this.subs.get(d.id)?.(p)
      })
      ws.on('error', () => {})
      ws.on('close', () => {
        clearTimeout(slow); clearInterval(beat)
        for (const { no, timer } of this.waiting.values()) { clearTimeout(timer); no(new Error('gone')) }
        this.waiting.clear(); this.subs.clear()
        this.pointer?.terminate(); this.pointer = this.opening = null
        // Not "on" any more until it answers again.
        if (this.state.link !== 'off') this.set({ link: 'searching', typing: false })
        done(ready)
      })
    })
  }

  begin() {
    this.listen('com.webos.service.tvpower/power/getPowerState', p => {
      if (!p.state) return
      const woke = this.state.link === 'off' && !asleep(p.state)
      this.set({ link: asleep(p.state) ? 'off' : 'on', screen: p.state !== 'Screen Off' })
      if (woke) this.refresh()
      if (!asleep(p.state)) this.waking = 0
    })
    this.listen('audio/getVolume', p => {
      const v = p.volumeStatus ?? p, level = v.volume
      this.set({ volume: Number.isInteger(level) && level >= 0 ? level : null, muted: !!(v.muteStatus ?? v.muted ?? v.mute) })
    })
    this.listen('com.webos.applicationManager/getForegroundAppInfo', p => this.set({ app: p.appId ?? '' }))
    this.listen('com.webos.media/getForegroundAppInfo', p => {
      const m = p.foregroundAppInfo?.find?.(x => x.appId === this.state.app)?.playState
      this.set({ playing: m === 'playing' ? true : m === 'paused' ? false : null })
    })
    this.listen('com.webos.service.ime/registerRemoteKeyboard', p => this.set({ typing: !!p.currentWidget?.focus }))
    // A TV that does not tell its power state is on, since it answers.
    this.request('com.webos.service.tvpower/power/getPowerState').catch(() => this.set({ link: 'on' }))
    this.openPointer().catch(() => {})
    this.refresh()
  }

  listen(uri, then) {
    const id = `s${++this.n}`
    this.subs.set(id, then)
    this.main.send(JSON.stringify({ id, type: 'subscribe', uri: `ssap://${uri}`, payload: {} }))
  }

  request(uri, payload = {}, ms = 4000) {
    return new Promise((yes, no) => {
      if (this.main?.readyState !== WebSocket.OPEN) return no(new Error('gone'))
      const id = `r${++this.n}`
      const timer = setTimeout(() => { this.waiting.delete(id); no(new Error('no answer')) }, ms)
      this.waiting.set(id, { yes, no, timer })
      this.main.send(JSON.stringify({ id, type: 'request', uri: `ssap://${uri}`, payload }))
    })
  }

  async refresh() {
    const [a, i] = await Promise.allSettled([this.request('com.webos.applicationManager/listLaunchPoints'), this.request('tv/getExternalInputList')])
    if (a.value?.launchPoints) {
      const seen = new Set()
      this.apps = a.value.launchPoints.filter(p => p.id && p.title && !/universalqcard/.test(p.id) /* adverts of LG */ && !seen.has(p.id) && seen.add(p.id))
        .map(p => ({ id: String(p.id), title: String(p.title), icon: p.largeIcon || p.icon || '', back: /^#[0-9a-f]{6}$/i.test(p.bgColor) ? p.bgColor : '' }))
    }
    if (i.value?.devices) this.inputs = i.value.devices.map(d => ({ id: String(d.id), title: String(d.label), app: String(d.appId), used: !!d.connected }))
    this.emit('lists')
    // A TV that has just started may not know its apps yet.
    clearTimeout(this.lists)
    if (!this.apps.length && !this.stopped && this.main?.readyState === WebSocket.OPEN) this.lists = setTimeout(() => this.refresh(), this.retry * 2)
  }

  /** An app's own picture. Only pictures the TV listed, and only from the TV. */
  icon(id) {
    const url = this.apps.find(a => a.id === id)?.icon
    if (!url) return Promise.resolve(null)
    const key = url.replace(/^https?:\/\/[^/]+/, '')
    if (!this.icons.has(key)) {
      const got = fetchIcon(url, this.ip).catch(() => null)
      this.icons.set(key, got)
      got.then(x => { if (!x) this.icons.delete(key) })
    }
    return this.icons.get(key)
  }

  // Pointer, scroll and buttons have a connection of their own.
  openPointer() {
    if (this.pointer?.readyState === WebSocket.OPEN) return Promise.resolve(this.pointer)
    return this.opening ??= (async () => {
      const main = this.main, gone = () => this.stopped || this.main !== main || main.readyState !== WebSocket.OPEN
      const { socketPath } = await this.request('com.webos.service.networkinput/getPointerInputSocket')
      if (new URL(socketPath).hostname !== this.ip) throw new Error('not the TV')
      if (gone()) throw new Error('gone')
      const ws = new WebSocket(socketPath, { rejectUnauthorized: false, handshakeTimeout: 2500, perMessageDeflate: false })
      await new Promise((yes, no) => { ws.once('open', yes); ws.once('error', no); ws.once('close', () => no(new Error('gone'))) })
      ws.on('error', () => {})
      if (gone()) { ws.terminate(); throw new Error('gone') }   // the TV left meanwhile: never keep an old line
      ws.on('close', () => { if (this.pointer === ws) this.pointer = null })
      return this.pointer = ws
    })().finally(() => { this.opening = null })
  }

  /** `again`: a key that is held. Those do not wait for the line: they would come after the finger has left. */
  async button(name, again) { if (again && this.pointer?.readyState !== WebSocket.OPEN) return; (await this.openPointer()).send(`type:button\nname:${name}\n\n`) }
  /** For apps that do not say where they are: the arrow keys, one after the other. */
  arrows(steps) {
    const n = Math.min(Math.abs(steps), 24 - (this.pressing ?? 0))
    this.pressing = (this.pressing ?? 0) + n
    for (let i = 0; i < n; i++) this.steps = (this.steps ?? Promise.resolve()).catch(() => {}).then(() => this.button(steps < 0 ? 'LEFT' : 'RIGHT')).then(() => sleep(160)).finally(() => { this.pressing-- })
    return this.steps ?? Promise.resolve()
  }
  async click() { this.flush(true); (await this.openPointer()).send('type:click\n\n') }

  /** Movement is added up while the TV is busy, so it can never fall behind the finger. */
  point(x, y) { this.move.x += x; this.move.y += y; this.flush() }
  scroll(y) { this.roll += y; this.flush() }
  flush(now) {
    if (this.later && !now) return
    clearTimeout(this.later); this.later = null
    const ws = this.pointer
    if (ws?.readyState !== WebSocket.OPEN) {
      this.move = { x: 0, y: 0 }; this.roll = 0
      return void this.openPointer().catch(() => {})
    }
    if (ws.bufferedAmount < 2000 || now) {
      const { x, y } = this.move
      if (x || y) { ws.send(`type:move\ndx:${x}\ndy:${y}\ndown:0\n\n`); this.move = { x: 0, y: 0 } }
      if (this.roll) { ws.send(`type:scroll\ndx:0\ndy:${this.roll}\n\n`); this.roll = 0 }
    }
    this.later = setTimeout(() => { this.later = null; if (this.move.x || this.move.y || this.roll) this.flush() }, 8)
  }

  /** One step at a time. Steps that pile up are dropped, so the volume stops when the finger does. */
  volume(up) {
    if (this.volumes >= 3) return Promise.resolve()
    this.volumes++
    return this.order = this.order.catch(() => {}).then(() => this.request(up ? 'audio/volumeUp' : 'audio/volumeDown')).finally(() => { this.volumes-- })
  }
  /** Straight to a number. While the TV is busy only the newest one counts. */
  level(to) {
    this.wish = to
    return this.setting ??= (async () => { while (this.wish !== undefined) { const v = this.wish; this.wish = undefined; await this.request('audio/setVolume', { volume: v }) } })().finally(() => { this.setting = null; this.wish = undefined })
  }
  mute(on) { return this.request('audio/setMute', { mute: on }) }
  open(id) { return this.request('system.launcher/launch', { id }) }
  close(id) { return this.request('system.launcher/close', { id }) }
  input(id) { return this.request('tv/switchInput', { inputId: id }) }

  /** What changed in the text field: take away the last letters, then add new ones, in order. */
  text(gone, added) {
    return this.words = this.words.catch(() => {}).then(async () => {
      if (gone) await this.request('com.webos.service.ime/deleteCharacters', { count: gone })
      if (added) await this.request('com.webos.service.ime/insertText', { text: added, replace: 0 })
    })
  }
  enter() { return this.words = this.words.catch(() => {}).then(() => this.request('com.webos.service.ime/sendEnterKey')) }

  screen(on) { return this.request(`com.webos.service.tvpower/power/turn${on ? 'On' : 'Off'}Screen`, { standbyMode: 'active' }) }

  async power(on) {
    if (!on) { await this.request('system/turnOff'); this.waking = 0; return }
    if (this.state.link === 'on') return this.state.screen ? undefined : this.screen(true)
    this.waking = Date.now() + 15000
    for (let i = 0; i < 12 && this.state.link !== 'on' && this.waking > Date.now() && !this.stopped; i++) { this.wake(this.macs, this.ip); await sleep(500) }
  }
}

function fetchIcon(url, ip) {
  return new Promise((yes, no) => {
    const u = new URL(url)
    if (u.protocol !== 'https:' || u.hostname !== ip) return no(new Error('not the TV'))
    const req = https.get(u, { rejectUnauthorized: false, timeout: 4000 }, res => {
      const parts = []; let size = 0
      if (res.statusCode !== 200) { res.resume(); return no(new Error('no picture')) }
      res.on('data', c => { if ((size += c.length) > 2e6) req.destroy(new Error('too big')); else parts.push(c) })
      res.on('error', no)
      res.on('end', () => { const data = Buffer.concat(parts), type = kind(data); type ? yes({ data, type }) : no(new Error('no picture')) })
    })
    req.on('timeout', () => req.destroy(new Error('slow'))); req.on('error', no)
  })
}
const kind = b => b.length < 12 ? null : b.readUInt32BE(0) === 0x89504e47 ? 'image/png' : b.readUInt16BE(0) === 0xffd8 ? 'image/jpeg' : b.toString('latin1', 8, 12) === 'WEBP' ? 'image/webp' : null

export const homeNets = () => Object.values(os.networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal)
const everyone = a => { const m = a.netmask.split('.').map(Number); return a.address.split('.').map((n, i) => (n & m[i]) | (~m[i] & 255)).join('.') }

export function wakePacket(mac) {
  const m = Buffer.from(mac.replace(/[^0-9a-f]/gi, ''), 'hex')
  if (m.length !== 6) throw new Error('bad address')
  return Buffer.concat([Buffer.alloc(6, 255), ...Array(16).fill(m)])
}
export function sendWake(macs, ip) {
  const s = dgram.createSocket('udp4')
  s.on('error', () => {})
  s.bind(() => {
    s.setBroadcast(true)
    for (const mac of macs) for (const to of new Set([...homeNets().map(everyone), '255.255.255.255', ip])) s.send(wakePacket(mac), 9, to, () => {})
    setTimeout(() => s.close(), 300)
  })
}

const search = (ms, heard) => new Promise(done => {
  const s = dgram.createSocket('udp4')
  const end = () => { clearTimeout(timer); try { s.close() } catch {} done() }
  const timer = setTimeout(end, ms)
  s.on('error', end)
  s.on('message', (m, from) => { if (heard(m.toString(), from.address)) end() })
  s.bind(() => {
    const ask = Buffer.from('M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 1\r\nST: urn:lge-com:service:webos-second-screen:1\r\n\r\n')
    for (let i = 0; i < 2; i++) s.send(ask, 1900, '239.255.255.250', () => {})
  })
})
/** Asks the network which device is the TV with this ID. */
export async function findTV(uuid, ms = 2500) {
  let ip = null
  if (uuid) await search(ms, (text, from) => { if (text.includes(uuid)) return ip = from })
  return ip
}
/** Every webOS TV that answers. */
export async function findAll(ms = 2500) {
  const all = new Map()
  await search(ms, (text, ip) => { all.set(ip, readTV(text, ip)) })
  return [...all.values()]
}
export const readTV = (text, ip) => {
  let name = /^DLNADeviceName\.lge\.com:\s*(.+)$/im.exec(text)?.[1].trim() ?? 'webOS TV'
  try { name = decodeURIComponent(name) } catch { /* as it is */ }
  return { ip, name, uuid: /uuid:([0-9a-f-]{36})/i.exec(text)?.[1] ?? '' }
}
