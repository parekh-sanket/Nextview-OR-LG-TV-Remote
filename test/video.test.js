import test from 'node:test'
import assert from 'node:assert/strict'
import { run, until } from './help.js'
import { chunks } from '../youtube.js'
const open = async (d, p) => { d.box.change({ app: 'youtube.leanback.v4' }); await until(() => p.state.video?.duration === 600 && d.tube.streams.size) }
const seeks = d => d.tube.log.filter(l => l[0] === 'seekTo').map(l => Math.round(+l[1].req0_newTime))
const near = (a, b) => assert.ok(Math.abs(a - b) <= 2, `${a} is not near ${b}`)

run('YouTube: where it is, and quick presses are one jump', {}, async (d, p) => {
  assert.equal(p.state.youtube, false); await open(d, p); near(p.state.video.time, 100); assert.equal(p.state.video.playing, true)
  for (let i = 0; i < 3; i++) p.send({ k: 'skip', by: 10 })
  await until(() => seeks(d).length); await new Promise(r => setTimeout(r, 300)); assert.equal(seeks(d).length, 1); near(seeks(d)[0], 130)
  p.send({ k: 'skip', by: -40 }); await until(() => seeks(d).length === 2); near(seeks(d)[1], 90)
  p.send({ k: 'seek', to: 400 }); await until(() => seeks(d).length === 3); near(seeks(d)[2], 400)
  p.send({ k: 'seek', to: 9999 }); await until(() => seeks(d).length === 4); assert.equal(seeks(d)[3], 599)
  p.send({ k: 'seek', to: -5 }); await until(() => seeks(d).length === 5); near(seeks(d)[4], 0)
  // An old report in the middle of pressing must not count
  p.send({ k: 'seek', to: 200 }); await until(() => seeks(d).length === 6); await new Promise(r => setTimeout(r, 100))
  p.send({ k: 'skip', by: 10 }); d.tube.say('onStateChange', { currentTime: '20', duration: '600', state: '1' }); await new Promise(r => setTimeout(r, 60)); p.send({ k: 'skip', by: 10 })
  await until(() => seeks(d).length === 7); near(seeks(d)[6], 220)
  assert.equal(d.box.pointer.length, 0, 'no arrow keys as well')
  const rids = d.tube.log.map(l => +l[2]); assert.deepEqual(rids, rids.map((_, i) => i + 2))
})
run('YouTube: play, pause and ads', {}, async (d, p) => {
  await open(d, p); p.send({ k: 'play', on: false }); await until(() => p.state.video.playing === false)
  p.send({ k: 'play', on: true }); await until(() => p.state.video.playing)
  d.tube.say('adPlaying', { adState: '1', isSkipEnabled: 'false', duration: '15' }); await until(() => p.state.video.ad && !p.state.video.skip)
  p.send({ k: 'skip', by: 30 }); await new Promise(r => setTimeout(r, 350)); assert.equal(seeks(d).length, 0, 'an ad is left alone')
  d.tube.say('onAdStateChange', { adState: '1', isSkipEnabled: 'true' }); await until(() => p.state.video.skip); p.send({ k: 'skipad' }); await until(() => !p.state.video.ad)
  for (const adState of ['0', '1082']) { d.tube.say('adPlaying', { adState: '1' }); await until(() => p.state.video.ad); d.tube.say('onAdStateChange', { adState, currentTime: '5' }); await until(() => !p.state.video.ad && p.state.video.playing) }
})
run('YouTube: a lost line and an old token are repaired, leaving it is noticed', {}, async (d, p) => {
  await open(d, p); d.tube.drop(); await until(() => !p.state.video); await until(() => p.state.video?.duration === 600)
  d.tube.token = 'token2'; d.tube.drop(); await until(() => d.tube.tokens === 2 && p.state.video?.duration === 600, 6000)
  d.box.change({ app: 'netflix' }); await until(() => p.state.video === null); await until(() => d.tube.streams.size === 0)
})
run('elsewhere, or without internet: arrow keys, 10 seconds each', {}, async (d, p) => {
  d.box.change({ app: 'netflix' }); await until(() => p.state.app === 'netflix')
  p.send({ k: 'skip', by: 30 }); p.send({ k: 'skip', by: -20 }); await until(() => d.box.pointer.length === 5)
  assert.deepEqual(d.box.pointer.map(m => /name:(\w+)/.exec(m)[1]), ['RIGHT', 'RIGHT', 'RIGHT', 'LEFT', 'LEFT'])
  d.box.pointer = []; for (let i = 0; i < 50; i++) p.send({ k: 'skip', by: 40 }); await new Promise(r => setTimeout(r, 5200)); assert.ok(d.box.pointer.length <= 24 && d.box.pointer.length > 15, `it does not run on for minutes: ${d.box.pointer.length}`)
  p.send({ k: 'play', on: false }); await until(() => d.box.pointer.some(m => m.includes('PAUSE')))
  await d.tube.stop(); d.box.pointer = []; d.box.change({ app: 'youtube.leanback.v4' }); await until(() => p.state.youtube); p.send({ k: 'skip', by: 10 }); await until(() => d.box.pointer.length === 1)
  await d.tube.start()
})
test('the stream is cut anywhere', () => {
  const got = [], one = JSON.stringify([[1, ['a', 'ગુ😀']], [2, ['b']]]), text = `${one.length}\n${one}`.repeat(3)
  const feed = chunks((n, name, x) => got.push([n, name, x])); for (const c of text) feed(c)
  assert.equal(got.length, 6); assert.equal(got[4][2], 'ગુ😀')
  // Counted in letters or in bytes, with brackets and quotes inside a title, over more lines
  const odd = JSON.stringify([[7, ['x', { t: 'a ] } " \\ [ 😀' }]]], null, 1); got.length = 0
  for (const n of [[...odd].length, Buffer.byteLength(odd), odd.length]) feed(`${n}\n${odd}\n`)
  assert.equal(got.length, 3); assert.equal(got[2][2].t, 'a ] } " \\ [ 😀')
  assert.throws(() => feed('<html>\n'))
})
