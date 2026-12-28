import test from 'node:test'
import assert from 'node:assert/strict'
import { phone, run, until } from './help.js'
import { linked, long } from '../search.js'
const wait = ms => new Promise(r => setTimeout(r, ms))
const open = async (d, p) => { d.box.change({ app: 'youtube.leanback.v4' }); await until(() => p.state.video?.duration && d.tube.streams.size) }
const did = (d, what) => d.tube.log.filter(l => l[0] === what)
const last = (p, k) => p.got.findLast(m => m.k === k)
const ad = (d, skip) => d.tube.say('onAdStateChange', { adState: '1', currentTime: '1', isSkipEnabled: String(skip) })

run('ads: skipped when YouTube allows it, not before, and once', {}, async (d, p) => {
  await open(d, p); ad(d, false); await until(() => p.state.video.ad); await wait(80); assert.equal(did(d, 'skipAd').length, 0)
  d.tube.video.state = '1081'; ad(d, true); ad(d, true); await until(() => did(d, 'skipAd').length); await wait(100); assert.equal(did(d, 'skipAd').length, 1)
  p.send({ k: 'set', name: 'skipAds', on: false }); await until(() => p.state.skipAds === false); d.yt.skipped = 0
  ad(d, true); await wait(120); assert.equal(did(d, 'skipAd').length, 1); assert.equal(d.config.skipAds, false)
})
run('ads are skipped with no phone looking', {}, async (d, p) => {
  await open(d, p); p.ws.terminate(); await wait(150); assert.equal(d.tube.streams.size, 1); ad(d, true); await until(() => did(d, 'skipAd').length === 1)
})
run('the sound: off for an ad, on again after it, and never against your will', {}, async (d, p) => {
  p.send({ k: 'set', name: 'muteAds', on: true }); await open(d, p)
  ad(d, false); await until(() => d.box.muted); d.tube.say('onStateChange', { currentTime: '3', duration: '600', state: '1' }); await until(() => !d.box.muted)
  p.send({ k: 'mute', on: true }); await until(() => p.state.muted); ad(d, false); await until(() => p.state.video.ad); d.tube.say('onStateChange', { currentTime: '3', duration: '600', state: '1' }); await until(() => !p.state.video.ad); await wait(60); assert.equal(d.box.muted, true)
  p.send({ k: 'mute', on: false }); await until(() => !p.state.muted); ad(d, false); await until(() => d.box.muted); d.box.change({ app: 'netflix' }); await until(() => !d.box.muted)
})
run('name, next, previous, speed', {}, async (d, p) => {
  await open(d, p); await until(() => p.state.video?.title === 'Video abcdefghij0'); assert.equal(p.state.video.by, 'Somebody')
  for (const k of ['next', 'previous']) { p.send({ k }); await until(() => did(d, k).length === 1) }
  p.send({ k: 'speed', to: 1.5 }); await until(() => p.state.speed === 1.5); p.send({ k: 'speed', to: 99 }); await wait(50); assert.equal(did(d, 'setPlaybackSpeed').length, 1)
})
run('search: key, results, links and limits', {}, async (d, p) => {
  const find = async q => { p.got.length = 0; p.send({ k: 'search', q }); await until(() => last(p, 'found')); return last(p, 'found') }
  assert.equal((await find('song')).why, 'nokey')
  assert.equal((await find('look https://youtu.be/abcdefghij1?t=3')).list[0].title, 'Video abcdefghij1', 'a link needs no key')
  for (const key of ['short', 'wrong-key-wrong-key-wrong']) { p.got.length = 0; p.send({ k: 'key', key }); await until(() => last(p, 'keyed')); assert.equal(last(p, 'keyed').ok, false) }
  assert.equal(d.config.youtubeKey, undefined)
  p.send({ k: 'key', key: ' good-key-good-key-good ' }); await until(() => p.state.canSearch); assert.ok(!JSON.stringify(p.got).includes('good-key'), 'a phone never gets the key')
  const r = await find('song'); assert.equal(r.list.length, 12); assert.deepEqual(r.list[0], { id: 'video000000', title: `Tom & Jerry 'live' <b>`, by: 'T-Series', live: false, length: 3723 }); assert.equal(r.list[2].live, true)
  const n = d.tube.asked; await find('SONG '); assert.equal(d.tube.asked, n, 'the same search is not paid for twice')
  assert.equal((await find('full')).why, 'full'); assert.deepEqual((await find('none')).list, [])
})
run('search on the TV: no key, no limit, odd letters, TV off', {}, async (d, p) => {
  const targets = () => d.box.log.map(l => l[1]?.params?.contentTarget).filter(Boolean)
  p.send({ k: 'tvsearch', q: ' tom & jerry अरिजीत #1 ' }); await until(() => targets().length)
  const u = new URL(targets()[0]); assert.equal(u.searchParams.get('launch'), 'search'); assert.equal(u.searchParams.get('q'), 'tom & jerry अरिजीत #1'); assert.equal(u.hash, '')
  for (const q of ['  ', 5, null]) p.send({ k: 'tvsearch', q })
  for (let i = 0; i < 150; i++) p.send({ k: 'tvsearch', q: `song ${i}` })
  await until(() => targets().length === 151); assert.equal(d.tube.asked, undefined, 'Google is not asked')
  d.box.change({ power: 'Active Standby' }); await until(() => p.state.link === 'off'); p.send({ k: 'tvsearch', q: 'x' }); await until(() => last(p, 'error')?.text === 'Turn on the TV first')
})
run('playing from the phone: YouTube open, closed, and the TV off', {}, async (d, p) => {
  p.send({ k: 'watch', id: 'video000003' }); await until(() => d.box.log.some(l => l[1].params)); assert.match(d.box.log.at(-1)[1].params.contentTarget, /v=video000003$/)
  await open(d, p); p.send({ k: 'watch', id: 'video000004' }); await until(() => p.state.video?.id === 'video000004' && p.state.video.title); near0(p.state.video.time)
  p.send({ k: 'queue', id: 'video000005' }); await until(() => did(d, 'addVideo').length && last(p, 'note')); p.send({ k: 'watch', id: '../x' })
  d.box.change({ power: 'Active Standby' }); await until(() => p.state.link === 'off'); p.send({ k: 'watch', id: 'video000006' }); await until(() => last(p, 'error')?.text === 'Turn on the TV first')
})
const near0 = t => assert.ok(t < 3, String(t))
test('links and lengths', () => {
  for (const l of ['https://www.youtube.com/watch?v=abcdefghij1&t=5', 'https://youtu.be/abcdefghij1', 'https://m.youtube.com/shorts/abcdefghij1?x', 'https://youtube.com/live/abcdefghij1']) assert.equal(linked(l), 'abcdefghij1', l)
  for (const l of ['https://evil.com/watch?v=abcdefghij1', 'https://notyoutube.com/watch?v=abcdefghij1', 'abcdefghij1', 'https://youtu.be/short']) assert.equal(linked(l), null, l)
  assert.equal(long('PT4M5S'), 245); assert.equal(long('P1DT1S'), 86401); assert.equal(long('P0D'), 0); assert.equal(long(undefined), 0)
})
