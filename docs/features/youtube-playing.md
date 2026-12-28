# Playing YouTube

![Video in other apps, and in YouTube](../images/features/video.jpg)

[Start page](../../README.md) · [All features](README.md) · [YouTube](youtube.md) · [Searching](youtube-search.md) · **Playing** · [Adverts](youtube-ads.md)

## How to use it

Open a video on the TV, or tap one in the YouTube tab. Then choose **Video** on the first page.

| You do | What happens |
|---|---|
| Drag the bar | Jumps when you let go. The time shows while you drag |
| Round buttons | 10, 20, 30 or 40 seconds, back or ahead |
| Hold a round button | Goes on jumping |
| Slide over the free area | Jumps by 5 seconds for each short way |
| Two quick taps on a side | Jumps to that side, like in the YouTube app |
| The arrows with a line | The video before, or the next one |
| **1×** | The next speed: 1, 1.25, 1.5, 2, 0.75, and again 1 |

![Three presses become one jump, and dragging the bar](../images/features/jump.jpg)

**The queue:** tap **+** beside a video in the YouTube tab. It plays after the others. The queue belongs to YouTube on the TV, and is gone when the app is closed.

## How it works

**The time.** YouTube tells the place only when something changes, not every second. Between those moments, the remote counts by itself. So the bar moves smoothly without asking all the time.

**Quick presses become one jump.** Pressing +10 three times quickly does not send three jumps, which would each stop to load. The remote waits 0.22 seconds for another press and sends one jump of 30 seconds.

**No jumping back.** Right after a jump, the TV can still report the old place. For up to 2.5 seconds, the new place counts, until the TV says the same.

**Never into the next video.** If the video changes while a jump is waiting, the jump is dropped.

**During an advert** there is no bar and no jumping.

Code: `now()`, `seek()` and `skip()` in `youtube.js`.

## Limits

- Live videos: how far you can go back depends on the channel.
- The speed goes back to 1 in the remote when a new line to YouTube begins. The TV may still have the old one: tap the speed once.
- Not every video allows every speed.

## If it does not work

| | |
|---|---|
| Jumping presses arrows, and there is no bar | The line to YouTube is missing. See [YouTube](youtube.md#if-it-does-not-work) |
| The bar is a few seconds off | Pause and play once. YouTube then tells the exact place |
| Next does nothing | There is no next video in the list on the TV |
