// Finding YouTube videos: names without a key, searching with a free key of Google.
const text = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const plain = s => String(s ?? '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, e) => {
  if (e[0] !== '#') return text[e.toLowerCase()] ?? all
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all
})
export const isVideo = id => typeof id === 'string' && /^[\w-]{11}$/.test(id)
/** The video in a link, or nothing. */
export function linked(q) {
  const u = /https?:\/\/\S+/.exec(q)?.[0]
  if (!u || !URL.canParse(u)) return null
  const { hostname, pathname, searchParams } = new URL(u)
  const id = /(^|\.)youtu\.be$/.test(hostname) ? pathname.slice(1).split('/')[0] : /(^|\.)youtube\.com$/.test(hostname) ? searchParams.get('v') ?? /^\/(?:shorts|live|embed)\/([^/]+)/.exec(pathname)?.[1] : null
  return isVideo(id) ? id : null
}
export const long = iso => { const [, d = 0, h = 0, m = 0, s = 0] = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso ?? '') ?? []; return d * 86400 + h * 3600 + m * 60 + +s }

export class Search {
  constructor({ key = '', api = 'https://www.googleapis.com/youtube/v3', site = 'https://www.youtube.com' } = {}) { Object.assign(this, { key, api, site, names: new Map(), found: new Map() }) }
  async ask(path, params, key = this.key) {
    // The key goes along unseen, not in the address.
    const r = await fetch(`${this.api}/${path}?${new URLSearchParams(params)}`, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(8000) })
    if (r.ok) return r.json()
    const why = JSON.stringify(await r.json().catch(() => ''))
    throw new Error(/quota/i.test(why) ? 'full' : r.status === 400 || r.status === 401 || r.status === 403 ? 'key' : 'net')
  }
  /** Tries a key before it is kept. */
  async tryKey(key) { await this.ask('videos', { part: 'id', id: 'dQw4w9WgXcQ' }, key); this.key = key }
  async name(id) {
    if (!this.names.has(id)) {
      if (this.names.size > 300) this.names.clear()
      const got = fetch(`${this.site}/oembed?${new URLSearchParams({ format: 'json', url: `https://www.youtube.com/watch?v=${id}` })}`, { signal: AbortSignal.timeout(6000) })
        .then(r => { if (!r.ok) throw new Error('no name'); return r.json() }).then(x => ({ title: String(x.title ?? ''), by: String(x.author_name ?? '') }))
      this.names.set(id, got); got.catch(() => this.names.delete(id))
    }
    return this.names.get(id)
  }
  async find(q) {
    q = q.trim().slice(0, 200)
    if (!q) return []
    const id = linked(q)
    if (id) return [{ id, length: 0, live: false, ...await this.name(id).catch(() => ({ title: 'This video', by: '' })) }]
    if (!this.key) throw new Error('nokey')
    const k = q.toLowerCase(), old = this.found.get(k)
    if (old && Date.now() - old.at < 6 * 3600000) return old.list          // the same words again cost nothing
    const s = await this.ask('search', { part: 'snippet', type: 'video', maxResults: 20, q, regionCode: 'IN' })
    const items = (s.items ?? []).filter(i => isVideo(i.id?.videoId))
    const more = items.length ? await this.ask('videos', { part: 'contentDetails', id: items.map(i => i.id.videoId).join() }).catch(() => ({})) : {}
    const lengths = new Map((more.items ?? []).map(i => [i.id, long(i.contentDetails?.duration)]))
    const list = items.map(i => ({ id: i.id.videoId, title: plain(i.snippet.title), by: plain(i.snippet.channelTitle), live: i.snippet.liveBroadcastContent === 'live', length: lengths.get(i.id.videoId) ?? 0 }))
    if (this.found.size > 100) this.found.clear()
    this.found.set(k, { at: Date.now(), list }); return list
  }
}
