import test from 'node:test'
import http from 'node:http'
import WebSocket from 'ws'
import { demo } from './demo.js'

export const until = async (f, ms = 4000) => { const t = Date.now(); while (!await f()) { if (Date.now() - t > ms) throw new Error(`never: ${f}`); await new Promise(r => setTimeout(r, 10)) } }
export const pin = (port, value, head = {}) => new Promise((yes, no) => {
  const r = http.request({ port, host: '127.0.0.1', path: '/login', method: 'POST', headers: { 'Content-Type': 'application/json', Origin: `http://127.0.0.1:${port}`, ...head } }, x => { x.resume(); yes({ code: x.statusCode, cookie: x.headers['set-cookie']?.[0].split(';')[0] }) })
  r.on('error', no); r.end(JSON.stringify({ pin: value }))
})
export const get = (port, path, headers = {}) => new Promise((yes, no) => http.get({ port, host: '127.0.0.1', path, headers }, r => { let b = ''; r.on('data', d => { b += d }); r.on('end', () => yes({ code: r.statusCode, body: b, head: r.headers })) }).on('error', no))
export async function phone(d) {
  const { cookie } = await pin(d.port, '1234'), ws = new WebSocket(`ws://127.0.0.1:${d.port}/live`, { headers: { cookie, origin: `http://127.0.0.1:${d.port}` } })
  const p = { cookie, ws, got: [], state: {}, send: m => ws.send(typeof m === 'string' ? m : JSON.stringify(m)) }
  ws.on('message', m => { const x = JSON.parse(m); p.got.push(x); if (x.k === 'state') p.state = x })
  await until(() => p.state.link === 'on'); return p
}
export const run = (name, fake, f) => test(name, async () => { const d = await demo({ port: 0, fake }); try { await f(d, await phone(d)) } finally { await d.end() } })

