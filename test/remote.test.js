import { Script } from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { request } from 'node:http'
import { gunzipSync } from 'node:zlib'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import { demo } from './demo.js'
import { get, phone, pin, run, until } from './help.js'
import { FakeTV } from './fake-tv.js'
import { TV, wakePacket } from '../tv.js'
import { atHome, forOlder, ourName, serve } from '../server.js'

run('buttons, clicks and movement arrive, and nothing is lost', {}, async (d, p) => {
  for (const n of ['UP', 'ENTER', 'BACK', 'HOME', 'PLAY']) p.send({ k: 'button', n })
  await until(() => d.box.pointer.length === 5)
  assert.deepEqual(d.box.pointer.map(m => /name:(\w+)/.exec(m)[1]), ['UP', 'ENTER', 'BACK', 'HOME', 'PLAY'])
  d.box.pointer = []
  for (let i = 0; i < 500; i++) p.send({ k: 'move', x: 3, y: -2 })
  const sum = () => d.box.pointer.reduce((s, m) => { const [, x, y] = /dx:(-?\d+)\ndy:(-?\d+)/.exec(m); return [s[0] + +x, s[1] + +y] }, [0, 0])
  await until(() => sum()[0] === 1500); assert.equal(sum()[1], -1000)
  assert.ok(d.box.pointer.length < 500, 'movement is joined while busy')
  d.box.pointer = []; p.send({ k: 'move', x: 7, y: 0 }); p.send({ k: 'click' })
  await until(() => d.box.pointer.some(m => m.startsWith('type:click')))
  assert.match(d.box.pointer[0], /type:move/, 'the pointer is there before the click')
})
run('the volume steps, tells every phone, and does not run on', { slow: 40 }, async (d, p) => {
  const q = await phone(d)
  for (let i = 0; i < 30; i++) p.send({ k: 'volume', up: true })
  await new Promise(r => setTimeout(r, 700))
  assert.equal(d.box.volume, 11, '3 waiting at most')
  assert.equal(p.state.volume, 11); assert.equal(q.state.volume, 11)
  p.send({ k: 'mute', on: true }); await until(() => q.state.muted)
})
run('apps, inputs and pictures', {}, async (d, p) => {
  await until(() => p.got.some(m => m.k === 'lists' && m.apps.length))
  const l = p.got.findLast(m => m.k === 'lists'); assert.equal(l.inputs.length, 4); assert.equal(typeof l.apps[0].icon, 'boolean')
  p.send({ k: 'app', id: 'netflix' }); await until(() => p.state.app === 'netflix')
  p.send({ k: 'app', id: 'com.not.there' }); p.send({ k: 'input', id: 'HDMI_2' }); await until(() => p.state.app === 'input.HDMI_2')
  assert.equal(d.box.log.length, 2, 'an unknown app is not passed on')
  assert.equal((await get(d.port, '/icon/netflix', { cookie: p.cookie })).code, 200)
  assert.equal((await get(d.port, '/icon/broken', { cookie: p.cookie })).code, 404)
  assert.equal((await get(d.port, '/icon/netflix')).code, 401)
})
run('typing arrives in order, with corrections and other letters', { slow: 15 }, async (d, p) => {
  for (const [gone, add] of [[0, 'kab'], [0, 'hi '], [2, 'i khushi'], [0, ' ગુજરાતી'], [0, ' 😀'], [1, '!']]) p.send({ k: 'text', gone, add })
  p.send({ k: 'enter' })
  await until(() => d.box.log.some(([u]) => u.endsWith('sendEnterKey')))
  assert.equal(d.box.text, 'kabhi khushi ગુજરાતી !'); assert.ok(d.box.log.at(-1)[0].endsWith('sendEnterKey'))
})
run('off, on again, screen off', {}, async (d, p) => {
  p.send({ k: 'screen', on: false }); await until(() => p.state.screen === false); assert.equal(p.state.link, 'on')
  p.send({ k: 'power', on: true }); await until(() => p.state.screen)
  p.send({ k: 'power', on: false }); await until(() => p.state.link === 'off')
  p.send({ k: 'power', on: true }); await until(() => p.state.link === 'on')
})
run('it finds its way back when the TV goes away', {}, async (d, p) => {
  const port = d.box.port
  await d.box.stop(); await until(() => p.state.link === 'off')
  p.send({ k: 'button', n: 'UP' }); await until(() => p.got.some(m => m.k === 'error'))
  await d.box.start(port); await until(() => p.state.link === 'on')
  p.send({ k: 'button', n: 'DOWN' }); await until(() => d.box.pointer.some(m => m.includes('DOWN')))
})
run('the pointer connection alone breaking is repaired', {}, async (d, p) => {
  p.send({ k: 'button', n: 'UP' }); await until(() => d.box.pointer.length === 1)
  d.tv.pointer.terminate(); await until(() => !d.tv.pointer)
  p.send({ k: 'button', n: 'DOWN' }); await until(() => d.box.pointer.length === 2)
})
run('rubbish from a phone changes nothing', {}, async (d, p) => {
  for (const m of ['', 'x', 'null', '1', '[]', '{}', '{"k":"button","n":"POWER"}', '{"k":"button","n":"UP\\nname:X"}', '{"k":"move","x":"a","y":null}', '{"k":"scroll","y":1e999}', '{"k":"text","gone":"x"}', '{"k":"app","id":{}}', '{"k":"timer","min":-5}', '{"k":"__proto__"}']) p.send(m)
  p.send({ k: 'button', n: 'UP' }); await until(() => d.box.pointer.length > 0)
  await new Promise(r => setTimeout(r, 60)); assert.equal(d.box.pointer.length, 1); assert.equal(d.box.log.length, 0); assert.equal(p.state.timer, 0)
})
run('a feature the TV refuses is said, and the rest works', { deny: ['com.webos.service.ime/registerRemoteKeyboard', 'com.webos.service.tvpower/power/turnOffScreen'] }, async (d, p) => {
  p.send({ k: 'screen', on: false }); await until(() => p.got.some(m => m.k === 'error' && m.for === 'screen'))
  p.send({ k: 'button', n: 'UP' }); await until(() => d.box.pointer.length === 1)
})

