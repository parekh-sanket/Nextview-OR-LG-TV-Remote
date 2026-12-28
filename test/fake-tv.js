// A pretend TV: the same conversation as the real one, and it writes down what it was told.
import https from 'node:https'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { WebSocketServer } from 'ws'

const dir = mkdtempSync(join(tmpdir(), 'tv-'))
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=tv', '-keyout', join(dir, 'k'), '-out', join(dir, 'c')], { stdio: 'ignore' })
const tls = { key: readFileSync(join(dir, 'k')), cert: readFileSync(join(dir, 'c')) }
rmSync(dir, { recursive: true })

const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0) } return ~c >>> 0 }
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o }
function png([r, g, b]) {
  const n = 80, h = Buffer.alloc(13); h.writeUInt32BE(n); h.writeUInt32BE(n, 4); h[8] = 8; h[9] = 2
  const row = Buffer.concat([Buffer.from([0]), ...Array(n).fill(Buffer.from([r, g, b]))])
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(Buffer.concat(Array(n).fill(row)))), chunk('IEND', Buffer.alloc(0))])
}
const list = [['youtube.leanback.v4', 'YouTube', '#d02020'], ['netflix', 'Netflix', '#141414'], ['hotstar', 'JioHotstar', '#0a1a4a'], ['amazon', 'Prime Video', '#0f79af'], ['com.zee5', 'ZEE5', '#4b1a6a'], ['com.apple.appletv', 'Apple TV', '#222222'], ['lgchannels', 'LG Channels', '#a01040'], ['browser', 'Web Browser', '#305090'], ['player', 'Media Player', '#206050'], ['gaming', 'LG Gaming Portal', '#402060'], ['home', 'Home Dashboard', '#606060'], ['broken', 'No Picture With A Long Name', '#333333']]

export class FakeTV {
  constructor({ uuid = 'fake-tv', slow = 0, prompt = false, deny = [] } = {}) {
    Object.assign(this, { uuid, slow, prompt, deny, log: [], pointer: [], volume: 8, muted: false, app: 'com.webos.app.home', power: 'Active', typing: false, text: '', live: new Set(), port: 0, keys: [] })
  }
  async start(port = this.port) {
    this.server = https.createServer(tls, (q, r) => {
      const i = list.findIndex(a => q.url === `/icon/${a[0]}.png`)
      if (i < 0 || list[i][0] === 'broken') { r.writeHead(404); return r.end() }
      r.writeHead(200, { 'Content-Type': 'image/png' }); r.end(png(list[i][2].match(/\w\w/g).map(h => parseInt(h, 16))))
    })
    this.wss = new WebSocketServer({ server: this.server })
    this.wss.on('connection', (ws, q) => q.url === '/pointer' ? ws.on('message', m => this.pointer.push(String(m))) : this.talk(ws))
    await new Promise(r => this.server.listen(port, '127.0.0.1', r))
    this.port = this.server.address().port
    return this
  }
  async stop() { for (const c of this.wss.clients) c.terminate(); this.live.clear(); await new Promise(r => { this.server.close(r); this.server.closeAllConnections() }) }
  values = {
    'com.webos.service.tvpower/power/getPowerState': () => ({ state: this.power }),
    'audio/getVolume': () => ({ volumeStatus: { volume: this.volume, muteStatus: this.muted } }),
    'com.webos.applicationManager/getForegroundAppInfo': () => ({ appId: this.app }),
    'com.webos.media/getForegroundAppInfo': () => ({ foregroundAppInfo: [{ appId: this.app, playState: this.play ?? 'playing' }] }),
    'com.webos.service.ime/registerRemoteKeyboard': () => ({ currentWidget: { focus: this.typing } }),
    'com.webos.applicationManager/listLaunchPoints': () => ({ launchPoints: list.map(([id, title, bgColor]) => ({ id, title, bgColor, icon: `https://127.0.0.1:${this.port}/icon/${id}.png` })) }),
    'tv/getExternalInputList': () => ({ devices: ['HDMI_1', 'HDMI_2', 'HDMI_3', 'AV_1'].map((id, i) => ({ id, label: id.replace('_1', ' 1').replace('_', ' '), connected: i === 0, appId: `input.${id}` })) }),
    'com.webos.service.networkinput/getPointerInputSocket': () => ({ socketPath: `wss://127.0.0.1:${this.port}/pointer` }),
  }
  change(what) { Object.assign(this, what); for (const { ws, id, uri } of this.live) ws.send(JSON.stringify({ id, type: 'response', payload: { returnValue: true, ...this.values[uri]() } })) }
  talk(ws) {
    ws.on('close', () => { for (const l of this.live) if (l.ws === ws) this.live.delete(l) })
    ws.on('message', async raw => {
      const m = JSON.parse(raw), say = (type, payload, error) => ws.send(JSON.stringify({ id: m.id, type, payload, error }))
      if (m.type === 'hello') return ws.send(JSON.stringify({ type: 'hello', payload: { deviceUUID: this.uuid } }))   // like the real one: without an id
      if (m.type === 'register') {
        this.keys.push(m.payload['client-key'])
        if (m.payload['client-key'] !== 'key1') { say('response', { pairingType: 'PROMPT', returnValue: true }); if (this.prompt) await new Promise(r => { this.allow = r }) }
        return say('registered', { 'client-key': 'key1' })
      }
      const uri = m.uri.slice(7), p = m.payload
      if (this.slow) await new Promise(r => setTimeout(r, this.slow))
      if (this.deny.includes(uri)) return say('error', {}, '401 insufficient permissions')
      if (m.type === 'subscribe') this.live.add({ ws, id: m.id, uri })
      if (this.values[uri]) return say('response', { returnValue: true, ...this.values[uri]() })
      this.log.push([uri, p]); say('response', { returnValue: true })
      if (uri === 'audio/volumeUp') this.change({ volume: this.volume + 1 })
      if (uri === 'audio/volumeDown') this.change({ volume: Math.max(0, this.volume - 1) })
      if (uri === 'audio/setMute') this.change({ muted: p.mute })
      if (uri === 'system.launcher/launch') this.change({ app: p.id })
      if (uri === 'tv/switchInput') this.change({ app: `input.${p.inputId}` })
      if (uri.endsWith('insertText')) this.text += p.text
      if (uri.endsWith('deleteCharacters')) this.text = [...this.text].slice(0, -p.count).join('')
      if (uri.endsWith('turnOffScreen')) this.change({ power: 'Screen Off' })
      if (uri.endsWith('turnOnScreen')) this.change({ power: 'Active' })
      if (uri === 'system/turnOff') this.change({ power: 'Active Standby' })
    })
  }
}
