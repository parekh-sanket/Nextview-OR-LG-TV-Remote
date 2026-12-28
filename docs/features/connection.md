# When the Wi-Fi is bad

[Start page](../../README.md) · [All features](README.md)

A remote that acts late is worse than one that does nothing. So the rule is: **nothing piles up**.

## What you may see

| On the phone | Meaning |
|---|---|
| Connecting | The phone looks for the program. Mostly a moment |
| The TV does not answer, or No connection | The phone does not reach the program |
| Looking for the TV | The program runs, but does not reach the TV |
| Look at the TV | The TV asks for permission. Choose Allow or Yes there |
| The TV is off | It answered, and is in standby, or it does not answer |

## How it works

- **A held button** goes only 4 steps ahead of the answers. When the Wi-Fi stops for some seconds, the TV does not run on after you let go.
- **Movement** older than half a second is forgotten.
- **Waking up:** what you press while the phone is just connecting still counts, for 1.5 seconds.
- **A dead line** is noticed after about 7 seconds by the phone and about 8 by the program. Both then connect again by themselves.
- **Another address:** if the router gives the TV a new one, a program on a computer finds the TV again by its ID.
- **Opening:** the whole page comes in one small piece, so it does not appear bit by bit.

Code: `room()` and `connect()` in `public/page.js`, `run()` in `tv.js`. Tests: `test/trouble.test.js`.

## What helps

- Phone, TV and computer in the same Wi-Fi, not the guest one.
- Reserve a fixed address for the TV in the router. Then shortcuts never break.
- Switch off "AP isolation" or "client isolation" in the router, if it has it. It stops devices from seeing each other.
