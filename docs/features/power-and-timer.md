# Power and sleep timer

![Turning on, and the timer](../images/features/power.jpg)

[Start page](../../README.md) · [All features](README.md)

## Off, or only the screen

Tap the power sign at the top left:

- **Turn off** switches the TV off.
- **Screen off** makes the picture dark while the sound goes on. Good for music. To see the picture again, choose **Turn the screen on**.

## On

This works only when the remote [runs on a computer](../setup/on-a-computer.md). On the TV itself, the program is off together with the TV, so use the TV's own remote.

1. On the TV, allow **Turn on via Wi-Fi** in the settings. The place and the words differ between TVs.
2. Tap **Turn on** in the remote. It can take 20 seconds.

The computer sends a wake-up call (Wake-on-LAN) to the hardware address of the TV, every half second for about 6 seconds. `npm run setup` finds that address while the TV is on.

## Sleep timer

![The time it goes off, and turning only the screen off](../images/features/sleep.jpg)

**More**, **Switch off by itself**: 30 minutes, 1 hour or 2 hours. The top of the first page then shows when. It counts for the whole home, and goes on when every phone is closed.

What it takes care of:

- Switching the TV off by hand ends the timer after 3 minutes, so it does not go off the next evening.
- If the line to the TV is gone at that moment, it tries again for 2 minutes.
- If the computer was asleep and wakes up much later, it does **not** switch off a TV that somebody is watching.
- It survives a restart of the program.

Code: `power()` and `screen()` in `tv.js`, `check()` in `server.js`.

## If it does not work

| | |
|---|---|
| "The TV did not wake up" | Is **Turn on via Wi-Fi** allowed? Was the TV cut from the power? Then only its own remote works. A TV on a cable has another hardware address: run `npm run setup` again |
| The timer did nothing | The program has to run at that moment. A sleeping computer cannot do it |
