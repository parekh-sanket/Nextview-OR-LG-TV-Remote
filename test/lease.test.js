import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Lease } from '../tv-app/lease.js'

async function lg(answer) {
  const asked = [], s = createServer((q, r) => { asked.push(q.url.split('?')[0].slice(1)); const x = answer(q.url); r.statusCode = x.status ?? 200; r.end(x.text ?? JSON.stringify(x)) })
  await new Promise(r => s.listen(0, '127.0.0.1', r))
  const file = join(mkdtempSync(join(tmpdir(), 'lease-')), 'token'); writeFileSync(file, 'a1'.repeat(32))
  return { asked, file, site: `http://127.0.0.1:${s.address().port}`, end: () => { s.close(); s.closeAllConnections() } }
}
const good = u => ({ result: 'success', errorCode: '200', errorMsg: /Check/.test(u) ? '999:59:57' : 'GNL' })

test('extends once a day, and knows until when', async () => {
  const d = await lg(good); let t = 1e12, told = 0; const l = new Lease({ ...d, now: () => t, changed: () => told++ })
  await l.check(); assert.deepEqual(d.asked, ['ResetDevModeSession.dev', 'CheckDevModeSession.dev']); assert.equal(l.until, t + (999 * 60 + 59) * 60000); assert.equal(told, 1)
  t += 23 * 3600000; await l.check(); assert.equal(d.asked.length, 2)
  t += 2 * 3600000; await l.check(); assert.equal(d.asked.length, 4); d.end()
})
test('LG says no, or nonsense: tries again after an hour, never says the session', async () => {
  for (const bad of [() => ({ result: 'fail', errorCode: '500' }), () => ({ text: '<html>' }), () => ({ status: 503, text: '{}' }), u => /Check/.test(u) ? { result: 'success', errorMsg: '12:00:00' } : good(u)]) {
    const d = await lg(bad), notes = []; let t = 1e12; const l = new Lease({ ...d, now: () => t, log: x => notes.push(x) })
    await l.check(); const n = d.asked.length; assert.match(notes[0], /^not extended/); assert.ok(!notes.join().includes('a1a1'))
    t += 1800000; await l.check(); assert.equal(d.asked.length, n); t += 1900000; await l.check(); assert.ok(d.asked.length > n); d.end()
  }
})
test('no Developer Mode, or no internet: nothing breaks', async () => {
  const notes = [], log = x => notes.push(x)
  await new Lease({ file: '/nowhere', log }).check(); const d = await lg(good); d.end(); await new Lease({ ...d, log }).check()
  assert.equal(notes.length, 2); assert.ok(!notes.join().includes('a1a1'))
})
