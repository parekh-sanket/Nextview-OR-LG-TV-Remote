// The Node on the TV is from 2021. This gives it what the remote uses and it does not have.
import http from 'node:http'
import https from 'node:https'
import crypto from 'node:crypto'

globalThis.onTheTV = true   // the app starts the remote itself, not server.js

const later = (o, name, value) => { if (!(name in o)) Object.defineProperty(o, name, { value, writable: true, configurable: true }) }
later(crypto, 'randomUUID', () => { const h = crypto.randomBytes(16); h[6] = h[6] & 15 | 64; h[8] = h[8] & 63 | 128; return h.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') })
later(URL, 'canParse', u => { try { return !!new URL(u) } catch { return false } })
later(Array.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i] })
later(http.Server.prototype, 'closeAllConnections', () => {})

if (!globalThis.AbortController) {
  class Signal {
    constructor() { this.aborted = false; this.calls = new Set() }
    stop(reason) { if (this.aborted) return; this.aborted = true; this.reason = reason ?? new Error('aborted'); for (const f of [...this.calls]) f(this.reason); this.calls.clear() }
    /** Calls back when it stops; gives a function to forget that. */
    on(f) { if (this.aborted) { f(this.reason); return () => {} } this.calls.add(f); return () => this.calls.delete(f) }
  }
  globalThis.AbortController = class { constructor() { this.signal = new Signal() } abort(reason) { this.signal.stop(reason) } }
  globalThis.AbortSignal = {
    timeout(ms) { const s = new Signal(); setTimeout(() => s.stop(new Error('timeout')), ms).unref(); return s },
    // Lets go of the others once one has stopped, or when the request that used it is over.
    any(list) { const s = new Signal(), off = list.map(x => x.on(r => { s.stop(r); s.free() })); s.free = () => off.forEach(f => f && f()); return s },
  }
}

if (!globalThis.fetch) globalThis.fetch = function fetch(url, { method = 'GET', headers = {}, body, signal, redirect = 'follow' } = {}, hops = 0) {
  return new Promise((yes, no) => {
    const u = new URL(url), data = body === undefined ? null : Buffer.from(String(body))
    const req = (u.protocol === 'https:' ? https : http).request(u, { method, headers: { Accept: '*/*', ...data && { 'Content-Type': body instanceof URLSearchParams ? 'application/x-www-form-urlencoded;charset=UTF-8' : 'text/plain;charset=UTF-8', 'Content-Length': data.length }, ...headers } })
    let res, over = false
    const off = signal?.on(why => { over = true; no(why); res?.destroy(why); req.destroy(why) })
    const done = () => { off?.(); signal?.free?.() }
    req.on('error', e => { done(); no(e) })
    req.on('response', r => {
      res = r
      r.on('error', () => {}); r.on('close', done); r.on('end', done)
      if (over) return r.destroy()
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
        r.resume()
        if (redirect === 'error' || method !== 'GET' || hops > 4) return no(new Error('sent elsewhere'))
        return fetch(new URL(r.headers.location, u).href, { method, headers, signal, redirect }, hops + 1).then(yes, no)
      }
      const text = async () => { const parts = []; for await (const p of r) parts.push(p); if (r.aborted) throw new Error('cut off'); return Buffer.concat(parts).toString('utf8') }
      yes({ status: r.statusCode, ok: r.statusCode >= 200 && r.statusCode < 300, headers: { get: n => { const v = r.headers[n.toLowerCase()]; return v === undefined ? null : String(v) } }, body: r, text, json: async () => JSON.parse(await text()) })
    })
    req.end(data ?? undefined)
  })
}
