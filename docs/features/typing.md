# Typing

![Typing on the TV with the phone](../images/features/typing.jpg)

[All features](README.md)

## How to use it

1. On the TV, choose a text field, such as a search box or a login.
2. On the phone, tap **Type**. When the TV has a text field open, a dot shows on that button, and a big **Type on the TV** button appears.
3. Tap the box and write. The words appear on the TV while you type.
4. **Enter** sends it. **Delete** takes away one letter, also letters that were on the TV before. **Clear** empties what you typed here.

You can also paste, for example a long email address, or use the microphone of the phone's keyboard.

## How it works

- The phone compares the box with what it has already sent, and sends only the change: how many letters to take away at the end, and which to add. So corrections and pasted text work too.
- Changes are collected for 0.06 seconds, and sent in order.
- The phone's automatic correction is off in this box, because it would spoil emails and passwords.
- What you type goes to your TV only. It is not kept, and never written down in the notes of the program.

Code: `typed()` in `public/page.js`, `text()` and `enter()` in `tv.js`.

## Limits

- It works in fields that use the keyboard of the TV. An app that draws its own keyboard may not take it. Use Arrows there.
- The remote uses plain `http`. Type passwords only on a Wi-Fi you trust.