test('sleep timer: goes off in time, can be stopped, and not hours late', async () => {
  const d = await demo({ port: 0 }); d.server.shut()
  let t = 1e12; const config = { pin: '1234', phones: [] }, server = serve({ tv: d.tv, config, now: () => t })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const e = { ...d, port: server.address().port }, p = await phone(e), offs = () => d.box.log.filter(([u]) => u === 'system/turnOff').length
  const set = async min => { p.send({ k: 'timer', min }); await until(() => p.state.timer === (min ? t + min * 60000 : 0)) }
  await set(30); t += 29 * 60000; server.check(); assert.equal(offs(), 0)
  await set(0); t += 5 * 60000; server.check(); assert.equal(offs(), 0)
  await set(30); t += 5 * 3600000; server.check(); await until(() => p.state.timer === 0); assert.equal(offs(), 0, 'too late')
  await set(30); t += 30 * 60000 + 500; server.check(); await until(() => offs() === 1)
  server.shut(); await d.end()
})
test('PIN: needed, limited, and only from this page', async () => {
  const d = await demo({ port: 0 })
  const live = head => new Promise(r => { const w = new WebSocket(`ws://127.0.0.1:${d.port}/live`, { headers: head }); w.on('close', r); w.on('error', () => r('refused')) })
  assert.equal(await live({ origin: `http://127.0.0.1:${d.port}` }), 4401)
  assert.equal((await pin(d.port, '1234', { Origin: 'http://evil.example' })).code, 403)
  assert.equal((await pin(d.port, '1234', { 'Content-Type': 'text/plain' })).code, 403)
  const { cookie, code } = await pin(d.port, '1234'); assert.equal(code, 204)
  assert.equal(await live({ cookie, origin: 'http://evil.example' }), 'refused')
  assert.ok(!JSON.stringify(d.config).includes(cookie.slice(7)), 'the token itself is not stored')
  for (let i = 0; i < 5; i++) assert.equal((await pin(d.port, '0000')).code, 401)
  assert.equal((await pin(d.port, '1234')).code, 429)
  assert.equal((await get(d.port, '/', { Host: 'evil.example' })).code, 403)
  for (const x of ['/../config.json', '/config.json', '/.tv-client-key', '/%2e%2e/config.json', '/icon/%']) assert.notEqual((await get(d.port, x)).code, 200, x)
  const page = await get(d.port, '/'); assert.equal(page.code, 200); assert.equal((await get(d.port, '/', { 'if-none-match': page.head.etag })).code, 304)
  // The phone shows the page it kept, without waiting for the TV, and hears when there is another one.
  assert.match(page.head['cache-control'], /max-age=31536000/); assert.equal(page.head.date, undefined)
  await d.end()
})
test('colours for older phones: nothing is left that they do not know', async () => {
  assert.equal(forOlder('a: linear-gradient(light-dark(#fff, rgb(1 2 3 / .2)), red)'), 'a: linear-gradient(var(--lit, #fff) var(--dim, rgb(1 2 3 / .2)), red)')
  assert.equal(forOlder('a: color-mix(in srgb, var(--ink) var(--soft, 70%), transparent)'), 'a: rgb(var(--ink-rgb) / var(--soft, 70%))')
  assert.equal(forOlder('a { font-size: 13.5px; } b { font: 400 15px/1.2 x; }'), 'a { font-size: calc(13.5px * var(--text, 1)); } b { font: 400 calc(15px * var(--text, 1))/1.2 x; }')
  const d = await demo({ port: 0 }), page = await (await fetch(`http://127.0.0.1:${d.port}/`)).text(); await d.end()
  assert.ok(!page.includes('light-dark('))
})
test('the scripts of the page can be read together, as the phone does', () => {
  // The first script has to run on very old phones too, to tell them that they are too old.
  assert.ok(!/=>|`|\?\?|\?\.|\b(const|let)\b/.test(readFileSync(new URL('../public/old.js', import.meta.url), 'utf8').replace(/\/\/.*/g, '')))
  new Script(['old.js', 'kosh.js', 'haptics.js', 'page.js'].map(f => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8')).join('\n;\n'))
})
test('pairing: waits for Allow, and keeps the key for itself', async () => {
  const box = await new FakeTV({ prompt: true }).start(), keyFile = join(mkdtempSync(join(tmpdir(), 'tv-')), 'key')
  const tv = new TV({ ip: '127.0.0.1', uuid: 'fake-tv', port: box.port, keyFile, retry: 50, find: async () => null }); tv.run()
  await until(() => tv.state.link === 'pairing'); box.allow(); await until(() => tv.state.link === 'on')
  assert.equal(readFileSync(keyFile, 'utf8'), 'key1'); assert.equal(statSync(keyFile).mode & 0o777, 0o600)
  tv.stop(); await box.stop()
})
test('another device at the old address never gets the key, and the TV is found again', async () => {
  const wrong = await new FakeTV({ uuid: 'other' }).start(); let asked = 0
  const tv = new TV({ ip: '127.0.0.1', uuid: 'fake-tv', port: wrong.port, retry: 20, find: async () => { asked++; return 'localhost' } }); tv.key = 'key1'
  tv.on('moved', () => { tv.found = true }); tv.run(); await until(() => tv.found)
  assert.equal(wrong.keys.length, 0); assert.equal(asked, 1); tv.stop(); await wrong.stop()
})
test('addresses and the wake-up packet', () => {
  for (const a of ['192.168.1.5', '::ffff:10.0.0.2', '127.0.0.1', '172.20.1.1', '::1', 'fe80::1']) assert.ok(atHome(a), a)
  for (const a of ['8.8.8.8', '172.32.0.1', '::ffff:1.1.1.1', '2001:db8::1']) assert.ok(!atHome(a), a)
  for (const h of ['192.168.1.40:8080', 'my-mac.local:8080', 'localhost']) assert.ok(ourName(h), h)
  for (const h of ['evil.com', 'local.evil.com', '192.168.1.1.evil.com', '8.8.8.8', '']) assert.ok(!ourName(h), h)
  const w = wakePacket('02:00:5E:10:00:01'); assert.equal(w.length, 102); assert.equal(w.subarray(96).toString('hex'), '02005e100001')
})

run('the TV leaves while the pointer line opens: no old line is kept', {}, async (d, p) => {
  for (const ms of [0, 1, 2, 3, 5, 8]) {
    await until(() => d.tv.state.link === 'on'); d.tv.pointer?.terminate(); await until(() => !d.tv.pointer)
    const line = d.tv.openPointer().catch(() => null), main = d.tv.main
    await new Promise(r => setTimeout(r, ms)); main.terminate(); await line
    await until(() => main.readyState === 3); await new Promise(r => setTimeout(r, 5))
    if (d.tv.main === main) assert.equal(d.tv.pointer, null, `after ${ms} ms`)
  }
  await until(() => p.state.link === 'on'); const n = d.box.pointer.length; p.send({ k: 'button', n: 'HOME' }); await until(() => d.box.pointer.length > n)
})

test('the page comes in one piece, small, and only our own scripts may run', async () => {
  const d = await demo({ port: 0 })
  try {
    const r = await new Promise((yes, no) => request({ port: d.port, host: '127.0.0.1', path: '/', headers: { 'accept-encoding': 'gzip, deflate' } }, x => { const parts = []; x.on('data', c => parts.push(c)); x.on('end', () => yes({ head: x.headers, body: Buffer.concat(parts) })) }).on('error', no).end())
    const text = gunzipSync(r.body).toString(), rule = r.head['content-security-policy']
    assert.equal(r.head['content-encoding'], 'gzip'); assert.ok(r.body.length < 70000); assert.ok(!/<script src|rel="stylesheet"/.test(text))
    const scripts = [...text.matchAll(/<script>([\s\S]*?)<\/script>/g)]; assert.equal(scripts.length, 4)
    for (const [, s] of scripts) assert.ok(rule.includes(`'sha256-${createHash('sha256').update(s).digest('base64')}'`))
    assert.ok(!/script-src[^;]*unsafe/.test(rule))
    const plain = await get(d.port, '/'); assert.equal(plain.head['content-encoding'], undefined); assert.equal(plain.code, 200)
    for (const [, f] of text.matchAll(/startup-image"[^>]*href="([^"]+)"/g)) assert.equal((await get(d.port, `/${f}`)).code, 200, f)
  } finally { await d.end?.() }
})
