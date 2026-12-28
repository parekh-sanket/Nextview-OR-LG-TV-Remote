# YouTube

![Search on the phone, watch on the TV](../images/features/youtube.jpg)

[Start page](../../README.md) · [All features](README.md) · **YouTube** · [Searching](youtube-search.md) · [Playing](youtube-playing.md) · [Adverts](youtube-ads.md)

The remote knows what plays in the YouTube app of the TV, and can control it to the second. This page explains how. The other three pages explain each part.

## What works with and without extras

| | Nothing extra | With a [free Google key](youtube-search.md#the-free-google-key) |
|---|---|---|
| Name, time and bar of the video | Yes | Yes |
| Jump, play, pause, next, speed | Yes | Yes |
| Skip adverts, silence | Yes | Yes |
| Paste a link to play it | Yes | Yes |
| Search, results on the TV | Yes | Yes |
| Search, results on the phone | No | Yes |

You never sign in to YouTube here. The TV keeps using the account that is signed in on the TV, also for its history and Premium.

## How it works

The YouTube app on a phone can control the YouTube app on a TV. The remote uses the same link.

```mermaid
sequenceDiagram
  participant R as TV Remote
  participant T as TV
  participant Y as YouTube
  R->>T: Which screen is your YouTube app? (home Wi-Fi)
  T-->>R: Its screen ID
  R->>Y: A pass for this screen, please
  Y-->>R: The pass
  R->>Y: Join, as a remote control
  Y-->>R: What plays, where, adverts (all the time)
  R->>Y: Jump, pause, next, skip
  Y->>T: Does it
```

1. **Finding the app.** The remote asks the TV over DIAL, a way for phones to find TV apps. The answer has the screen ID of the YouTube app.
2. **The pass.** YouTube gives a pass for that screen ID. It is kept in memory only, and asked again when YouTube refuses it.
3. **The line.** One connection stays open, and YouTube tells every change on it: a new video, playing, paused, an advert.
4. **Presses.** They go to YouTube on the internet, and from there to the TV. That takes a little longer than the arrows, which go straight to the TV.

The remote opens the line only while YouTube is the app on the TV. If a phone is looking, or skipping or silencing adverts is on, it stays open. Otherwise it closes.

### What it hears

| Message | Meaning |
|---|---|
| `nowPlaying` | Another video, or none |
| `onStateChange` | The place and the length, playing or paused |
| `adPlaying`, `onAdStateChange` | An advert, and whether Skip is allowed yet |
| `onPlaybackSpeedChanged` | The speed |
| `loungeScreenDisconnected` | The app on the TV was closed |

### What it says

`setPlaylist`, `addVideo`, `play`, `pause`, `seekTo`, `next`, `previous`, `setPlaybackSpeed`, `skipAd`, `getNowPlaying`

### When the line breaks

- YouTube says something at least every 30 seconds. After a minute of silence, the line counts as dead, and a new one is made.
- After a problem it waits 3 seconds. If joining fails again and again, it waits longer each time, up to a minute.

Code: `youtube.js`. Tests: `test/youtube.test.js`, `test/video.test.js`, with the pretend YouTube in `test/fake-youtube.js`.

## What was tried on a real TV

On webOS 7.5.9: finding the app, joining, reading the place of the video, and searching with a key. The rest is tested with the pretend YouTube. **Skipping a real advert has not been watched happening yet**, so tell us if it works, or does not, on your TV.

## Not official

YouTube does not describe this link for others, and may change it any day. Then the YouTube parts stop until somebody repairs them. All other parts of the remote go on working. Whoever uses it is responsible for following the terms of YouTube.

## Privacy

YouTube learns what it would learn from any phone that controls a TV: the videos you choose, and your address on the internet. It is told the name "TV Remote" and a random number, which is new each time the program starts. Small pictures and names of videos come from YouTube too.

## If it does not work

| | |
|---|---|
| No bar and no name in **Video** | Is YouTube really open, with a video playing? Wait 10 seconds. The program needs internet |
| "Open YouTube on the TV first" | The line is not there yet. Open the app on the TV and try again |
| "YouTube is not on this TV" | Install YouTube on the TV |
| It never finds the app | The TV and the program must be in the same Wi-Fi. Guest networks and "AP isolation" stop it |
