// Lets this computer install apps on the TV: npm run connect -- 192.168.1.20 A1B2C3
// The six letters are the passphrase in the Developer Mode app on the TV. "Key Server" must be on there.
import { createPrivateKey } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { at, ares, json, onTv, plain } from './tools.js'

const [ip, word] = process.argv.slice(2), device = 'mytv', stop = text => { console.error(text); process.exit(1) }
if (!isIP(ip ?? '')) stop('Give the address and the passphrase from the Developer Mode app on the TV:\n  npm run connect -- 192.168.1.20 A1B2C3')
if (!word && !existsSync(at('.dev/key'))) stop('Give the passphrase too: the six letters in the Developer Mode app on the TV.')
mkdirSync(at('.dev/.ssh'), { recursive: true, mode: 0o700 })
if (word) {
  let locked, key
  try {
    const r = await fetch(`http://${ip}:9991/webos_rsa`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status)
    locked = await r.text()
  } catch { stop('The TV does not give its key. In the Developer Mode app on the TV, switch "Key Server" on and keep the app open. Then try again.') }
  // The TV shows the passphrase in capitals, and small letters are easily typed.
  for (const w of new Set([word, word.toUpperCase()])) try { key ??= createPrivateKey({ key: locked, passphrase: w }).export({ type: 'pkcs1', format: 'pem' }) } catch { /* the other one */ }
  if (!key) stop('That passphrase does not open the key. Look at it on the TV once more.')
  for (const f of ['.dev/key', `.dev/.ssh/${device}`]) writeFileSync(at(f), key, { mode: 0o600 })
}
const info = ['host=' + ip, 'port=9922', 'username=prisoner', 'privatekey=' + device].flatMap(x => ['-i', x])
try { ares('setup-device', '-a', device, ...info) } catch { try { ares('setup-device', '-m', device, ...info) } catch (e) { stop(plain(e)) } }
writeFileSync(at('.dev/tv.json'), JSON.stringify({ ip, device }))
if (process.env.ONLY_KEY) process.exit()   // for the test
try { onTv(ip, 'true') } catch (e) { stop(`The key is saved, but the TV does not let us in:\n${plain(e)}\nIs Developer Mode on? Is the address right?`) }
console.log('Connected. Now: npm run put')
