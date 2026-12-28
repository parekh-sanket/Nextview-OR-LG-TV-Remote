// Makes the app file that anybody can install: npm run pack. It has the first PIN and no keys in it.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { at, pack } from './tools.js'
mkdirSync(at('../download'), { recursive: true })
copyFileSync(pack(), at('../download/tv-remote.ipk')); rmSync(at('out'), { recursive: true, force: true })
console.log('Made download/tv-remote.ipk')
