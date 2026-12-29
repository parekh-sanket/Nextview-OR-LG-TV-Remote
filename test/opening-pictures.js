// Makes public/start-*.png, which an iPhone shows from the tap on the icon until the page is there: a photo of #wait in index.html.
// Run it after changing #wait. Needs `npm i --no-save playwright-core` and its WebKit:  node test/opening-pictures.js
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const { webkit } = await import(process.env.PLAYWRIGHT ?? 'playwright-core')
const read = f => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), html = read('index.html')
const wait = html.slice(html.indexOf('<div id="wait"'), html.indexOf('</svg></div>') + 12)
const sizes = [...html.matchAll(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\).*?href="(start-[\w-]+\.png)"/g)]
const browser = await webkit.launch()
for (const [, width, height, ratio, name] of sizes) {
  const page = await browser.newPage({ viewport: { width: +width, height: +height }, deviceScaleFactor: +ratio })
  await page.setContent(`<style>${read('style.css')}${read('page.css')} #wait, #wait svg { animation: none !important; }</style><div id="app">${wait}</div>`)
  await page.screenshot({ path: fileURLToPath(new URL(`../public/${name}`, import.meta.url)) }); await page.close()
}
await browser.close()
