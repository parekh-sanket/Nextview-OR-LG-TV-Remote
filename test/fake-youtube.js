// A pretend YouTube, with the same conversation as the real one.
import http from 'node:http'
import { createHash } from 'node:crypto'
const wrap = list => { const t = JSON.stringify(list); return `${t.length}\n${t}` }
export class FakeYouTube {
  screen = 'screen1'; token = 'token1'; log = []; streams = new Set(); n = 0; video = { videoId: 'abcdefghij0', currentTime: '100', duration: '600', state: '1' }; tokens = 0; kept = []; sponsors = {}; sponsorAsked = []
  async start() {
    this.server = http.createServer((q, r) => {
      const u = new URL(q.url, 'http://x'), a = u.searchParams; let body = ''
      q.on('data', d => { body += d }); q.on('end', () => {
        const b = new URLSearchParams(body)
        if (u.pathname.endsWith('get_lounge_token_batch')) { this.tokens++; return r.end(JSON.stringify({ screens: [{ screenId: b.get('screen_ids'), loungeToken: this.token }] })) }
        if (u.pathname.includes('/skipSegments/')) {   // answers for all videos whose scrambled name starts like this
          const start = u.pathname.split('/').pop(); this.sponsorAsked.push(q.url)
          const list = Object.entries(this.sponsors).filter(([id]) => createHash('sha256').update(id).digest('hex').startsWith(start)).map(([videoID, parts]) => ({ videoID, segments: parts.map(segment => ({ segment, category: 'sponsor', actionType: 'skip' })) }))
          r.writeHead(list.length ? 200 : 404, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(list))
        }
        if (u.pathname.endsWith('/oembed')) { r.setHeader('Content-Type', 'application/json'); return r.end(JSON.stringify({ title: `Video ${new URL(a.get('url')).searchParams.get('v')}`, author_name: 'Somebody' })) }
        if (u.pathname.includes('/data/')) {
          this.asked = (this.asked ?? 0) + 1; r.setHeader('Content-Type', 'application/json')
          if (q.headers['x-goog-api-key'] !== 'good-key-good-key-good') { r.writeHead(400); return r.end('{"error":{"message":"API key not valid"}}') }
          if (a.get('q') === 'full') { r.writeHead(403); return r.end('{"error":{"errors":[{"reason":"quotaExceeded"}]}}') }
          const ids = Array.from({ length: 12 }, (_, i) => `video${String(i).padStart(6, '0')}`)
          return r.end(JSON.stringify(u.pathname.endsWith('/search') ? { items: a.get('q') === 'none' ? [] : ids.map((videoId, i) => ({ id: { videoId }, snippet: { title: i ? `Song number ${i} with quite a long name that goes on and on for two lines` : 'Tom &amp; Jerry &#39;live&#39; <b>', channelTitle: 'T-Series', liveBroadcastContent: i === 2 ? 'live' : 'none' } })) } : { items: ids.map(id => ({ id, contentDetails: { duration: 'PT1H2M3S' } })) }))
        }
        if ((b.get('loungeIdToken') ?? a.get('loungeIdToken')) !== this.token) { r.writeHead(401); return r.end('Expired') }
        if (a.get('RID') === '1') this.kept = []
        if (a.get('RID') === '1') return r.end(wrap([[0, ['c', 'sid1', '', 8]], [1, ['S', 'gid1']]]))
        if (a.get('SID') !== 'sid1' || a.get('gsessionid') !== 'gid1') { r.writeHead(400); return r.end('Unknown SID') }
        if (a.get('RID') === 'rpc') { r.writeHead(200); r.flushHeaders(); this.streams.add(r); for (const k of this.kept.splice(0)) r.write(k); return r.on('close', () => this.streams.delete(r)) }
        const what = b.get('req0__sc'); this.log.push([what, Object.fromEntries(b), a.get('RID')]); r.end(wrap([]))
        if (what === 'seekTo') this.video.currentTime = b.get('req0_newTime')
        if (what === 'play') this.video.state = '1'
        if (what === 'pause') this.video.state = '2'
        if (what === 'skipAd') this.video.state = '1'
        if (what === 'setPlaylist') this.video = { videoId: b.get('req0_videoId'), currentTime: this.deaf ? '0' : b.get('req0_currentTime') ?? '0', duration: this.long ?? '300', state: '1' }
        this.say(what === 'getNowPlaying' || what === 'setPlaylist' ? 'nowPlaying' : 'onStateChange', this.video)
      })
    })
    await new Promise(r => this.server.listen(0, '127.0.0.1', r)); this.api = `http://127.0.0.1:${this.server.address().port}/api/lounge`; return this
  }
  // In pieces, and with letters that are more than one byte: a network does that too.
  say(name, data) { const b = Buffer.from(wrap([[++this.n + 1, [name, { ...data, title: 'ગુજરાતી 😀' }]]])), cut = Math.floor(b.length / 2) + 1; if (!this.streams.size) this.kept.push(b); for (const s of this.streams) s.line = (s.line ?? Promise.resolve()).then(async () => { s.write(b.subarray(0, cut)); await new Promise(r => setTimeout(r, 5)); s.write(b.subarray(cut)) }) }
  drop() { for (const s of this.streams) s.destroy() }
  async stop() { this.drop(); await new Promise(r => { this.server.close(r); this.server.closeAllConnections() }) }
}
