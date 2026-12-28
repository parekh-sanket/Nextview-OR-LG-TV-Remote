# Running on the TV

![What the app on the TV shows](../images/tv-screen.jpg)

[All features](README.md) · [How to install it](../../README.md#way-1-install-it-on-the-tv)

The TV can run the remote itself. No computer has to be on.

## Three ways it starts

| | |
|---|---|
| **With the TV** | By itself, in the background. It can take up to 2 minutes |
| **After a stop** | If the TV closes it, the TV starts it again, usually within a minute |
| **By hand** | Open **TV Remote** among the apps. It also shows the address for the phones |

Nothing shows on the TV when it starts by itself, and what you watch goes on. It used about 30 MB of memory on the TV it was tried on.

## How it works

LG does not let such an app ask for "start me with the TV". What is allowed is a task that starts a program after 5 minutes. So `tv-app/service.js` keeps **five tasks, one minute apart**, and makes each new after it has run. The TV keeps them while it is off.

More of what we learned about these tasks is in [How it works](../HOW-IT-WORKS.md#on-the-tv-itself).

## Developer Mode and its time

Apps that are not from LG's store need Developer Mode, and it ends after a time: 1000 hours, about 41 days, on the TV it was tried on. Then the TV removes the app.

So the program extends it **once a day** while the TV is on, at the same address of LG as the button **Extend Session Time**. If that fails, it tries again after an hour. **More** shows the days that are left, and warns below 14.

It still ends if the TV is not used for longer than that, or if LG changes this. Then [install it again](../../README.md#way-1-install-it-on-the-tv).

Code: `tv-app/lease.js`.

## Updating

| | Your PIN, phones and Google key |
|---|---|
| `npm run put` in `tv-app` | Stay |
| The ready file `tv-remote.ipk` | Start again: PIN 1234, and the key has to be pasted again |

## Looking inside

With a terminal on the TV, `curl http://127.0.0.1:8079/` tells since when it runs, its tasks and its last notes. It answers only on the TV itself. There is no PIN, no key and nothing you typed in it.
