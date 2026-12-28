# Typing

![What you type on the phone appears on the TV](../images/features/typing.jpg)

[Start page](../../README.md) · [All features](README.md)

With the TV's own remote, you choose one letter after the other with the arrows. Here you type as in any message, and the words appear on the TV at once.

## What it is good for

| | |
|---|---|
| **Searching in any app** | A film in Netflix, a song in a music app, a page in the web browser |
| **Signing in** | A long email address or password. Paste it from the notes or the password app of your phone |
| **Names and codes** | The Wi-Fi password of the TV, a voucher, an activation code |
| **Your own language** | Gujarati, Hindi or any other keyboard of your phone, and emojis, if the app on the TV takes them |
| **Speaking** | The microphone of the phone's keyboard writes for you |

## How to use it

![A big button appears when the TV has a text field open](../images/features/typing-ready.jpg)

1. On the TV, choose a text field, such as a search box or a login.
2. The phone notices it: a dot shows on **Type**, and a big **Type on the TV** button appears. Tap one of them.
3. Tap the box and write. The words appear on the TV while you type.
4. Tap **Enter** when you are done.

| Button | What it does |
|---|---|
| **Enter** | Sends it, like the search or Enter key on the TV, and closes the page |
| **Delete** | Takes away one letter. When your box is empty, it goes on with letters that were on the TV before |
| **Clear** | Takes away everything you typed here |
| **×** | Closes the page. What you typed stays on the TV |

**Small things that help**

- Correct a word in the middle, and the TV corrects it too.
- The keyboard opens only when you tap the box, so it never covers the page by surprise.
- The keyboard never hides the box or the buttons: the page makes itself smaller.

## How it works

- The phone compares the box with what it has already sent, and sends only the change: how many letters to take away at the end, and which to add. So corrections and pasted text work too.
- Changes are collected for 0.06 seconds, and sent in order.
- The phone's automatic correction is off in this box, because it would spoil emails and passwords.
- What you type goes to your TV only. It is not kept, and never written down in the notes of the program.

Code: `typed()` in `public/page.js`, `text()` and `enter()` in `tv.js`.

## Limits

- It works in fields that use the keyboard of the TV. An app that draws its own keyboard may not take it. Use Arrows there.
- The remote uses plain `http`. Type passwords only on a Wi-Fi you trust.

## If it does not work

| | |
|---|---|
| Nothing appears on the TV | Choose the text field on the TV first, so that the TV shows its own keyboard. Then try again |
| Letters are missing or double | Tap **Clear** and type again. Please report it, with the name of the app |
| The big button does not appear | Some apps do not tell the TV about their field. **Type** at the top is always there: try it |
