# Contribute

Thank you for helping. You do not need a TV for most of it.

## Start

```sh
npm install
npm run demo     # http://localhost:8090 on this computer, PIN 1234, with a pretend TV
npm test
npm run test-old # the same tests, without what the old Node on a TV does not have
```

You need Node 20 or newer, and `openssl` for the pretend TV (Mac and Linux have it).

The real remote runs on port **8080** (`npm start`), the pretend one on **8090**. [How to set it up](docs/setup/README.md)

## Where things are

| | |
|---|---|
| `tv.js` | The link to the TV |
| `server.js` | The page, the PIN, the sleep timer, and what each press does |
| `youtube.js` | Where the video is, jumping in it, skipping adverts |
| `search.js` | Names of videos, and searching. It asks for results for India (`regionCode`) |
| `setup.js` | The first start: finds the TV |
| `public/` | What the phones show. `style.css` and `kosh.js` come from [Kosh Management](https://github.com/parekh-sanket/kosh-management): please do not change them here |
| `tv-app/` | The app for the TV itself |
| `test/` | The tests, a pretend TV and a pretend YouTube |

## Rules

1. The basic buttons must never lag.
2. No new packages without a very good reason, and nothing that costs money.
3. Everything has to run on Node 12 too, which is on the TVs. `npm run test-old` checks it.
4. Use simple words on the screen.
5. Each fix comes with a test that fails without it.
6. Never commit `config.json`, `.tv-client-key`, `tv-app/.dev` or an `.ipk` made with `npm run put`. Git ignores the first three. Hide your address, PIN and keys in pictures and reports.

## Send a change

Fork, make a branch, run both tests, and open a pull request. Say what you tried on a real TV, with its model and webOS version, or that you did not.

The ready file for the TV is made with `cd tv-app && npm install && npm run pack`. It writes `download/tv-remote.ipk`, with the first PIN and no keys.

## Ideas that would help

- Trying it on other webOS versions
- The country for YouTube searches as a choice
- Other languages
- Keeping the PIN and the phones when `tv-remote.ipk` is updated

By contributing you agree that your work is under the [Apache License 2.0](LICENSE).
