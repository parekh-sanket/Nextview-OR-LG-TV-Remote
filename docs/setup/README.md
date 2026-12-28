# Setup guide

[Start page](../../README.md) · **Setup** · [Features](../features/README.md)

## 1. Choose where it runs

TV Remote is one small program. It has to run somewhere at home, and the phones open its page. There are two places:

| | 📺 **On the TV** (best) | 💻 **On a computer** |
|---|---|---|
| A computer has to stay on | No, only for installing | Yes |
| Needs LG's Developer Mode | Yes | No |
| Can switch the TV on | No, use the TV's own remote | Yes, if the TV allows it |
| Good for | Every day | Trying it |
| Time | About 20 minutes | About 5 minutes |
| **Guide** | **[Set it up on the TV](on-the-tv.md)** | **[Set it up on a computer](on-a-computer.md)** |

Only looking? [Try it without a TV](on-a-computer.md#try-it-without-a-tv).

## 2. Open it on the phones

**[On the phone](phone.md)**: the address, the PIN, and the icon on the home screen. It is the same for both ways.

## Which address and which port?

The phone always opens **the address of the place where the program runs**, with **`:8080`** at the end:

| It runs … | Open on the phone | Whose address is that? |
|---|---|---|
| On the TV | `http://192.168.1.20:8080` | The **TV's**. The app on the TV shows it |
| On a computer | `http://192.168.1.40:8080` | The **computer's**. `npm start` prints it |
| As a trial, `npm run demo` | `http://localhost:8090` | Only on that computer, not on a phone |

The numbers `192.168.1.20` and `192.168.1.40` are examples. Yours are different.

<details>
<summary>All ports, for the curious</summary>

| Port | Where | For what |
|---|---|---|
| **8080** | TV or computer | **The page for the phones. The only one you need** |
| 8090 | Computer | The trial with a pretend TV |
| 3001 | TV | How the program talks to the TV. It is part of the TV |
| 9922, 9991 | TV | Developer Mode, only for installing |
| 8079 | Inside the TV | Tells how the program is. Cannot be reached from outside |

On a computer you can change 8080: stop the remote, change `"port"` in `config.json`, and start it again.

</details>

## If something does not work

[Problems](problems.md)
