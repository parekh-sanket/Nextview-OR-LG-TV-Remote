// Developer Mode ends after 1000 hours, and then the TV removes this app. Its own button "Extend Session Time" makes it 1000 again.
// This presses the same button at LG, once a day.
import { readFileSync } from 'node:fs'

export class Lease {
  constructor({ file = '/var/luna/preferences/devmode_enabled', site = 'https://developer.lge.com/secure', now = Date.now, log = () => {}, changed = () => {} } = {}) { Object.assign(this, { file, site, now, log, changed, until: 0, asked: 0, done: 0 }) }
  async ask(what) {
    const token = readFileSync(this.file, 'utf8').trim()
    if (!/^[0-9a-zA-Z]{20,200}$/.test(token)) throw new Error('no session')
    const r = await fetch(`${this.site}/${what}DevModeSession.dev?sessionToken=${token}`, { signal: AbortSignal.timeout(15000) })
    const x = await r.json()
    if (!r.ok || x.result !== 'success') throw new Error(`LG says ${String(x.errorCode ?? r.status).slice(0, 20)}`)
    return String(x.errorMsg ?? '')
  }
  /** Call it often: it does something once a day, or after an hour when it did not work. */
  async check() {
    const t = this.now()
    if (this.busy || t - this.done < 24 * 3600000 || t - this.asked < 3600000) return
    this.busy = true; this.asked = t
    try {
      await this.ask('Reset')
      // Not what it says, but what is really left.
      const [, h, m] = /^(\d+):(\d+)/.exec(await this.ask('Check')) ?? []
      if (h === undefined) throw new Error('time not understood')
      this.until = t + (h * 60 + +m) * 60000
      if (h < 990) throw new Error(`only ${h} hours left`)
      this.done = t; this.log(`extended: ${h} hours`)
    } catch (e) { this.log(`not extended: ${e.message}`) } finally { this.busy = false; this.changed() }
  }
}
