# Adverts in YouTube

![An advert is skipped as soon as YouTube allows it](../images/features/youtube-ads.jpg)

[Start page](../../README.md) · [All features](README.md) · [YouTube](youtube.md) · [Searching](youtube-search.md) · [Playing](youtube-playing.md) · **Adverts**

## What it does

- **Skip adverts** (on from the start). As soon as YouTube shows its own **Skip** button, the remote presses it for you.
- **Sound during ads** (stays on from the start). Choose **Off**, and the TV is silent while an advert plays. The sound comes back after it.

- **Sponsor parts in videos** (off from the start). Choose **Skip them**, and the remote jumps over the part where somebody in the video advertises something.

All are under **More**, count for everybody at home, and work **without any phone open**, as long as the program runs.

## What it does not do

It is **not an ad blocker**. Adverts still start. Those without a Skip button, or the first seconds before Skip appears, play to their end. Silence helps there. For no adverts at all there is YouTube Premium.

It works only in the YouTube app, not in other apps.

## How it knows

YouTube tells every connected remote control that an advert has started, and whether it may be skipped already:

```mermaid
flowchart TD
  A["YouTube: an advert plays"] --> B{"May it be skipped?"}
  B -- "Not yet" --> C["Wait. Silent, if you chose that"]
  C --> D["YouTube: now it may"]
  B -- "Yes" --> E["Press Skip"]
  D --> E
  C --> F["It ends by itself"]
  E --> G["Sound back. Ask where the video is"]
  F --> G
```

It does not look at the picture and does not listen to the sound. It reads two messages, `adPlaying` and `onAdStateChange`, with the word `isSkipEnabled` in them. The remote waits for that word, and never presses blindly.

**Two adverts in a row:** each is skipped, with at least 1.5 seconds between the presses.

**Silence that never stays:** before the TV is muted, the program writes down that it did so. If the TV goes off, the line drops or the program stops in the middle, it gives the sound back afterwards. If you had muted the TV yourself, it stays muted.

Code: `event()` and `autoSkip()` in `youtube.js`, `sound()` in `server.js`.

## Sponsor parts

![Switched on under More, and a part that was skipped](../images/features/sponsor.jpg)

Where they are comes from [SponsorBlock](https://sponsor.ajay.app), a free list that people fill in. A video nobody has marked is played as it is, and new or little-known videos often are not marked.

- **What goes out:** the first 4 letters of a scrambled name of the video. The answer has many videos, and the remote picks the right one. So SponsorBlock does not learn which one you watch, only the internet address of your home. Nothing is asked while this is off.
- Each part is skipped once. Go back into it, and it plays.
- If the list does not answer, the video simply plays.

Code: `sponsor.js`, and `follow()` in `server.js`. The data of SponsorBlock is under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): for use at home, not for selling.

## How sure is it?

The tests with a pretend YouTube cover single adverts, two in a row, adverts before the video, and lines that drop. Sponsor parts are tested the same way. On the real TV, the line to YouTube works, but nobody has written down a real advert being skipped yet. Please [tell us](../../../../issues/new/choose) what you see.

## If it does not work

| | |
|---|---|
| Adverts are not skipped | Is it on **By itself** under **More**? Does **Video** show the name of the video? If not, see [YouTube](youtube.md#if-it-does-not-work) |
| Only some are skipped | The others have no Skip button |
| The TV stays silent | Tap mute on the remote. Please report it, with what happened before |
