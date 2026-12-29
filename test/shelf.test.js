// Favourites, going on with a video, apps used last, the volume at night, and sponsor parts.
import test from 'node:test'
import assert from 'node:assert/strict'
import { demo } from './demo.js'
import { phone, run, until } from './help.js'
import { Shelf, quiet } from '../shelf.js'
const wait = ms => new Promise(r => setTimeout(r, ms))
const shelf = p => p.got.filter(m => m.k === 'shelf').pop() ?? {}
const tube = async (d, p) => { d.box.change({ app: 'youtube.leanback.v4' }); await until(() => p.state.video?.duration && d.tube.streams.size) }
const did = (d, what) => d.tube.log.filter(l => l[0] === what)
const note = (p, text) => p.got.some(m => m.k === 'note' && m.text === text)

run('apps used last: the newest first, without inputs, and each can be closed', {}, async (d, p) => {
  await until(() => d.tv.apps.length)
  for (const app of ['netflix', 'hotstar', 'input.HDMI_1', 'com.webos.app.home', 'netflix']) { d.box.change({ app }); await until(() => p.state.app === app) }
  await until(() => shelf(p).recent?.length === 2); assert.deepEqual(shelf(p).recent, ['netflix', 'hotstar'])
  p.send({ k: 'close', id: 'netflix' }); await until(() => note(p, 'Netflix is closed'))
  assert.deepEqual(d.box.log.filter(l => l[0].endsWith('/close')), [['system.launcher/close', { id: 'netflix' }]]); assert.deepEqual(shelf(p).recent, ['hotstar'])
  p.send({ k: 'close', id: 'amazon' }); p.send({ k: 'refresh' }); await wait(80); assert.deepEqual(d.config.shelf.recent, ['hotstar'], 'only what is in the list, and it does not come back')
  d.box.change({ app: 'netflix' }); await until(() => shelf(p).recent[0] === 'netflix')
})
run('closing: the TV may refuse', { deny: ['system.launcher/close'] }, async (d, p) => {
  await until(() => d.tv.apps.length); d.box.change({ app: 'netflix' }); await until(() => shelf(p).recent?.length)
  p.send({ k: 'close', id: 'netflix' }); await until(() => p.got.some(m => m.k === 'error' && m.for === 'close')); assert.deepEqual(shelf(p).recent, ['netflix'])
})
run('favourites: apps and videos, for all phones, and written down', {}, async (d, p) => {
  const q = await phone(d); await until(() => d.tv.apps.length)
  p.send({ k: 'fav', app: 'netflix', on: true }); p.send({ k: 'fav', app: 'not.there', on: true }); p.send({ k: 'fav', video: 'videoABCDE1', on: true }); p.send({ k: 'fav', video: '"><script>', on: true })
  await until(() => shelf(q).videos?.[0]?.title === 'Video videoABCDE1'); assert.deepEqual(shelf(q).apps, ['netflix']); assert.equal(shelf(q).videos.length, 1); assert.deepEqual(d.config.shelf.apps, ['netflix'])
  p.send({ k: 'fav', video: 'videoABCDE1', on: true }); p.send({ k: 'fav', app: 'netflix', on: true }); await wait(60); assert.equal(shelf(q).videos.length, 1); assert.equal(shelf(q).apps.length, 1)
  p.send({ k: 'fav', video: 'videoABCDE1', on: false }); p.send({ k: 'fav', app: 'netflix', on: false }); await until(() => !shelf(q).apps.length && !shelf(q).videos.length)
})
run('a video goes on where it was left', {}, async (d, p) => {
  await tube(d, p); await until(() => shelf(p).watched?.[0]?.title); const w = shelf(p).watched[0]
  assert.equal(w.id, 'abcdefghij0'); assert.ok(w.time >= 100 && w.time < 104); assert.equal(w.duration, 600)
  p.send({ k: 'watch', id: 'videoABCDE1' }); await until(() => p.state.video?.id === 'videoABCDE1')
  d.tube.long = '600'; p.send({ k: 'resume', id: 'abcdefghij0' }); await until(() => did(d, 'setPlaylist').length === 2)
  assert.ok(+did(d, 'setPlaylist')[1][1].req0_currentTime >= 97); await until(() => p.state.video?.id === 'abcdefghij0' && p.state.video.time >= 97)
  await wait(700); assert.equal(did(d, 'seekTo').length, 0, 'it is there already')
  p.send({ k: 'forget', id: 'abcdefghij0' }); await until(() => !shelf(p).watched.some(x => x.id === 'abcdefghij0' && x.time < 90))
})
run('going on: YouTube begins at the start all the same, after an advert', {}, async (d, p) => {
  await tube(d, p); await until(() => shelf(p).watched?.length); d.tube.deaf = true; d.tube.long = '600'
  p.send({ k: 'resume', id: 'abcdefghij0' }); d.tube.say('adPlaying', { adState: '1', isSkipEnabled: 'false', duration: '15' }); await wait(600)
  d.tube.say('nowPlaying', { videoId: 'abcdefghij0', currentTime: '0', duration: '600', state: '1' })
  await until(() => did(d, 'seekTo').length === 1); assert.ok(+did(d, 'seekTo')[0][1].req0_newTime >= 97); await wait(700); assert.equal(did(d, 'seekTo').length, 1); assert.ok(d.config.shelf.watched[0].time >= 97)
})
run('going on when YouTube is closed', {}, async (d, p) => {
  await tube(d, p); await until(() => shelf(p).watched?.length); d.box.change({ app: 'netflix' }); await until(() => p.state.app === 'netflix'); await wait(50)
  p.send({ k: 'resume', id: 'abcdefghij0' }); await until(() => d.box.log.some(l => l[0].endsWith('/launch') && /v=abcdefghij0&t=\d+$/.test(l[1].params?.contentTarget)))
})
test('what is kept of a video: not the start, not adverts, not the end, and few writes', () => {
  let t = 1e6, saves = 0; const s = new Shelf({ save: () => saves++, tell() {}, now: () => t }), v = { id: 'abcdefghij0', title: 'A', by: 'B', duration: 1000, playing: true, ad: false, time: 5 }
  s.watching(v); s.watching({ ...v, time: 200, ad: true }); s.watching({ ...v, time: 60, duration: 90 }); assert.equal(s.watched.length, 0)
  for (let i = 30; i < 630; i++) { t += 1000; s.watching({ ...v, time: i }) }
  assert.equal(s.watched[0].time, 629); assert.ok(saves <= 11, `${saves} writes in 10 minutes`)
  const was = saves; s.watching(null); s.watching(null); assert.equal(saves, was + 1, 'written when it stops')
  s.watching({ ...v, time: 980 }); assert.equal(s.watched.length, 0)
  for (let i = 0; i < 30; i++) s.watching({ ...v, id: `video${String(i).padStart(6, '0')}`, time: 50 }); assert.equal(s.watched.length, 20)
  assert.deepEqual(new Shelf({ kept: { apps: 'x', videos: [null, { id: 'no' }], watched: [{ id: 'abcdefghij0' }], recent: [1] } }).all, { apps: [], videos: [], watched: [], recent: [] }, 'a broken file does not stop it')
})
test('at night: which hours', () => {
  const at = (h, m, zone = 330) => quiet({ most: 15, from: 22, zone }, Date.UTC(2026, 11, 29, h, m) - zone * 60000)
  assert.deepEqual([at(21, 59), at(22, 0), at(23, 59), at(0, 0), at(5, 59), at(6, 0), at(12, 0)], [null, 15, 15, 15, 15, null, null]); assert.equal(at(23, 0, -480), 15); assert.equal(quiet(undefined), null)
})
test('at night: not louder than the limit, but always quieter', async () => {
  const c = { t: Date.UTC(2026, 11, 29, 17, 30) }, d = await demo({ port: 0, now: () => c.t })   // 11 PM in India
  try {
    const p = await phone(d); assert.equal(p.state.most, null)
    p.send({ k: 'night', most: 99, from: 22, zone: 330 }); p.send({ k: 'night', most: 10, from: 22, zone: 330 }); await until(() => p.state.most === 10)
    for (let i = 0; i < 6; i++) { p.send({ k: 'volume', up: true }); await wait(30) }
    await until(() => p.got.some(m => m.k === 'error' && /not above 10/.test(m.text))); assert.equal(d.box.volume, 10)
    d.box.change({ volume: 25 }); await wait(60); assert.equal(d.box.volume, 25, 'the own remote of the TV may do what it wants'); p.send({ k: 'volume', up: false }); await until(() => d.box.volume === 24)
    c.t += 8 * 3600000; await until(() => p.state.most === null); p.send({ k: 'volume', up: true }); await until(() => d.box.volume === 25)
  } finally { await d.end() }
})
run('sponsor parts: only if wanted, once each, and the video stays private', {}, async (d, p) => {
  d.tube.sponsors = { abcdefghij0: [[101, 160], [300, 330]] }; await tube(d, p); await wait(900); assert.equal(did(d, 'seekTo').length, 0); assert.equal(d.tube.sponsorAsked.length, 0)
  p.send({ k: 'set', name: 'sponsor', on: true }); await until(() => did(d, 'seekTo').length === 1); assert.equal(did(d, 'seekTo')[0][1].req0_newTime, '160.0'); await until(() => note(p, 'Skipped a sponsor part'))
  assert.ok(!d.tube.sponsorAsked.join().includes('abcdefghij0')); assert.match(d.tube.sponsorAsked[0], /skipSegments\/[0-9a-f]{4}\?/)
  p.send({ k: 'seek', to: 120 }); await until(() => did(d, 'seekTo').length === 2); await wait(900); assert.equal(did(d, 'seekTo').length, 2, 'gone back on purpose'); assert.equal(d.tube.sponsorAsked.length, 1)
})
run('at double speed the place in the video is right', {}, async (d, p) => {
  await tube(d, p); p.send({ k: 'speed', to: 2 }); await until(() => p.state.speed === 2); const a = d.yt.now().time; await wait(1000); const by = d.yt.now().time - a; assert.ok(by > 1.8 && by < 2.4, `${by}`)
})
