# The PIN

![Typing the PIN, and changing it](../images/features/pin.jpg)

[Start page](../../README.md) · [All features](README.md)

## How to use it

- Type it once on each phone. The phone then stays signed in for about 400 days.
- Everybody starts with **1234**. Change it under **More**, **Change the PIN**.
- After a change, your phone stays signed in, and **all others have to type the new one**. That is also the way to shut somebody out.

On a computer you can also set it with `npm run pin -- 5678`, while the remote is stopped. That signs out every phone.

**Forgotten?** A phone that is signed in can set a new one. On a computer, use the command above. On the TV without any signed-in phone, install the app again from `tv-remote.ipk`: it starts with 1234.

## How it works

- The phone gets a long random pass as a cookie. A page or a script cannot read it (`HttpOnly`), and other websites cannot use it (`SameSite=Strict`).
- The program keeps only a fingerprint (SHA-256) of each pass, in `config.json`. At most 30 phones are remembered, then the oldest has to type the PIN again.
- Wrong PINs: 5 for one phone and 20 for all together within 10 minutes. Then everybody new has to wait.
- Only devices with a home address may ask at all, and only under a name that belongs to a home network. That stops websites that try to reach into your Wi-Fi.

Code: `login()`, `known()` and `fine()` in `server.js`.

## Limits

- Anybody who is signed in can do everything, also change the PIN.
- The PIN itself is written in `config.json` as it is. Keep that file private.
- Without `https`, somebody who listens on your Wi-Fi could read it. Use a Wi-Fi you trust.
