# How it works

## The link to the TV

`tv.js` keeps one secure WebSocket open to the TV (port 3001), the way LG's own phone app does. The first time, the TV asks for permission and gives a key. Pointer and buttons use a second connection that the TV offers. If the address changes, the TV is found again by its ID (SSDP). Switching on uses Wake-on-LAN.

The phones talk to `server.js` over a WebSocket. Movement is joined while the TV is busy, and a phone sends only a few steps ahead, so nothing piles up when the Wi-Fi stops for a moment.

## The page on the phone

- **One piece.** `server.js` puts styles and scripts into the page and sends it compressed. The phone keeps it, so it opens at once, also while the TV is off. When it connects, it hears the version of the TV and fetches a new page if there is one.
- **Older browsers.** `forOlder()` in `server.js` writes new kinds of colours in a way that Chrome from 2021 knows. `public/old.js` runs first and tells phones before iOS 15 or Chrome 88 that they are too old.
- **Every size.** The middle part looks at its own height and becomes `roomy`, `small` or `tiny`. If the phone makes letters larger, the page follows up to a fifth, and not at all on the narrowest phones.

## YouTube

`youtube.js` connects like a phone that casts to the YouTube app of the TV. It is told where the video is, that an advert plays, and when Skip is allowed. This is not an official way. In other apps, jumping sends arrow keys.

## On the TV itself

Learned on webOS 7.5.9 with Node 12.21:

- An app of Developer Mode may bring a service, and the service may listen for phones on the Wi-Fi.
- A service is stopped when it is idle. An open activity and a long `idleTimeout` keep it running.
- A task for "the TV has started" is refused for such an app. A repeated task is allowed, 5 minutes at the shortest. It starts the service without a screen, also after the TV was off.
- A task calls only once, whatever it says about repeating. So there are five, a minute apart, each made new after it has called.
- Tasks of the kind "background" wait in a line that one unfinished task can block. "foreground" ones do not wait, and still show nothing.
- Installing a new version removes the tasks. So `npm run put` starts the service again.
- Developer Mode ends after a time, and the TV then removes the app. `tv-app/lease.js` extends it once a day at the address the Developer Mode app uses.

While it runs, `curl http://127.0.0.1:8079/` on the TV tells how it is.
