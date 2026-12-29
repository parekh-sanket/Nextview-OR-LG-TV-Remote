// What test/screens.js and test/taps.js share: a browser with the remote in it, and a pretend TV that plays a video.
// Needs once:  npm i --no-save playwright-core     and for --safari:  npx playwright-core install webkit
// This opens real browsers. Run one check at a time, or the computer becomes slow and the results wrong.
import { demo } from './demo.js'

export const wait = ms => new Promise(r => setTimeout(r, ms))
export const option = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3)
export const safari = process.argv.includes('--safari')

export async function start() {
  const { chromium, webkit } = await import(process.env.PLAYWRIGHT ?? 'playwright-core').catch(() => {
    console.error('First: npm i --no-save playwright-core'); process.exit(1)
  })
  const home = await demo({ port: 0 })
  const browser = safari ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  console.log(safari ? 'Safari\'s engine' : 'Chrome', browser.version())
  return { home, browser }
}

/** A phone with the PIN typed in. */
export async function phone({ home, browser }, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: true, hasTouch: true, bypassCSP: true, colorScheme: 'dark',
    ...(safari ? {} : { userAgent: 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' })
  })
  const page = await context.newPage(), errors = []
  page.setDefaultTimeout(5000); page.on('pageerror', e => errors.push(e.message))
  await page.goto(`http://localhost:${home.port}/`)
  await page.fill('#pin', '1234')
  await page.waitForFunction(() => document.getElementById('more-what').textContent === 'On')
  await wait(900)
  return { context, page, errors }
}

export async function playVideo(home, page) {
  home.box.change({ app: 'youtube.leanback.v4' }); await wait(700)
  home.tube.say('nowPlaying', { ...home.tube.video, state: '2', duration: '4245' })
  await page.waitForFunction(() => !!video)
}
