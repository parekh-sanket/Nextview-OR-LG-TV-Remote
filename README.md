![TV Remote: your phone is the remote](docs/images/hero.jpg)

# TV Remote for LG and Nextview TVs

Every phone at home becomes a remote for your webOS TV. It opens in the browser, on iPhone and Android. **Nothing is installed on the phones.** Free, no adverts, no account of its own.

## Start here

| I want to … | Go to |
|---|---|
| 🛠️ **Set it up** | **[Setup guide](docs/setup/README.md)**: step by step, about 20 minutes, once |
| ✨ **See what it can do** | **[Features](docs/features/README.md)**: one page for each, with pictures |
| 📱 **Open it on my phone** | **[On the phone](docs/setup/phone.md)**: address, port, PIN, home screen |
| 🩹 **Fix a problem** | **[Problems](docs/setup/problems.md)** |
| 👩‍💻 **Change the code** | **[Contribute](CONTRIBUTING.md)**, also [with Claude](CONTRIBUTING.md#with-claude) |

## The address for your phone

![The address the TV shows is the one you open on the phone](docs/images/setup/address.jpg)

> ### `http://ADDRESS-OF-THE-TV:8080`
> For example **`http://192.168.1.20:8080`**. The port is always **8080**. The first PIN is **1234**.

- Open **TV Remote** on the TV: it shows **your** address in big letters.
- On an iPhone, `http://lgwebostv.local:8080` usually works too.
- Write `http://`, not `https://`, and do not forget `:8080` at the end.
- The phone must be on the same Wi-Fi as the TV.

## Setup in short

1. Get LG's **Developer Mode** app on the TV and sign in.
2. Put **TV Remote** on the TV, with the [ready app file](download/tv-remote.ipk) or one command.
3. Open **TV Remote** on the TV once. It shows the address.
4. Open that address on each phone, type **1234**, and choose your own PIN.

**[The full guide, with pictures](docs/setup/README.md)**. No Developer Mode? You can also [run it on a computer](docs/setup/on-a-computer.md).

## The best features

| | |
|---|---|
| ⏭️ **[Skips YouTube adverts by itself](docs/features/youtube-ads.md)** | Presses Skip as soon as YouTube allows it, even with every phone closed |
| 🖱️ **[Mouse pad with scrolling](docs/features/remote.md)** | Your finger moves the pointer on the TV |
| 🎮 **[Button view](docs/features/remote.md)** | Arrows, OK, Back, Home, volume and mute |
| ⌨️ **[Typing](docs/features/typing.md)** | Write on the TV with the keyboard of your phone |
| 🔎 **[YouTube search](docs/features/youtube-search.md)** | Find it on the phone by typing or speaking, and play it on the TV |
| ⏩ **[Video](docs/features/video.md)** | Jump 10 to 40 seconds in any app, and to any second in YouTube |
| 📺 **[Apps and HDMI](docs/features/apps-and-inputs.md)** | All apps of your TV, one tap away |
| ⭐ **[For you](docs/features/for-you.md)** | Favourites, videos to go on with, recent apps |
| 🌙 **[Sleep timer](docs/features/power-and-timer.md)** | Off later, or only the screen while the music plays on |

![Arrows, video, apps, YouTube, For you and more](docs/images/screens.jpg)

### New

| | |
|---|---|
| [![Favourites, videos to go on with, and recent apps](docs/images/features/for-you.jpg)](docs/features/for-you.md) | [![One tap, and the video plays on](docs/images/features/continue.jpg)](docs/features/for-you.md) |
| [![The loudest volume at night](docs/images/features/night.jpg)](docs/features/for-you.md#quiet-at-night) | [![Sponsor parts are skipped](docs/images/features/sponsor.jpg)](docs/features/youtube-ads.md#sponsor-parts) |

**[All features, one page each](docs/features/README.md)** · **[30 small things that help](docs/features/small-things.md)**

## Which TVs

LG TVs with webOS, and TVs of other brands that use webOS, such as Nextview.

| | |
|---|---|
| ✅ Tried on | One Nextview TV with webOS 7.5.9 (webOS TV 22) |
| ❔ Should work | Other TVs from about webOS 6 (2021). [Tell us](../../issues/new/choose) if it works on yours |
| ❌ Does not work | Android TV, Google TV, Fire TV, Samsung |

## Which phones

Every phone at home, small or large, and tablets. Nothing to install.

| | |
|---|---|
| 🍎 **iPhone** | iOS 15 or newer: iPhone 6s, the first SE, and every one after them |
| 🤖 **Android** | Android 5 or newer with Chrome up to date: Samsung, Vivo, Realme, OnePlus, Oppo, Xiaomi, Pixel and others |

The page is checked at about 200 screen sizes in the engines of Chrome and Safari, also with the larger text that many people set. Not every phone was tried by hand: [tell us](../../issues/new/choose) if something looks wrong on yours.

## Safe at home

- It answers only devices in your home network, and only with the PIN. Never open its port to the internet.
- It uses plain `http`, so use it on a Wi-Fi you trust.
- It has no server of its own and collects nothing. It talks to your TV, to YouTube and Google for the YouTube parts, and to LG for extending Developer Mode.

More: [The PIN](docs/features/pin.md) · [Report a security problem](SECURITY.md)

## Licence

[Apache License 2.0](LICENSE). You may use, change and share it, also in your own products. Keep the licence and the [NOTICE](NOTICE).

This is a home project. It is not made, checked or supported by LG, Nextview, Google or YouTube. Their names belong to them, and are used only to say what it works with. The links to YouTube's TV app and to Developer Mode are not official ones, so they can stop working one day.
