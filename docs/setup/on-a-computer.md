# Set it up on a computer

[Start page](../../README.md) · [Setup](README.md) · **On a computer** · [On the phone](phone.md) · [Problems](problems.md)

About 5 minutes. No Developer Mode needed. The remote works only while this computer is on and awake.

## Step 1. Start it

1. Install [Node.js](https://nodejs.org) 20 or newer, and git.
2. **Turn the TV on.** It must be on the same Wi-Fi as the computer.
3. In a terminal:

```sh
git clone https://github.com/parekh-sanket/Nextview-OR-LG-TV-Remote.git
cd Nextview-OR-LG-TV-Remote
npm install
npm start
```

4. **The TV asks for permission. Choose Yes or Allow on it**, with its own remote.
5. If the computer asks whether Node may accept connections, allow it. Otherwise the phones cannot reach it.

The terminal then shows something like this:

```
Open this on a phone on the same Wi-Fi:
  http://192.168.1.40:8080
PIN: 1234
```

That is the address of **this computer**, and **8080** is the port. Leave the terminal open. `Ctrl C` stops the remote.

## Step 2. Open it on your phone

**[On the phone](phone.md)**: open the printed address, type 1234, and choose your own PIN.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the remote on port 8080 |
| `npm run awake` | The same, and keeps a Mac from falling asleep by itself |
| `npm run setup -- 192.168.1.20` | Uses the TV with this address, if it was not found |
| `npm run pin -- 5678` | Sets a new PIN and signs out every phone. Stop the remote first |
| `npm run demo` | A trial with a pretend TV, on port 8090 |

## Turning the TV on from the phone

Allow **Turn on via Wi-Fi** in the settings of the TV. [More about power](../features/power-and-timer.md)

## Try it without a TV

```sh
npm install
npm run demo
```

Open <http://localhost:8090> **on the same computer** and type **1234**. A pretend TV answers, so you can press everything. A phone cannot open this trial.
