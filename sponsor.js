// Where a video advertises something itself: SponsorBlock, a free list that people fill in. https://sponsor.ajay.app
import { createHash } from 'node:crypto'

export class Sponsor {
  constructor({ api = 'https://sponsor.ajay.app/api' } = {}) { Object.assign(this, { api, known: new Map(), used: new Set(), id: '' }) }
  /** Only the first 4 letters of a scrambled name go out, and many videos come back: nobody there learns what is watched. */
  parts(id) {
    if (!this.known.has(id)) {
      if (this.known.size > 200) this.known.clear()
      const start = createHash('sha256').update(id).digest('hex').slice(0, 4), one = { list: [] }
      this.known.set(id, one)
      fetch(`${this.api}/skipSegments/${start}?${new URLSearchParams({ categories: '["sponsor"]', actionTypes: '["skip"]' })}`, { signal: AbortSignal.timeout(8000) })
        .then(r => { if (r.status === 404) return []; if (!r.ok) throw new Error('no answer'); return r.json() })
        .then(all => { one.list = ((Array.isArray(all) ? all : []).find(v => v?.videoID === id)?.segments ?? []).map(s => s?.segment ?? []).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && b - a >= 2) })
        .catch(() => { setTimeout(() => this.known.delete(id), 60000).unref() })   // asked again later
    }
    return this.known.get(id).list
  }
  /** Where to go on, if this moment is in such a part. Each part only once: whoever goes back wants to see it. */
  over(v) {
    if (v.id !== this.id) { this.id = v.id; this.used.clear() }
    if (!v.playing || v.ad) return null
    const part = this.parts(v.id).find(([a, b]) => v.time >= a - .2 && v.time < b - 1.5 && !this.used.has(a))
    if (!part || (part[0] < 1 && part[1] > v.duration - 2)) return null   // the whole video: leave it
    this.used.add(part[0]); return part[1]
  }
}
