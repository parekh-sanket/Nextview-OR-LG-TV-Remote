# What has gone wrong before

Most of these really happened in this project, the others were found in time. Read the part for what you change.

## Touch

- Two quick taps zoomed the page on an iPhone. The page takes the second tap itself. Keep that when adding buttons.
- Two fingers on the mouse pad must not zoom or press.
- A held arrow with bad Wi-Fi: 33 presses came after letting go. A phone may only be a few steps ahead of the answers.
- A slide off a button is not a press.
- An arrow sign at the rim of the ring was cut off and could not be tapped.
- A class for "pressed" had the same name as the Down arrow, and the arrow jumped. Look for a name before using it.

## Keyboard

- It must open only when the person taps a text box, never by itself.
- With it open, the box **and its buttons** have to stay in view, also on 320 wide.
- Delete and Clear keep it open if it was open.
- No correcting of words: it spoils emails and passwords.

## Opening the page

- A page that asks the server first is black until the TV answers. The phone keeps the page (`Cache-Control`), and `data-version` and `renew()` fetch a new one.
- Without the TV: all pages open, the last apps are shown, settings can be changed, and it connects by itself later.
- The logo (`#wait`) leaves as soon as the page works. It never waits for the TV.
- Do not send a date with the page: a TV that has just started can have a wrong clock.
- An icon on an iPhone has its own storage. It has to be opened once with the TV on.
- Safari holds on to a dead line for 5 to 12 seconds. A small question (`probe`) goes before each new line.
- One name used twice in the scripts stops the whole page. `npm test` reads all scripts together for this.

## Sizes

- Words outside buttons on Android: wider letters and larger text. See [testing.md](testing.md).
- Fixed widths side by side do not fit at 280 and 344. Use `min(…px, …vw)`.
- Larger buttons for large phones also reached narrow, high ones. Check both when you use `roomy`.
- A tablet or an open Fold got the drawing of a phone that is only for computers. A finger (`pointer: coarse`) decides, not the width.
- App names, video titles and names of inputs can be very long, or empty. Pictures of apps can be missing.
- "Back" and "Home" lose their words on low screens, but never their signs.

## Older phones

- One new word in the JavaScript, and an old phone cannot read **any** of it: only the logo, for ever. `old.js` runs first and tells the person.
- Before Chrome 123 there is no `light-dark()`, before 111 no `color-mix()`. `forOlder()` in `server.js` writes them in an older way, only in the exact form it knows. Its test says if something is left.
- Before Chrome 102 there is no `inert`. `old.js` adds it.
- In older Chrome a button with `display: flex` does not make its children as wide as itself. Long names ran into each other: give them `max-width: 100%`.
- Safari does not take `var()` as the easing of `animate()`. Read the real value first.
- `overflow: clip`, `:has()`, regular expressions with `(?<=`, `.at()`: look up the version of Safari first.

## The link to the TV

- The TV answers "hello" without an id.
- Its address changes. It is found again by its ID, and **another device at the old address never gets the key**.
- The TV can leave in the middle of anything: while a line opens, while the sound is off for an advert, just before the sleep timer. Each has a test in `test/trouble.test.js`.
- The remote on the TV cannot turn the TV on: it is off too. Say so instead of trying.

## YouTube

This is not an official way in, so expect it to change.

- Two adverts in a row, and an advert before the video. Jumping during an advert must do nothing.
- The state 1082 means "skipped", not "still an advert".
- Skip only when YouTube allows it. The remote presses the button, it does not block adverts.
- Sound off during adverts: it has to come back when the TV goes off, the line drops, or this program stops.
- An old report in the middle of pressing sent the jump to the wrong place.
- The stream is cut anywhere, also in the middle of an emoji.
- A search that is answered late must not open YouTube over something else.
- In other apps jumping is only arrow keys, and some want OK after it.

## PIN

- A thousand tries at one moment were all checked. Now 5 for each phone and 20 in all, in 10 minutes. Count before checking.
- Only from this page, only from the home network, only under our own name (this stops other web pages).
- What is behind the PIN or a pop-up cannot be reached, also not with a keyboard.

## On the TV itself

Tried on webOS 7.5.9.

- Node 12: no `fetch`, `AbortController`, `.at()`, `randomUUID`. See `tv-app/old.js`.
- A repeated task starts it in the background, 5 minutes at the shortest, and calls only once. So there are five, and each is made new.
- Installing removes the tasks. `npm run put` starts the service again.
- "The TV does not answer" is not "the first time": the installer stops, or all phones would be signed out.
- Installing the ready file by hand starts with a new PIN and no phones.
- Developer Mode ends after a time and the TV removes the app. `tv-app/lease.js` extends it once a day.
- The disk can be full, and the clock wrong.

## Ways of working that failed

- Looking at an old demo without knowing it. Restart it, and check that it shows the change.
- Several browser checks at once. The computer nearly froze, and a good test failed.
- "No problems" from a check that looked only at normal letters.
