// What the home keeps at hand: favourites, videos that were not finished, and the apps used last.
import { isVideo } from './search.js'

const texts = x => String(x ?? '').slice(0, 200)
export class Shelf {
  /** `kept`: what was written down before. `save` writes it, `tell` shows it on the phones. */
  constructor({ kept = {}, save, tell, now = Date.now }) {
    const list = (x, ok) => (Array.isArray(x) ? x.filter(ok) : []), video = v => v && isVideo(v.id)
    Object.assign(this, { save, tell, now, savedAt: 0, unsaved: false, last: '' })
    this.apps = list(kept.apps, a => typeof a === 'string'); this.recent = list(kept.recent, a => typeof a === 'string')
    this.videos = list(kept.videos, video); this.watched = list(kept.watched, v => video(v) && v.time >= 0 && v.duration > 0)
  }
  get all() { const { apps, videos, watched, recent } = this; return { apps, videos, watched, recent } }
  keep() { this.unsaved = false; this.savedAt = this.now(); this.save() }
  change() { this.keep(); this.tell() }

  /** An app is on the screen of the TV. Once each time: one that was closed must not come back by itself. */
  opened(id, listed) {
    if (id === this.last) return
    this.last = id
    if (!listed || this.recent[0] === id) return
    this.recent = [id, ...this.recent.filter(a => a !== id)].slice(0, 12); this.change()
  }
  closed(id) { this.recent = this.recent.filter(a => a !== id); this.change() }

  /** Asked every second. The place is written down once a minute, and when the video stops: the memory of a TV wears out. */
  watching(v) {
    if (!v || v.ad || !isVideo(v.id)) return void (this.unsaved && this.keep())
    if (v.duration < 120) return
    const old = this.watched.find(w => w.id === v.id), left = v.duration - v.time
    if (left < Math.max(15, v.duration * .03)) { if (old) this.forget(v.id); return }   // seen to the end
    if (v.time < 30) return
    const news = !old || this.watched[0] !== old || (v.title && v.title !== old.title), moved = !old || Math.abs(old.time - v.time) >= 1
    if (!news && !moved) return void (this.unsaved && !v.playing && this.keep())
    this.watched = [{ id: v.id, title: texts(v.title || old?.title), by: texts(v.by || old?.by), time: Math.floor(v.time), duration: Math.floor(v.duration) }, ...this.watched.filter(w => w.id !== v.id)].slice(0, 20)
    this.unsaved = true
    if (news) this.change(); else if (this.now() - this.savedAt > 60000) this.keep()
  }
  forget(id) { this.watched = this.watched.filter(w => w.id !== id); this.change() }

  app(id, on) { this.apps = this.apps.filter(a => a !== id); if (on) this.apps = [...this.apps, id].slice(-24); this.change() }
  video(v, on) { const at = this.videos.findIndex(x => x.id === v.id), one = { id: v.id, title: texts(v.title), by: texts(v.by) }; if (on && at >= 0) this.videos[at] = one; else this.videos = on ? [one, ...this.videos].slice(0, 24) : this.videos.filter(x => x.id !== v.id); this.change() }
}

/** The most the volume may be at this moment, or null. `zone`: minutes from UTC, told by a phone, since a TV may not know where it is. It ends at 6 in the morning. */
export function quiet({ most = 0, from = 22, zone = 0 } = {}, now = Date.now()) {
  const minute = (((Math.floor(now / 60000) + zone) % 1440) + 1440) % 1440
  return most && (minute >= from * 60 || minute < 360) ? most : null
}
