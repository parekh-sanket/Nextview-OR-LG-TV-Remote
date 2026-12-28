// The first start: finds the TV on the Wi-Fi and writes config.json. Used by "npm start" and "npm run setup".
import { execFile } from 'node:child_process'
import { isIP } from 'node:net'
import { findAll } from './tv.js'

/** The PIN everybody starts with. It is written in the README, so it is only for the beginning. */
export const firstPin = '1234'
export const newConfig = () => ({ pin: firstPin, port: 8080, tv: { ip: '', uuid: '', macs: [] }, phones: [] })

/** The hardware address, which is needed to switch the TV on. Asked from this computer's own list of neighbours. */
const macOf = ip => new Promise(done => execFile('arp', process.platform === 'win32' ? ['-a', ip] : ['-n', ip], { timeout: 4000 }, (e, out) => {
  const m = /\b([0-9a-f]{1,2}(?:[:-][0-9a-f]{1,2}){5})\b/i.exec(String(out ?? ''))
  done(m ? m[1].split(/[:-]/).map(x => x.padStart(2, '0')).join(':').toUpperCase() : '')
}))

/** `wanted`: an address typed by hand. Gives the TV, or says in plain words what to do. */
export async function chooseTV(wanted, { find = findAll, mac = macOf } = {}) {
  if (wanted && !isIP(wanted)) throw new Error(`"${wanted}" is not an address. It looks like 192.168.1.20.`)
  const all = await find(), tv = wanted ? all.find(t => t.ip === wanted) ?? { ip: wanted, uuid: '' } : all[0]
  if (!tv) throw new Error('No TV found. Turn the TV on, on the same Wi-Fi as this computer. Then try again, or give its address:\n  npm run setup -- 192.168.1.20\nThe address is on the TV under Settings, Network, Wi-Fi connection, Advanced settings.')
  if (!wanted && all.length > 1) throw new Error(`There is more than one TV. Choose one:\n${all.map(t => `  npm run setup -- ${t.ip}   ${t.name}`).join('\n')}`)
  const m = await mac(tv.ip)
  return { ip: tv.ip, uuid: tv.uuid, macs: m ? [m] : [] }
}
