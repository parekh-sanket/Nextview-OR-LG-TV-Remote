// What connect.js, put.js and pack.js share.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { newConfig } from '../setup.js'
export const at = p => fileURLToPath(new URL(p, import.meta.url)), ID = 'com.tvremote.home', ipk = 'com.tvremote.home_1.0.0_all.ipk'
/** LG's tools keep their list of TVs in the home folder. Here they get their own, so that nothing of yours is changed. */
const env = { ...process.env, HOME: at('.dev'), USERPROFILE: at('.dev'), APPDATA: at('.dev') }
export const ares = (tool, ...args) => execFileSync(process.execPath, [at(`node_modules/.bin/ares-${tool}`), ...args], { env, encoding: 'utf8', timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'] })
export const onTv = (ip, line, port = 9922) => execFileSync('ssh', ['-i', at('.dev/key'), '-p', String(port), '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=8', '-o', 'StrictHostKeyChecking=accept-new', '-o', `UserKnownHostsFile="${at('.dev/hosts')}"`, '-o', 'HostKeyAlgorithms=+ssh-rsa', '-o', 'PubkeyAcceptedAlgorithms=+ssh-rsa', `prisoner@${ip}`, line], { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] })
export const json = file => existsSync(at(file)) ? JSON.parse(readFileSync(at(file), 'utf8')) : null
/** Makes the .ipk from out/. What is in `config` goes onto the TV: never publish a file made with your own. */
export function pack(config = newConfig()) {
  // Readable, because the app runs as another user on the TV. On this computer, out/ itself is closed to others.
  writeFileSync(at('out/service/config.json'), JSON.stringify(config), { mode: 0o644 })
  ares('package', at('out/app'), at('out/service'), '-o', at('out'))
  return at(`out/${ipk}`)
}
export const plain = e => String(e.stderr || e.message).trim().split('\n').slice(0, 4).join('\n')
