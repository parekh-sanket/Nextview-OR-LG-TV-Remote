# Testing

## Which checks for which change

| You changed | Run |
|---|---|
| Anything | `npm test` |
| `server.js`, `tv.js`, `youtube.js`, `search.js`, `tv-app/` | also `npm run test-old` (the Node of the TV) |
| `public/page.css`, `index.html`, any text on the screen | also `npm run screens`, with `-- --safari`, and `-- --wide` |
| Letters, or a longer text | also `npm run screens -- --text=1.3` |
| `public/page.js`, a button | also `npm run taps`, and with `-- --safari` |
| `#wait` in `index.html` (the logo) | `node test/opening-pictures.js` makes the opening pictures again |

`screens` and `taps` need a browser, once: `npm i --no-save playwright-core`, Google Chrome, and `npx playwright-core install webkit` for `--safari`.

**One check at a time.** They open real browsers. Several at once can freeze the computer of the person, and a busy computer makes good code fail. If a test fails, run it alone some times before you believe it or excuse it.

## What they do

- **`npm test`**: pretend TV and YouTube, no browser. PIN, link to the TV, adverts, timers, lost Wi-Fi.
- **`npm run screens`**: opens the remote once and drags the window through 120 sizes of phones (77 more with `--wide`), without loading again. On eight pages at each step it looks for words outside their button, things on top of each other, buttons cut off by their box, and rows that are too wide.
- **`npm run taps`**: presses every button on four sizes and checks that **the TV heard it**, not only that the button is there.

## Sizes that matter

Points, not pixels. The height is what is left under the address bar.

| Phones | Size |
|---|---|
| Galaxy Fold, closed (older / newer) | 280x600 / 344x760 |
| iPhone SE (first), very small Android | 320x454 |
| iPhone 8, SE 2 and 3 | 375x553 |
| Older Vivo, Realme, Samsung | 360x560 |
| Galaxy S25 and many Vivo, Realme, Oppo | 360x660 |
| iPhone 12 to 17 | 390x664 to 402x681 |
| Galaxy S25 Ultra, OnePlus, Pixel | 412x771 |
| iPhone Pro Max | 440x763, 440x956 from the home screen |
| Sideways | 740x360 |
| Fold open, tablet | 673x720, 1000x800 |

## Android is not a small iPhone

- **Its letters are wider** (Roboto). On a Mac the page gets the letters of the Mac, and everything seems to fit. Download Roboto and use `npm run screens -- --font=Roboto.ttf`.
- **Many people set larger text.** Samsung Internet makes only the letters larger, not the page. Try `--text=1.3` and `--text=2`.
- **Its address bar takes room**, so the page is lower than the screen.
- **Older Chrome makes the page lower when the keyboard opens.** That is not a phone held sideways.

## Look at it

`npm run screens -- --pictures=/tmp/pictures`, then open some: 280, 360 and 440 wide, dark and light. Ask: Is something cut off? Is there a large empty hole? Are the gaps even? Would a parent find the button?

Once every number was fine, and two buttons were cut off at the side. Only the picture showed it, and then the check was improved. If you see something the check does not, teach the check.

**Does a check that finds nothing work at all?** Break something on purpose, see it complain, and undo that.

## By hand, on a real phone and TV

The demo answers only on the same computer. For a phone, use `npm start` on a computer or the app on the TV.

- [ ] Open it from the home screen with the TV on, and with the TV off: never a black page
- [ ] Mouse pad, scrolling, arrows. Hold an arrow, let go: it stops at once
- [ ] Double tap: the page does not zoom
- [ ] Type in a search box on the TV
- [ ] A YouTube video with adverts: Skip by itself, sound during adverts
- [ ] Jump 10 seconds in YouTube and in another app
- [ ] Turn the TV off and on, and lock the phone for some minutes: it connects again by itself
- [ ] Two phones at the same time
