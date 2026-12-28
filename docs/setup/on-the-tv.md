# Set it up on the TV

[Start page](../../README.md) · [Setup](README.md) · **On the TV** · [On the phone](phone.md) · [Problems](problems.md)

About 20 minutes, once. You need the TV, its own remote, and a computer on the same Wi-Fi. After this, the computer can stay off.

- [Step 1. Get Developer Mode on the TV](#step-1-get-developer-mode-on-the-tv)
- [Step 2. Put TV Remote on the TV](#step-2-put-tv-remote-on-the-tv)
- [Step 3. Open it once](#step-3-open-it-once)
- [Step 4. Open it on your phone](#step-4-open-it-on-your-phone)

---

## Step 1. Get Developer Mode on the TV

LG allows apps from outside its store only with its own free **Developer Mode** app.

1. On a computer or phone, make a free **LG developer account** at [webostv.developer.lge.com](https://webostv.developer.lge.com). An ordinary LG or Google login may be refused on the TV.
2. On the TV, open the app store (**LG Content Store** or **Apps**), search for **Developer Mode**, and install it.
3. Open Developer Mode and sign in with that account.
4. Switch **Dev Mode Status** on (1 in the picture). The TV restarts.
5. Open Developer Mode again and switch **Key Server** on (2). **Leave the app open** until Step 2 is done.
6. Write down the **IP address** (3) and the **Passphrase** (4). Capital letters matter.

![Drawing of the Developer Mode app: status, key server, address and passphrase](../images/setup/developer-mode.jpg)

## Step 2. Put TV Remote on the TV

Choose **A** or **B**. Both do the same.

### A. Without a terminal

1. Download **[tv-remote.ipk](../../download/tv-remote.ipk)**: open the link, then the download button.
2. Install [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases) on your computer. It is a free program by other people, for Windows, Mac and Linux.
3. In it, add your TV with the IP address and the passphrase from Step 1.
4. Choose **Install** and pick `tv-remote.ipk`.

### B. With a terminal

You need [Node.js](https://nodejs.org) 20 or newer, and git.

```sh
git clone https://github.com/parekh-sanket/Nextview-OR-LG-TV-Remote.git
cd Nextview-OR-LG-TV-Remote
npm install
cd tv-app
npm install
```

Then, with the address and the passphrase of **your** TV:

```sh
npm run connect -- 192.168.1.20 A1B2C3
npm run put
```

## Step 3. Open it once

1. On the TV, open **TV Remote** among the apps.
2. If the TV asks for permission, choose **Yes**, **Allow** or **Accept**.
3. It shows the address for your phones, with **:8080** at the end. Write it down.
4. Leave the app. It keeps running in the background, and [starts by itself with the TV](../features/on-the-tv.md).

![The app on the TV shows the address](../images/setup/tv-screen.jpg)

## Step 4. Open it on your phone

**[On the phone](phone.md)**: open the address, type 1234, and choose your own PIN.

---

## Later

| | |
|---|---|
| **A new version** | With B: `git pull`, then `npm run put` in `tv-app`. Your PIN and phones stay. With A: install the new file. PIN and phones start again |
| **Developer Mode ends** | The app extends it by itself, once a day. If the TV was not used for about 41 days, do this page again |
| **Take it off the TV** | Remove **TV Remote** like any other app of the TV |
