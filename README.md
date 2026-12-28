![TV Remote: your phone is the remote](docs/images/hero.jpg)

# TV Remote for LG and Nextview TVs

Every phone at home becomes a remote for your webOS TV. It opens in the browser of an iPhone or Android phone, so **nothing is installed on the phones**. It is free, has no adverts and no account of its own, and works on your own Wi-Fi.

[Install it on the TV](#way-1-install-it-on-the-tv) · [Run it on a computer](#way-2-run-it-on-a-computer) · [Try it without a TV](#try-it-without-a-tv) · [Features](docs/features/README.md) · [Problems](#problems) · [Contribute](CONTRIBUTING.md)

## What it can do

![Arrows, video, apps, YouTube and more](docs/images/screens.jpg)

**The best parts**

- ⏭️ **Skips YouTube adverts by itself.** It presses Skip as soon as YouTube allows it, even with every phone closed.
- 🖱️ **Mouse pad with scrolling.** Your finger moves the pointer on the TV.
- 🎮 **Button view.** Arrows and OK, like an ordinary remote.
- ⌨️ **Type on the TV** with the keyboard of your phone.
- 🔎 **Search YouTube on the phone**, and play it on the TV.
- 📺 **Runs on the TV itself**, in the background. No computer has to stay on.

### Mouse pad and button view

![The mouse pad and the button view](docs/images/features/remote.jpg)

Change between them with one tap: **Touch**, **Arrows** or **Video**.

- **Mouse pad:** slide to move the pointer, tap to choose. A faster finger moves it further.
- **Scroll:** slide on the strip at the right, or with two fingers. A quick slide rolls on.
- **Button view:** up, down, left, right and OK. Hold an arrow to go on.
- **Always on top:** Back, Home, volume up and down, mute, power.

[More about touch and buttons](docs/features/remote.md)

### Type on the TV with your phone's keyboard

![What you type on the phone appears on the TV](docs/images/features/typing.jpg)

No more choosing letter after letter with the arrows.

- **Every key appears on the TV at once**, in searches, logins and the web browser.
- **Paste** a long password or email address.
- **Your own keyboard:** your language, emojis, and its microphone.
- **It tells you when:** a big **Type on the TV** button appears when the TV opens a text field.
- **Delete, Clear and Enter** work from the phone too.

[Everything about typing](docs/features/typing.md)

### YouTube adverts, skipped by themselves

![An advert is skipped as soon as YouTube allows it](docs/images/features/youtube-ads.jpg)

- **Automatic Skip** is on from the start. You do nothing.
- Two adverts in a row? It skips both, if they have a Skip button.
- **Silent adverts:** the sound can go off during an advert, and comes back after it.
- Rather press it yourself? Choose **I press it** under **More**.

It is not an ad blocker: adverts without a Skip button play to their end. [How it knows when to skip](docs/features/youtube-ads.md)

### YouTube on the TV, from your phone

![YouTube: search on the phone, watch on the TV](docs/images/features/youtube.jpg)

- **Search** by typing or speaking, or paste a link. [How](docs/features/youtube-search.md)
- **Tap a video** to play it on the TV, or **+** to put it in the queue.
- **Bar to drag**, to any second of the video.
- **Jump** 10, 20, 30 or 40 seconds, with two quick taps too.
- **Next, previous and speed**, from 0.75× to 2×. [More](docs/features/youtube-playing.md)

### Apps and HDMI

![The apps of the TV with their icons, and the inputs](docs/images/features/apps.jpg)

All apps of your TV, with the icons the TV gives. One tap opens them. Under **More** you change to HDMI. [More](docs/features/apps-and-inputs.md)

### Small things you will like

![Three presses become one jump, and dragging the bar](docs/images/features/jump.jpg)

- **Quick jumps add up:** +10 three times is one jump of 30 seconds.
- **Two quick taps** on a side of the video jump, like in the YouTube app.
- **Hold a button** to go on: arrows, volume, jumping.
- **It stops when you stop,** even on bad Wi-Fi.
- **Your last searches** are one tap away, and **+** puts a video in the queue.

![The time it goes off, and turning only the screen off](docs/images/features/sleep.jpg)

- **"Off at 10:30 PM"** on the first page, when the sleep timer is on.
- **Only the screen off,** and the music plays on.
- **All phones know the same:** change the volume on one, and the others show it.

[All 30 small things](docs/features/small-things.md)

### Everything else

| | |
|---|---|
| [**Video in other apps**](docs/features/video.md) | Play, pause and jump in Netflix, JioHotstar and others, with the arrow keys of the TV |
| [**Power**](docs/features/power-and-timer.md) | Turn off, or only the screen while the music goes on |
| [**Sleep timer**](docs/features/power-and-timer.md) | Off after 30 minutes, 1 hour or 2 hours, also with the phones closed |
| [**PIN**](docs/features/pin.md) | Typed once on each phone. You can change it on the phone |
| [**Whole family**](docs/features/pin.md) | Many phones at the same time, iPhone and Android |
| [**Vibration**](docs/features/phone-settings.md) | Feel each press, and small ticks while scrolling |
| [**Dark and light look**](docs/features/phone-settings.md) | Each phone keeps its own, with pointer speed and scroll direction |
| [**Opens like an app**](docs/features/phone-settings.md#on-the-home-screen) | With its own icon on the home screen |
| [**Starts by itself**](docs/features/on-the-tv.md) | With the TV, and again if the TV closes it |
| [**Extends Developer Mode**](docs/features/on-the-tv.md) | Once a day, so that the app stays on the TV |
| [**Bad Wi-Fi**](docs/features/connection.md) | Nothing piles up: the TV stops when your finger does |

[All features, one page each](docs/features/README.md)

## Which TVs

LG TVs with webOS, and TVs of other brands that use webOS, such as Nextview.

| | |
|---|---|
| Tried on | One Nextview TV with webOS 7.5.9 (webOS TV 22) |
| Should work | Other TVs from about webOS 6 (2021). Not tried yet: [tell us](../../issues/new/choose) if it works on yours |
| Does not work | Android TV, Google TV, Fire TV, Samsung |

Your phone and the TV must be on the same Wi-Fi.

## Two ways to use it

```mermaid
flowchart LR
  P["Phones<br/>(browser)"] -- "Wi-Fi" --> A["Way 1: TV Remote<br/>as an app on the TV"]
  P -- "Wi-Fi" --> C["Way 2: TV Remote<br/>on a computer"]
  A --> T["TV"]
  C -- "Wi-Fi" --> T
```

| | Way 1: on the TV | Way 2: on a computer |
|---|---|---|
| A computer has to stay on | No, only for installing | Yes |
| Needs LG's Developer Mode | Yes | No |
| Can switch the TV on | No, use the TV's own remote | Yes, if the TV allows it |
| Good for | Every day | Trying it, and developing |

---

## Way 1: Install it on the TV

About 20 minutes, once.

### Step 1. Get Developer Mode on the TV

1. Make a free **LG developer account** at [webostv.developer.lge.com](https://webostv.developer.lge.com) on a computer or phone. An ordinary LG or Google login may be refused on the TV.
2. On the TV, open the app store (**LG Content Store** or **Apps**), search for **Developer Mode** and install it.
3. Open Developer Mode and sign in with that account.
4. Switch **Dev Mode Status** on (1). The TV restarts.
5. Open Developer Mode again and switch **Key Server** on (2). **Leave the app open.**
6. Write down the **IP address** (3) and the **Passphrase** (4). Capital letters matter.

![Drawing of the Developer Mode app: status, key server, address and passphrase](docs/images/developer-mode.jpg)

### Step 2. Put TV Remote on the TV

Choose A or B.

**A. Without a terminal**

1. Download [**tv-remote.ipk**](download/tv-remote.ipk) (open the link, then the download button).
2. Install [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases) on your computer. It is a free program by other people, for Windows, Mac and Linux.
3. Add your TV in it, with the address and the passphrase.
4. Choose **Install** and pick `tv-remote.ipk`.

**B. With a terminal**, if you have [Node.js](https://nodejs.org) 20 or newer and git:

```sh
git clone https://github.com/parekh-sanket/Nextview-OR-LG-TV-Remote.git
cd Nextview-OR-LG-TV-Remote
npm install
cd tv-app
npm install
npm run connect -- 192.168.1.20 A1B2C3
npm run put
```

Use the address and the passphrase of **your** TV in place of `192.168.1.20 A1B2C3`.

### Step 3. Open it once

Open **TV Remote** among the apps of the TV. It shows the address for your phones. If the TV asks for permission, choose **Yes** or **Accept**. You can leave the app then: it keeps running in the background, and starts by itself with the TV.

![The app on the TV shows the address](docs/images/tv-screen.jpg)

### Step 4. On each phone

1. Open that address in the browser, for example `http://192.168.1.20:8080`. On an iPhone, `http://lgwebostv.local:8080` usually works too, and stays right when the address changes.
2. Type the PIN: **1234**
3. Add it to the home screen. iPhone: **Share**, **Add to Home Screen**. Android: menu, **Add to Home screen**.
4. **Change the PIN** in the remote, under **More**. Everybody who reads this page knows 1234.

---

## Way 2: Run it on a computer

You need [Node.js](https://nodejs.org) 20 or newer. Turn the TV on first.

```sh
git clone https://github.com/parekh-sanket/Nextview-OR-LG-TV-Remote.git
cd Nextview-OR-LG-TV-Remote
npm install
npm start
```

It finds the TV, and prints the address and the PIN. **The first time, the TV asks for permission: choose Yes on it.** Then do Step 4 above, with the address that was printed. `Ctrl C` stops it. The remote works only while the computer is awake.

To switch the TV on from the phone, allow it in the TV's settings: **Turn on via Wi-Fi**.

| Command | What it does |
|---|---|
| `npm start` | Runs the remote |
| `npm run setup -- 192.168.1.20` | Uses the TV with this address |
| `npm run pin -- 5678` | Sets a new PIN and signs out every phone |
| `npm run awake` | Runs it and keeps a Mac from falling asleep by itself |
| `npm run demo` | Runs it with a pretend TV |
| `npm test` | Runs the tests |

## Try it without a TV

```sh
npm install
npm run demo
```

Open <http://localhost:8090> and type **1234**. A pretend TV answers, so you can press everything.

## The PIN

- Everybody starts with **1234**. It is only for the beginning.
- Change it in the remote under **More**. All other phones then have to type the new one once.
- Your PIN is kept on your TV or your computer only, in `config.json`. Git ignores that file.
- Updating with the ready file `tv-remote.ipk` sets the PIN back to 1234. Updating with `npm run put` keeps your PIN and your phones.

## YouTube search on the phone

Without anything more, a search opens in YouTube on the TV. To see the results on the phone, you need a free Google key. [Here is how to make one](docs/features/youtube-search.md#the-free-google-key), in 6 short steps.

Everything about YouTube: [how it works](docs/features/youtube.md), [searching](docs/features/youtube-search.md), [playing](docs/features/youtube-playing.md), [adverts](docs/features/youtube-ads.md).

## Problems

| What happens | What to do |
|---|---|
| The phone does not open the page | Same Wi-Fi as the TV? Not a guest Wi-Fi? Is the TV on? Open **TV Remote** on the TV: it shows the address of today |
| It worked, and now the address is different | The router gave the TV a new one. Make a new shortcut, or reserve an address for the TV in the router |
| "No TV found" on the computer | Turn the TV on, or give its address: `npm run setup -- 192.168.1.20` |
| The TV refuses the login in Developer Mode | Use the LG **developer** account of Step 1, with email and password |
| "The TV does not give its key" | **Key Server** goes off when you leave Developer Mode. Open the app, switch it on, keep it open |
| The app is gone from the TV | Developer Mode ended, and the TV then removes such apps. Do Way 1 again |
| It does not come back after the TV was off | Wait 2 minutes. Then open **TV Remote** on the TV once |
| "Too many tries" | Wait 10 minutes |
| No vibration on an iPhone | Settings, **Sounds & Haptics**, **System Haptics** |

**Developer Mode has a time limit**, 1000 hours on the TV it was tried on. TV Remote extends it once a day while the TV is on, the same way as the button **Extend Session Time**. The **More** page shows the days that are left, and warns you when they get few.

## Safe at home

- It answers only devices in your home network, and only with the PIN. Never open its port to the internet.
- It uses plain `http`, so use it on a Wi-Fi you trust.
- It has no server of its own and collects nothing. It talks to your TV, to YouTube and Google for the YouTube parts, and to LG for extending Developer Mode.

Found a security problem? See [SECURITY.md](SECURITY.md).

## For developers

Plain JavaScript, with one package (`ws`). [CONTRIBUTING.md](CONTRIBUTING.md) tells how to start, and [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md) what we learned about webOS TVs.

## Licence

[Apache License 2.0](LICENSE). You may use, change and share it, also in your own products. Keep the licence and the [NOTICE](NOTICE).

This is a home project. It is not made, checked or supported by LG, Nextview, Google or YouTube. Their names belong to them, and are used only to say what it works with. The links to YouTube's TV app and to Developer Mode are not official ones, so they can stop working one day.
