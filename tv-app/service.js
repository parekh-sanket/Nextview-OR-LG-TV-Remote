// The remote, running on the TV itself. The TV starts this when the app is opened, and by its own start-up task.
import './old.js'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { serve } from '../server.js'
import { TV } from '../tv.js'
import { YouTube, youtubeScreen } from '../youtube.js'
import { Search } from '../search.js'
import { Sponsor } from '../sponsor.js'
import { Lease } from './lease.js'

const ID = 'com.tvremote.home', here = __dirname, began = Date.now()
const file = path.join(here, 'config.json'), notes = []
/** The last things that happened, for looking what went wrong. No keys, no PIN, nothing typed. */
const log = text => { notes.push(`${new Date().toISOString()} ${text}`); if (notes.length > 200) notes.shift() }
console.error = console.log = (...a) => log(a.join(' '))
process.on('uncaughtException', e => log(`problem: ${e && e.stack}`))
process.on('unhandledRejection', e => log(`problem: ${e && e.stack}`))

/** The address of this TV at home. */
const own = () => { const n = os.networkInterfaces(); return [...Object.keys(n)].sort((a, b) => /^(eth|wlan)/.test(b) - /^(eth|wlan)/.test(a)).flatMap(k => n[k]).find(a => a.family === 'IPv4' && !a.internal)?.address ?? '' }

let running
/** Starts the remote once. Asking again gives the same answer. */
function start() {
  return running ??= new Promise((yes, no) => {
    const config = { pin: '', port: 8080, phones: [], tv: {}, ...JSON.parse(fs.readFileSync(file, 'utf8')) }
    if (!/^\d{4}$/.test(config.pin)) throw new Error('no PIN')
    const save = () => { fs.writeFileSync(`${file}.new`, JSON.stringify(config)); fs.renameSync(`${file}.new`, file) }
    const tv = new TV({ ip: own(), uuid: config.tv.uuid, macs: config.tv.macs, keyFile: path.join(here, 'tv-client-key'), find: async () => own() || null })
    const yt = new YouTube({ screen: () => youtubeScreen(tv.ip) })
    const server = serve({ tv, yt, search: new Search({ key: config.youtubeKey }), sponsor: new Sponsor(), config, save, home: 'tv', about: () => ({ until: lease.until }) })
    const lease = new Lease({ log, changed: () => server.tell() })
    setTimeout(() => lease.check(), 20000); setInterval(() => lease.check(), 600000)
    let was; tv.on('state', s => { if (s.link !== was) log(`TV: ${was = s.link}`) }); tv.on('note', log)
    let tries = 0
    server.on('error', e => { log(`server: ${e.message}`); if (e.code === 'EADDRINUSE' && ++tries < 20) setTimeout(() => server.listen(config.port), 1500); else { running = null; no(e) } })
    // Just after the TV starts, the Wi-Fi may not be there yet.
    const go = () => { const ip = own(); if (!ip) return void setTimeout(go, 1000); tv.ip = ip; tv.run() }
    server.listen(config.port, () => { log('running'); go(); yes(config.port) })
  })
}

const Service = require('webos-service'), service = new Service(`${ID}.service`)
// 1. While this is there, the TV sees that we are busy and does not stop us for being idle.
service.activityManager.idleTimeout = 1e9
service.activityManager.create('remote', () => {})

// 2. Tasks the TV keeps by itself, also while it is off. Each one starts this program, without a screen, if it is not running.
//    Learned on the TV: a trigger for "the TV has started" is not allowed; 5 minutes is the shortest repeat; a task calls only once,
//    whatever it says about repeating; and "background" ones wait in a line that one task can block. So there are five, a minute apart,
//    each made new after it has called, and "foreground", which only means that it does not wait.
const tasks = {}, count = 5, manager = 'luna://com.webos.service.activitymanager'
const call = (uri, payload) => new Promise(yes => service.call(uri, payload, m => yes(m.payload ?? {})))
const utc = t => new Date(t).toISOString().replace('T', ' ').replace(/\..*/, 'Z')
/** Each task has its own minute of every five. After the TV was off they all call together, and must not stay together. */
const slot = (i, now = Date.now()) => { const w = (((i * 60000 - now) % 300000) + 300000) % 300000; return w < 20000 ? w + 300000 : w }
async function task(i, wait = slot(i)) {
  const name = `again${i}`
  const r = await call(`${manager}/create`, { start: true, replace: true, activity: { name: `${ID}.${name}`, description: 'TV Remote', type: { persist: true, explicit: true, foreground: true }, schedule: { interval: '5m', precise: true, start: utc(Date.now() + wait) }, callback: { method: `luna://${ID}.service/wake`, params: { by: i } } } })
  tasks[name] = r.returnValue ? utc(Date.now() + wait).slice(11, 19) : `no: ${r.errorCode ?? ''} ${r.errorText ?? ''}`
  if (!r.returnValue) log(`task ${name}: ${tasks[name]}`)
}
async function plan() {
  await call(`${manager}/cancel`, { activityName: `${ID}.hold` }); await call(`${manager}/cancel`, { activityName: `${ID}.again` })   // of an older version
  for (let i = 1; i <= count; i++) await task(i)
  log(`tasks: ${JSON.stringify(tasks)}`)
}
let woken = 0, wokenBy = '', lastWoken = 0, planning
service.register('wake', async m => {
  const by = m.payload?.by, id = m.payload?.$activity?.activityId
  woken++; lastWoken = Date.now(); wokenBy ||= String(by); if (woken < 8) log(`woken by ${by}`)
  m.respond({ returnValue: true })
  await planning
  if (id) await call(`${manager}/complete`, { activityId: id })
  if (by >= 1 && by <= count) await task(by)
})

// 3. Opened by hand: the screen of the app asks this.
service.register('start', async m => {
  try {
    const port = await start()
    m.respond({ returnValue: true, address: `${own()}:${port}`, tasks })
  } catch (e) { m.respond({ returnValue: false, errorCode: -1, errorText: String(e.message) }) }
})
// Whoever started this program: the remote runs at once, without a screen.
planning = plan().catch(e => log(`plan: ${e.message}`))
start().catch(e => log(`start: ${e.message}`))

// Only from the TV itself: what is going on in here.
http.createServer((q, r) => { r.end(JSON.stringify({ up: Math.round((Date.now() - began) / 1000), memory: Math.round(process.memoryUsage().rss / 1048576), tasks, woken, wokenBy, sinceWoken: lastWoken && Math.round((Date.now() - lastWoken) / 1000), notes: notes.slice(-60) })) }).on('error', () => {}).listen(8079, '127.0.0.1')
