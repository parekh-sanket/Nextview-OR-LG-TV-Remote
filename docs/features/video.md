# Video

![Video in any app, and in YouTube](../images/features/video.jpg)

[Start page](../../README.md) · [All features](README.md) · [Video in YouTube](youtube-playing.md)

## How to use it

Tap **Video** on the first page.

- **The two round buttons** jump back or ahead. Choose 10, 20, 30 or 40 seconds below.
- **The middle button** plays or pauses.
- **Slide** left or right over the free area to jump further.
- **Two quick taps** on the left or right side jump too.
- **OK**, for apps that want it after a jump.

## YouTube and other apps are different

| | YouTube | Other apps, such as Netflix or JioHotstar |
|---|---|---|
| How it jumps | To the exact second | Presses the arrow keys of the TV, about 10 seconds for each |
| A bar with the time | Yes | No, these apps do not tell where they are |
| Name of the video | Yes | No |
| OK after a jump | Never | In some apps |
| Needs internet | Yes | Not for the remote itself |

How far one arrow press goes is decided by each app. Ten seconds is usual, but not promised.

## How it works

- `skip` in `server.js` chooses the way: the YouTube link if there is one, otherwise `arrows()` in `tv.js`.
- Arrow presses go one after the other, 0.16 seconds apart, and at most 24 wait.
- If YouTube cannot be reached, jumping there falls back to arrow keys too.
