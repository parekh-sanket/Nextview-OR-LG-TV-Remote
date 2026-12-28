// Takes away what the Node on the TV does not have, so the tests run with tv-app/old.js instead: npm run test-old
import crypto from 'node:crypto'
import { syncBuiltinESMExports } from 'node:module'
// Node itself still needs its AbortSignal, so ours is put over it.
for (const k of ['fetch', 'AbortController', 'AbortSignal']) Object.defineProperty(globalThis, k, { value: undefined, writable: true, configurable: true })
delete URL.canParse; delete Array.prototype.at; delete crypto.randomUUID
await import('../tv-app/old.js'); syncBuiltinESMExports()
