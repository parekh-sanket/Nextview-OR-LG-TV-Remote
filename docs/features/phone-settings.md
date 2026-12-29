# Settings of a phone

![Settings, and the light look](../images/features/phone.jpg)

[Start page](../../README.md) · [All features](README.md)

Under **More**, **This phone**. Each phone keeps its own, and they are gone if you delete the data of the browser.

| Setting | Choices |
|---|---|
| Vibration | Android: off, light, strong. iPhone: off, on |
| Pointer speed | Slow, normal, fast |
| Scrolling | Like a phone, or the other way |
| Look | Dark or light |
| Animations | Off, fast, normal, slow. **Reduce Motion** in the phone's own settings switches them off too |

**When you speak, show results** also belongs to one phone. See [Searching](youtube-search.md#speaking).

## On the home screen

![The remote as an icon on the home screen](../images/features/home-screen.jpg)

Add the remote to the home screen and it opens like an app, without the bars of the browser:

- **iPhone:** Safari, **Share**, **Add to Home Screen**.
- **Android:** Chrome, menu, **Add to Home screen**.

**Open the new icon once while the TV is on.** The phone then keeps the page, so the remote opens at once, also when the TV is slow, off or not connected. It says that it is looking for the TV, and connects by itself when the TV is there. If the phone runs out of space it can throw the page away; then open it once with the TV on again. After an update of the remote it gets the new page by itself. The opening picture on an iPhone changes only when the shortcut is added again.

## Vibration on an iPhone

An iPhone does not let web pages vibrate. It gives a small knock only when a finger moves a real switch. So every button here carries an unseen switch. That is why:

- it is felt when the finger **leaves**, not when it goes down,
- there is only one strength,
- **System Haptics** must be on in the iPhone's settings, under **Sounds & Haptics**.

Android phones use the ordinary way, if vibration is on in the phone.

Code: `public/haptics.js`, and `showMine()` in `public/page.js`.
