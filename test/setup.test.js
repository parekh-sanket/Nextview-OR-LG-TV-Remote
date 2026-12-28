import test from 'node:test'
import assert from 'node:assert/strict'
import { chooseTV, firstPin, newConfig } from '../setup.js'
import { readTV } from '../tv.js'
import { run, phone, pin, until } from './help.js'

const mac = async () => '02:00:5E:10:00:01', one = { ip: '192.168.1.20', name: 'Living room', uuid: '11111111-2222-3333-4444-555555555555' }
test('setup: one TV is taken, with what is needed to switch it on', async () => {
  assert.deepEqual(await chooseTV('', { find: async () => [one], mac }), { ip: one.ip, uuid: one.uuid, macs: ['02:00:5E:10:00:01'] })
  assert.deepEqual((await chooseTV('', { find: async () => [one], mac: async () => '' })).macs, [])
})
test('setup: no TV, two TVs, a typed address', async () => {
  await assert.rejects(chooseTV('', { find: async () => [], mac }), /Turn the TV on/)
  await assert.rejects(chooseTV('', { find: async () => [one, { ...one, ip: '192.168.1.21' }], mac }), /192\.168\.1\.21/)
  assert.equal((await chooseTV('192.168.1.30', { find: async () => [one], mac })).ip, '192.168.1.30')
  assert.equal((await chooseTV(one.ip, { find: async () => [one], mac })).uuid, one.uuid)
  await assert.rejects(chooseTV('my tv', { find: async () => [], mac }), /not an address/)
})
test('setup: what a TV answers', () => {
  const t = readTV('HTTP/1.1 200 OK\r\nUSN: uuid:11111111-2222-3333-4444-555555555555::urn:x\r\nDLNADeviceName.lge.com: %5bLG%5d%20Living%20room\r\n\r\n', one.ip)
  assert.deepEqual(t, { ip: one.ip, name: '[LG] Living room', uuid: one.uuid }); assert.equal(readTV('%', '1.1.1.1').uuid, '')
})
test('a new start has the known PIN and nobody signed in', () => { assert.equal(newConfig().pin, firstPin); assert.deepEqual(newConfig().phones, []) })
run('a new PIN: this phone stays, the others have to type it', {}, async (d, p) => {
  const other = await phone(d); let gone = 0; other.ws.on('close', c => { gone = c })
  assert.equal(p.state.firstPin, true)
  for (const bad of ['12', 'abcd', 12345, 5678, null, '12345']) p.send({ k: 'pin', pin: bad })
  p.send({ k: 'pin', pin: '8642' }); await until(() => gone === 4401); await until(() => p.state.firstPin === false)
  assert.equal(d.config.pin, '8642'); assert.equal(d.config.phones.length, 1); assert.equal(p.ws.readyState, 1)
  assert.equal((await pin(d.port, '1234')).code, 401); assert.equal((await pin(d.port, '8642')).code, 204)
})
