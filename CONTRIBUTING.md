# Contribute

Thank you for helping. You do not need a TV for most of it.

## Start

```sh
npm install
npm run demo     # http://localhost:8090 on this computer, PIN 1234, with a pretend TV
npm test
npm run test-old # the same tests, without what the old Node on a TV does not have
npm run screens  # the page at the sizes of all phones, in a real browser
npm run taps     # presses every button: does the TV hear it?
```

You need Node 20 or newer, and `openssl` for the pretend TV (Mac and Linux have it). `screens` and `taps` also need Google Chrome and `npm i --no-save playwright-core`. Run them one at a time: they are heavy. [More about testing](.claude/skills/tv-remote/testing.md)

The real remote runs on port **8080** (`npm start`), the pretend one on **8090**. [How to set it up](docs/setup/README.md)

## Where things are

| | |
|---|---|
| `tv.js` | The link to the TV |
| `server.js` | The page, the PIN, the sleep timer, and what each press does |
| `youtube.js` | Where the video is, jumping in it, skipping adverts |
| `shelf.js` | Favourites, videos to go on with, recent apps, and the volume at night |
| `sponsor.js` | Where sponsor parts are in a video |
| `search.js` | Names of videos, and searching. It asks for results for India (`regionCode`) |
| `setup.js` | The first start: finds the TV |
| `public/` | What the phones show. `style.css` and `kosh.js` come from [Kosh Management](https://github.com/parekh-sanket/kosh-management): please do not change them here |
| `tv-app/` | The app for the TV itself |
| `test/` | The tests, a pretend TV and a pretend YouTube |
| `.claude/skills/tv-remote/` | What we learned: how to develop, test and release, and all edge cases |

## With Claude

This project brings a **skill** for [Claude Code](https://claude.com/claude-code). It knows the rules, the checks for each kind of change, the sizes of phones, and what has gone wrong before.

1. Open the folder of the project in Claude Code. It finds the skill by itself.
2. Say what you want, for example *"Add a button for subtitles"*. Or call the skill by its name: `/tv-remote`.

| Page | |
|---|---|
| [Development](.claude/skills/tv-remote/SKILL.md) | Where things are, rules, a new button step by step, releasing |
| [Testing](.claude/skills/tv-remote/testing.md) | Which check for which change, sizes of phones, a list for a real TV |
| [Edge cases](.claude/skills/tv-remote/edge-cases.md) | What has gone wrong before, so that it does not come back |

They are plain text and just as useful without Claude. Did you find a new edge case? Please add a line.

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
