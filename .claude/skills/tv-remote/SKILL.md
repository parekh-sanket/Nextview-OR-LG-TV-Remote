---
name: tv-remote
description: How to develop, design, test and release TV Remote, the phone-browser remote for LG, Nextview and other webOS TVs in this repository. Use it for any change here - a new button or feature, a bug, the look or responsiveness on iPhone and Android, YouTube and adverts, the app on the TV, docs, or installing on a TV.
---

# Working on TV Remote

A phone opens a page from a small program that runs on the TV (or a computer), and the page is the remote. Nothing is installed on phones. People use it in the dark, with one thumb, on any phone of the last ten years. So: **quick, simple, and never a surprise on the TV.**

More pages, read them when you need them:

- [testing.md](testing.md): which checks to run for which change, and how
- [edge-cases.md](edge-cases.md): everything that has gone wrong before. **Read the part for what you change, before you change it**
- [`docs/HOW-IT-WORKS.md`](../../../docs/HOW-IT-WORKS.md): how it talks to the TV and to YouTube

## Start

```sh
npm install
npm run demo   # http://localhost:8090, PIN 1234, with a pretend TV
npm test
```

You do not need a TV. The pretend TV (`test/fake-tv.js`) and the pretend YouTube (`test/fake-youtube.js`) have the same conversation as the real ones, and write down what they were told.

**`npm run demo` reads the files once, when it starts.** Restart it after every change, or you look at the old version.

## Where things are

| Change | File |
|---|---|
| What the TV is told | `tv.js` |
| What a press does, PIN, sleep timer, sending the page | `server.js`, in `act` |
| Video position, jumping, skipping adverts | `youtube.js` |
| Searching videos | `search.js` |
| Favourites, continue watching, recent apps, quiet at night | `shelf.js` |
| Sponsor parts in videos | `sponsor.js` |
| The page on the phone | `public/index.html`, `public/page.js`, `public/page.css` |
| Message for phones that are too old | `public/old.js` (only words from before 2015) |
| The app on the TV | `tv-app/` |
| **Do not change** | `public/style.css` and `public/kosh.js`: they come from another project, Kosh |

## Rules that do not bend

1. **A press never waits.** Not for a movement, a picture, the internet or a slow TV. What waits must not pile up and arrive after the finger has left.
2. **No new packages, nothing that costs money.** Not for a user either.
3. **It runs on Node 12**, which is on the TVs, and on Node 20. `npm run test-old` checks this. New Node functions need a stand-in in `tv-app/old.js`.
4. **It runs on iOS 15 and Chrome 88 and newer.** Look up the version before using a new CSS or browser feature. The page has no `https`, so no service worker and no clipboard, and the microphone comes from the keyboard.
5. **Only at home, only with the PIN.** Do not weaken `atHome`, `ourName`, `same` or the limit on tries.
6. **Each fix comes with a check that fails without it.**
7. **Simple words on the screen**, short, without technical terms. "The TV does not answer", not "Connection error".
8. **Nothing private in the repository:** no PIN of a real home, addresses, keys, names of phones. The public PIN is 1234.

## Making a change

1. Read the part of [edge-cases.md](edge-cases.md) for it, and the code around it.
2. See the problem yourself first, in the demo or with a failing test.
3. Change as little as possible. Write like the code around it: few names, a comment only for *why*.
4. Think it through for each of these. Most bugs here came from one of them:
   - the TV is off, starting, or goes away in the middle
   - the Wi-Fi stops for some seconds
   - two phones press at the same time
   - an advert plays, or another app than YouTube is open
   - the finger stays down, taps twice, or leaves the button
   - the keyboard is open
   - the phone has kept an older version of the page
5. Run the checks that [testing.md](testing.md) names, one after the other.
6. **Look at pictures of the page**, small, middle and large. Checks do not see everything.
7. Change the page in `docs/features/` that describes it, and `docs/setup/` if the setup changes. **A new feature comes with its picture** in `docs/images/features/`, on its page and in the README. Take older pictures again if the change shows in them.

### A new button, for example

1. `public/index.html`: the button, with `aria-label` if it has only a sign.
2. `public/page.js`: on a press, `send({ k: 'name', … })`.
3. `server.js`, in `act`: check every value that comes from the phone, then tell the TV.
4. `test/remote.test.js`: what the pretend TV was told. Also: nothing happens with a wrong value.
5. `test/taps.js`: one line, so that it is pressed on every size of phone.

## The look

- Dark first; light has to work too. Colours come from the names in `style.css` (`--ink`, `--raised` …), never as fixed numbers.
- Buttons are at least 44 points where there is room, and never smaller than 32 high.
- The first page has only what is used every day. Everything else goes to **More**.
- Sizes: up to 1.2 times larger letters of the phone are followed, not more (`letters()` in `page.js`).
- Space: `.stage` gets `roomy`, `small` or `tiny` by its own height. Use these instead of new `@media` rules.
- Movements are short, only decoration, and follow the setting **Animations** and Reduce Motion of the phone (`kosh.setPace`).

## Releasing

Do these in this order, and only what the person asked for.

1. `npm test` and `npm run test-old` pass, and the checks for the change.
2. `cd tv-app && npm install && npm run pack` makes `download/tv-remote.ipk`, the file that others install. Do this after every change of `public/`, `*.js` or `tv-app/`, or people get the old version.
3. Look inside for private things. Only the PIN 1234 may be there:
   ```sh
   mkdir /tmp/look && cd /tmp/look && ar x "$OLDPWD/../download/tv-remote.ipk" && tar xzf data.tar.gz
   grep -rIohE 'AIza[0-9A-Za-z_-]{6}|"pin": ?"[0-9]{4}"|192\.168\.[0-9]+\.[0-9]+' . | sort | uniq -c
   ```
   (Run from `tv-app`. An example address in a text is fine, your own is not.)
4. Commit, and push or open a pull request. Say what you tried on a real TV and phone, **or that you did not**.
5. On your own TV: `cd tv-app && npm run put`. It keeps the PIN and the phones, and shows nothing on the TV. **Ask the person first**: somebody may be watching. Never commit the file it makes, your keys are in it.
6. Open the remote on a phone once with the TV on: it notices the new version by itself.

## Say it as it is

A check in a browser on a computer is not a real phone, and the pretend TV is not a real TV. Always say which of them you used.
