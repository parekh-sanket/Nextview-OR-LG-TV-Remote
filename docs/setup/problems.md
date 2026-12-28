# Problems

[Start page](../../README.md) · [Setup](README.md) · **Problems**

## The phone does not open the page

Check these, in this order:

1. Is the TV on? Or the computer awake, if it runs there?
2. Is `:8080` at the end, and `http://` at the start, not `https://`?
3. Is the phone on the same Wi-Fi? Not mobile data, not a guest Wi-Fi?
4. Open **TV Remote** on the TV. Does it show another address than before? Use the new one.
5. On a computer: is `npm start` still running, and may Node accept connections?
6. In the router, "AP isolation" or "client isolation" must be off.

## Setting up

| What happens | What to do |
|---|---|
| The TV refuses the login in Developer Mode | Use the LG **developer** account of [Step 1](on-the-tv.md#step-1-get-developer-mode-on-the-tv), with email and password |
| "The TV does not give its key" | **Key Server** goes off when you leave Developer Mode. Open the app, switch it on, keep it open |
| "That passphrase does not open the key" | Read it on the TV again. It can change when Developer Mode is switched on again |
| "No TV found" on the computer | Turn the TV on, or give its address: `npm run setup -- 192.168.1.20` |
| "Port 8080 is in use" | The remote may be running already in another window |
| The TV never asks for permission | Open **TV Remote** on the TV, or start `npm start` again, while the TV is on |

## Every day

| What happens | What to do |
|---|---|
| It worked, and now the address is different | The router gave the TV a new one. Make a new shortcut. To stop this, reserve an address for the TV in the router |
| It does not come back after the TV was off | Wait 2 minutes. Then open **TV Remote** on the TV once |
| The app is gone from the TV | Developer Mode ended, and the TV then removes such apps. Do [the setup](on-the-tv.md) again |
| "Too many tries" | Wait 10 minutes |
| PIN forgotten | See [The PIN](../features/pin.md#how-to-use-it) |
| No vibration on an iPhone | Settings, **Sounds & Haptics**, **System Haptics** |

## One feature does not work

Each feature page ends with its own help: [YouTube](../features/youtube.md#if-it-does-not-work), [searching](../features/youtube-search.md#if-it-does-not-work), [adverts](../features/youtube-ads.md#if-it-does-not-work), [typing](../features/typing.md#if-it-does-not-work), [touch and buttons](../features/remote.md#if-it-does-not-work), [apps](../features/apps-and-inputs.md#if-it-does-not-work), [power](../features/power-and-timer.md#if-it-does-not-work).

Still stuck? [Tell us](../../../../issues/new/choose), with the brand of the TV and its webOS version. Leave out your PIN, keys and passphrase.
