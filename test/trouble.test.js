// What went wrong once, or could: each of these failed before it was fixed.
import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { demo } from './demo.js'
import { phone, run, until } from './help.js'
const wait = ms => new Promise(r => setTimeout(r, ms))
const tube = async (d, p) => { d.box.change({ app: 'youtube.leanback.v4' }); await until(() => p.state.video?.duration && d.tube.streams.size) }
const did = (d, what) => d.tube.log.filter(l => l[0] === what)
const ad = (d, skip) => d.tube.say('adPlaying', { adState: '1', isSkipEnabled: String(skip), duration: '15' })
const over = d => d.tube.say('onStateChange', { currentTime: '3', duration: '600', state: '1' })
const off = d => d.box.log.filter(l => l[0] === 'system/turnOff').length
/** Its own clock, and a phone that is signed in. */
const timed = (name, f) => test(name, async () => { const c = { t: Date.now() }, d = await demo({ port: 0, now: () => c.t }); try { await f(d, await phone(d), c) } finally { await d.end() } })

run('PIN: a thousand tries at the same moment are still only a few', {}, async d => {
  const open = await Promise.all(Array.from({ length: 60 }, (_, i) => new Promise(yes => {
    const body = JSON.stringify({ pin: i === 59 ? '1234' : String(5000 + i) })
    const r = http.request({ port: d.port, host: '127.0.0.1', path: '/login', method: 'POST', agent: false, headers: { 'Content-Type': 'application/json', 'Content-Length': body.length, Origin: `http://127.0.0.1:${d.port}` } })
    r.on('error', () => {}); r.flushHeaders(); r.on('socket', s => s.on('connect', () => setTimeout(() => yes({ r, body }), 60)))
  })))
  const codes = []; for (const { r, body } of open) codes.push(await new Promise(yes => { r.on('response', x => { x.resume(); yes(x.statusCode) }); r.end(body) }))
  assert.equal(codes.filter(c => c === 401).length, 5); assert.equal(codes.filter(c => c === 429).length, 55)
})
run('a held key does not wait for the line, a press does', {}, async (d, p) => {
  await until(() => d.tv.pointer); d.box.slow = 250; d.tv.pointer.terminate(); await until(() => !d.tv.pointer); d.box.pointer.length = 0
  p.send({ k: 'button', n: 'DOWN' }); for (let i = 0; i < 6; i++) p.send({ k: 'button', n: 'DOWN', r: 1 })
  await until(() => p.got.filter(m => m.k === 'ok').length === 6); await until(() => d.box.pointer.length); await wait(200); assert.equal(d.box.pointer.length, 1)
})
run('silent ads: the line drops, the sound still comes back', {}, async (d, p) => {
  p.send({ k: 'set', name: 'muteAds', on: true }); await tube(d, p); ad(d, false); await until(() => d.box.muted && d.config.hushed)
  d.tv.main.terminate(); await until(() => p.state.link !== 'on'); over(d); await until(() => p.state.link === 'on'); await until(() => !d.box.muted && !d.config.hushed)
})
run('silent ads: the TV goes off during one and on again', {}, async (d, p) => {
  p.send({ k: 'set', name: 'muteAds', on: true }); await tube(d, p); ad(d, false); await until(() => d.box.muted)
  d.box.deny = ['audio/setMute']; d.box.change({ power: 'Active Standby' }); await until(() => p.state.link === 'off'); await wait(80); assert.equal(d.config.hushed, true)
  d.box.deny = []; d.box.change({ power: 'Active', app: 'netflix' }); await until(() => !d.box.muted && !d.config.hushed)
})
test('silent ads: this program stopped in the middle of one', async () => {
  const d = await demo({ port: 0, fake: {}, config: { hushed: true, muteAds: true } }); d.box.muted = true
  try { await until(() => !d.box.muted && !d.config.hushed) } finally { await d.end() }
})
run('two ads in a row: both skipped, both silent', {}, async (d, p) => {
  p.send({ k: 'set', name: 'muteAds', on: true }); await tube(d, p); d.box.slow = 60
  const twoStates = did(d, 'skipAd').length; d.tube.video.state = '1081'
  ad(d, true); await until(() => did(d, 'skipAd').length === twoStates + 1); over(d); await wait(20); ad(d, true)
  await until(() => did(d, 'skipAd').length === twoStates + 2); d.box.slow = 0
  over(d); await wait(400); ad(d, false); await until(() => d.box.muted); over(d); await until(() => !d.box.muted)
})
run('an ad before the video: seen, and no arrow keys into it', {}, async (d, p) => {
  d.tube.video = { videoId: 'abcdefghij0', currentTime: '0', duration: '0', state: '1081' }; d.box.change({ app: 'youtube.leanback.v4' }); await until(() => d.tube.streams.size)
  ad(d, false); await until(() => p.state.video?.ad); const n = d.box.pointer.length; p.send({ k: 'skip', by: 30 }); await wait(250); assert.equal(d.box.pointer.length, n)
})
run('the YouTube line comes back as fast the fifth time', {}, async (d, p) => {
  await tube(d, p)
  for (let i = 0; i < 5; i++) { over(d); await wait(30); const n = did(d, 'getNowPlaying').length, t = Date.now(); d.tube.drop(); await until(() => did(d, 'getNowPlaying').length > n && d.tube.streams.size); assert.ok(Date.now() - t < 900, `${i}: ${Date.now() - t} ms`) }
})
run('a jump that waits does not land in the next video', {}, async (d, p) => {
  await tube(d, p); p.send({ k: 'seek', to: 400 }); p.send({ k: 'watch', id: 'video000004' }); await until(() => p.state.video?.id === 'video000004'); await wait(400); assert.equal(did(d, 'seekTo').length, 0)
})
run('the speed is not kept from the last time', {}, async (d, p) => {
  await tube(d, p); p.send({ k: 'speed', to: 1.5 }); await until(() => p.state.speed === 1.5); d.box.change({ app: 'netflix' }); await wait(150); await tube(d, p); assert.equal(p.state.speed, 1)
})
run('the list of apps failed once: YouTube still opens, and the list comes', { deny: ['com.webos.applicationManager/listLaunchPoints'] }, async (d, p) => {
  assert.equal(d.tv.apps.length, 0); p.send({ k: 'tvsearch', q: 'song' }); await until(() => d.box.log.some(l => /launch=search/.test(l[1]?.params?.contentTarget ?? '')))
  d.box.deny = []; await until(() => d.tv.apps.length > 3)
})
run('refused: the phone gets how it really is', { deny: ['audio/setMute'] }, async (d, p) => {
  p.got.length = 0; p.send({ k: 'mute', on: true }); await until(() => p.got.some(m => m.k === 'error')); await until(() => p.got.at(-1).k === 'state' && p.got.at(-1).muted === false)
})
timed('sleep timer: the line is gone at that moment, it goes off right after', async (d, p, c) => {
  p.send({ k: 'timer', min: 30 }); await until(() => p.state.timer); assert.equal(d.config.timer, p.state.timer, 'written down, for a restart')
  d.tv.retry = 700; d.tv.main.terminate(); await until(() => d.tv.state.link !== 'on'); c.t += 30 * 60000 + 500; d.server.check(); assert.equal(off(d), 0); assert.ok(d.config.timer)
  await until(() => d.tv.state.link === 'on'); d.server.check(); await until(() => off(d) === 1 && !d.config.timer)
})
timed('sleep timer: refused once, then again', async (d, p, c) => {
  p.send({ k: 'timer', min: 30 }); await until(() => p.state.timer); d.box.deny = ['system/turnOff']; c.t += 30 * 60000 + 500; d.server.check(); await wait(100); assert.ok(d.config.timer); d.box.deny = []; d.server.check(); await until(() => off(d) === 1 && !d.config.timer)
})
timed('sleep timer: off by hand for a while, so it is over', async (d, p, c) => {
  p.send({ k: 'timer', min: 120 }); await until(() => p.state.timer); d.box.change({ power: 'Active Standby' }); await until(() => d.tv.state.link === 'off'); d.server.check(); c.t += 60000; d.server.check(); assert.ok(d.config.timer); c.t += 130000; d.server.check(); assert.equal(d.config.timer, 0)
  d.box.change({ power: 'Active' }); await until(() => d.tv.state.link === 'on'); c.t += 7200000; d.server.check(); await wait(60); assert.equal(off(d), 0)
})
timed('sleep timer: this computer slept through it', async (d, p, c) => {
  p.send({ k: 'timer', min: 30 }); await until(() => p.state.timer); c.t += 3 * 3600000; d.server.check(); await wait(60); assert.equal(off(d), 0); assert.equal(d.config.timer, 0)
})
