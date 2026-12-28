# Touch, arrows, buttons and volume

![The touchpad and the arrows](../images/features/remote.jpg)

[Start page](../../README.md) · [All features](README.md)

## How to use it

**Touch**

![Slide to move, tap to choose, scroll at the side](../images/features/mouse-pad.jpg)

| You do | The TV does |
|---|---|
| Slide one finger | The pointer moves. A faster finger moves it further |
| Tap | Chooses what the pointer is on |
| Slide on the strip at the right, or with two fingers | Scrolls. A quick slide rolls on for a moment |
| Tap an arrow of the strip | Scrolls one step |

**Arrows:** up, down, left, right and OK. Hold an arrow to repeat it.

**Always on top:** Back, Home, volume and mute. Hold + or − to go on. The remote remembers whether you used Touch, Arrows or Video last.

**Which one?** Arrows are best in Netflix, YouTube and other apps with rows of pictures. Touch is best in the web browser and in settings.

## How it works

- Buttons act when the finger goes **down**, not when it leaves.
- Pointer, scrolling and buttons use a connection of their own to the TV, so they never wait for anything else.
- A held arrow starts to repeat after 0.38 seconds, then about 8 times a second.
- Movement is added up while the TV is busy. The pointer can jump a little, but it never falls behind.
- A tap may move by up to 6 points and still counts as a tap, because a finger is never quite still.
- The volume number changes at once, and corrects itself when the TV answers. At most 3 steps wait, so the volume stops when you let go.

Code: `tv.js` (`point`, `scroll`, `button`, `volume`) and the touchpad part of `public/page.js`.

## If it does not work

| | |
|---|---|
| The pointer is too slow or too fast | **More**, Pointer speed |
| Scrolling goes the wrong way | **More**, Scrolling, **Other way** |
| No pointer is seen | Some apps hide it. Use Arrows |
| The volume shows – | The TV does not tell its volume, for example with some sound bars. The buttons may still work |
