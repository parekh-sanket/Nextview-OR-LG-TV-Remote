// The whole remote with a pretend TV: npm run demo, then http://localhost:8090 with PIN 1234.
import { FakeTV } from './fake-tv.js'
import { TV } from '../tv.js'
import { serve } from '../server.js'
import { Search } from '../search.js'
import { YouTube } from '../youtube.js'
import { Sponsor } from '../sponsor.js'
import { FakeYouTube } from './fake-youtube.js'
export async function demo({ port = 8090, fake = {}, config: more = {}, now } = {}) {
  const box = await new FakeTV(fake).start()
  const tv = new TV({ ip: '127.0.0.1', uuid: 'fake-tv', port: box.port, macs: ['AA:BB:CC:DD:EE:FF'], retry: 200, find: async () => null, wake: () => setTimeout(() => box.change({ power: 'Active' }), 600) })
  const config = { pin: '1234', phones: [], ...more }, tube = await new FakeYouTube().start(), yt = new YouTube({ screen: async () => tube.screen, api: tube.api, retry: 100 }), search = new Search({ api: `${tube.api}/data`, site: tube.api }), server = serve({ sponsor: new Sponsor({ api: `${tube.api}/sponsor` }), tv, yt, search, config, now })
  await new Promise(r => server.listen(port, '127.0.0.1', r)); tv.run()
  return { search, tube, yt, box, tv, config, server, port: server.address().port, async end() { tv.stop(); server.shut(); await tube.stop(); await box.stop() } }
}
if (process.argv[1]?.endsWith('demo.js')) { await demo(); console.log('http://localhost:8090, PIN 1234') }
