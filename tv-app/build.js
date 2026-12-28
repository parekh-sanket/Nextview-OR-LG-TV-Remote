// Makes the app for the TV in out/: one file for its old Node, the pages for the phones, and the screen.
import { build } from 'esbuild'
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const at = p => fileURLToPath(new URL(p, import.meta.url)), ID = 'com.tvremote.home', version = '1.0.0'
rmSync(at('out'), { recursive: true, force: true })
mkdirSync(at('out'), { mode: 0o700 })
for (const d of ['app', 'service']) mkdirSync(at(`out/${d}`), { recursive: true })
await build({
  entryPoints: [at('service.js')], outfile: at('out/service/service.js'), bundle: true, platform: 'node', format: 'cjs', target: 'node12', external: ['webos-service', 'bufferutil', 'utf-8-validate'],
  banner: { js: "var __here = require('url').pathToFileURL(__filename).href" }, define: { 'import.meta.url': '__here' },
  plugins: [{ name: 'node', setup(b) { b.onResolve({ filter: /^node:/ }, a => ({ path: a.path.slice(5), external: true })) } }],
})
cpSync(at('../public'), at('out/service/public'), { recursive: true }); cpSync(at('../register.json'), at('out/service/register.json'))
cpSync(at('../LICENSE'), at('out/service/LICENSE')); cpSync(at('../NOTICE'), at('out/service/NOTICE')); cpSync(at('LICENSE-ws'), at('out/service/LICENSE-ws'))
const put = (file, x) => writeFileSync(at(`out/${file}`), JSON.stringify(x, null, 1))
put('service/package.json', { name: `${ID}.service`, version, main: 'service.js' })
put('service/services.json', { id: `${ID}.service`, description: 'TV Remote', services: [{ name: `${ID}.service`, description: 'TV Remote' }] })
put('app/appinfo.json', { id: ID, version, vendor: 'Home', type: 'web', main: 'index.html', title: 'TV Remote', icon: 'icon.png', largeIcon: 'large.png', bgColor: '#060607', resolution: '1920x1080' })
cpSync(at('screen'), at('out/app'), { recursive: true })
