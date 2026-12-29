# For you: favourites, continue watching, recent apps

[Start page](../../README.md) · [All features](README.md)

![Favourites, videos to go on with, and recent apps](../images/features/for-you.jpg)

The tab with the star. The first page stays as it is.

## How to use it

| | |
|---|---|
| **On the TV now** | The YouTube video that plays. Tap its star to keep it |
| **Favourites** | Tap **Choose** for apps. One tap opens an app or plays a video. Tap the star again to take a video away |
| **Continue watching** | YouTube videos that were not finished, with the place. A tap goes on from there, the cross takes one away |
| **Recent apps** | The last 12. A tap opens one, the cross closes it on the TV and takes it off the list |

![One tap, and the video plays on from the same place](../images/features/continue.jpg)

The lists count for everybody at home, and stay when the TV is off.

## Quiet at night

![Choosing the loudest volume, and what happens above it](../images/features/night.jpg)

**More**, **Quiet at night**: the loudest volume (10, 15, 20 or 30), and from when (9, 10 or 11 PM). It ends at 6 AM. Off until you choose a number. The remote then does not go above it. It does not turn a louder TV down, and the TV's own remote can do what it wants.

## How it works

- `shelf.js` keeps the lists in `config.json`, on the TV or the computer where the remote runs. Nothing goes to the internet.
- The place in a video comes from YouTube every half second, but is written down once a minute and when the video stops, because the memory of a TV wears out. If the TV loses power, up to a minute is lost.
- Left out: the first 30 seconds, videos shorter than 2 minutes, adverts, and videos seen to the end.
- If YouTube starts a video at the beginning all the same, the remote moves it once.
- The hours of the night follow the clock of the phone that chose them.

## Limits

- **Continue watching** and favourite videos are only for YouTube. Other apps do not say what they play.
- **Recent apps** is a list of the remote's own: what was on the screen since it was installed. It does not know which of them the TV still keeps in memory.
- Closing an app and going on with a video are tested with the pretend TV. They have not been tried on a real one yet. Please [tell us](../../../../issues/new/choose).
