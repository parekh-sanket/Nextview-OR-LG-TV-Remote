// Puts the app on the TV and starts it, without showing anything on the TV: npm run put
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { newConfig } from '../setup.js'
import { ID, ares, at, json, onTv, pack, plain } from './tools.js'

const stop = text => { rmSync(at('out'), { recursive: true, force: true }); console.error(text); process.exit(1) }
const tv = json('.dev/tv.json'); if (!tv) stop('First connect to the TV: npm run connect -- 192.168.1.20 A1B2C3   (see README)')
// The choices of the remote on this computer, if you used it here before.
const { pin, port, tv: { uuid, macs }, youtubeKey, skipAds, muteAds } = json('../config.json') ?? newConfig()
let old = {}
try { old = JSON.parse(onTv(tv.ip, `cat /media/developer/apps/usr/palm/services/${ID}.service/config.json`)) } catch (e) { if (!/No such file/.test(e.stderr)) stop(`The TV does not answer:\n${plain(e)}`) /* else: the first time */ }
// What was set on the TV since then stays: the phones that know the PIN, and the choices for ads.
const config = { pin, port, tv: { uuid, macs }, youtubeKey, skipAds, muteAds, ...old, phones: old.phones ?? [] }
// The TV's permission, too, so that it does not ask again.
let key = ''
try { key = onTv(tv.ip, `cat /media/developer/apps/usr/palm/services/${ID}.service/tv-client-key`).trim() } catch { /* not there */ }
if (!key && existsSync(at('../.tv-client-key'))) key = readFileSync(at('../.tv-client-key'), 'utf8').trim()
if (key) writeFileSync(at('out/service/tv-client-key'), key, { mode: 0o644 })
let failed = ''
try {
  const file = pack(config)
  ares('install', '-d', tv.device, file)
  // Starts it in the background: nothing shows on the TV.
  onTv(tv.ip, `luna-send-pub -n 1 -w 5000 luna://${ID}.service/start '{}'`)
} catch (e) { failed = plain(e) }
rmSync(at('out'), { recursive: true, force: true })   // your PIN and keys were in there
if (failed) stop(`Not installed:\n${failed}`)
console.log(`Installed. Open http://${tv.ip}:${config.port} on a phone.${config.phones.length ? ` ${config.phones.length} phones stay signed in.` : ` PIN: ${config.pin}`}`)
