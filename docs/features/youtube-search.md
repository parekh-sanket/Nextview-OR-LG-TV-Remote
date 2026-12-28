# Searching YouTube

![Search results on the phone, and speaking](../images/features/youtube-search.jpg)

[Start page](../../README.md) · [All features](README.md) · [YouTube](youtube.md) · **Searching** · [Playing](youtube-playing.md) · [Adverts](youtube-ads.md)

## How to use it

Open the **YouTube** tab.

| You do | What happens |
|---|---|
| Write, then Search | Results on the phone, if there is a [key](#the-free-google-key). Otherwise YouTube opens on the TV with the results |
| Tap a video | It plays on the TV |
| Tap **+** | It goes to the end of the queue. YouTube must be open on the TV |
| Tap **Search on the TV: …** | The results open on the TV, with the arrows ready on the phone |
| Paste a link | It finds that one video, without a key |

![The last searches, and adding to the queue](../images/features/find-again.jpg)

Your last 8 searches stay on your phone only.

**Links that work:** `youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`, `/live/…` and `/embed/…`. In the YouTube app on the phone, tap **Share**, **Copy link**, and paste it here. Links to whole playlists or channels do not work.

## Speaking

![Speaking with the microphone of the keyboard](../images/features/speaking.jpg)

1. Tap the microphone in the search box.
2. Tap the search box, then the **microphone on the phone's keyboard**.
3. Say what you want to watch. It searches 1.8 seconds after your last word.

Why the microphone of the keyboard? A browser gives a page the microphone only with `https`, and a page on your own TV has none. The keyboard may always listen.

Under **More**, **When you speak, show results** chooses the TV or the phone. Each phone has its own choice.

## The free Google key

Only for seeing results **on the phone**. It costs nothing, and Google asks for no card for it.

1. Open [console.cloud.google.com](https://console.cloud.google.com) and sign in.
2. Make a new project. Any name is fine.
3. **APIs & Services**, **Library**: look for **YouTube Data API v3**, and choose **Enable**.
4. **APIs & Services**, **Credentials**, **Create credentials**, **API key**. Copy it.
5. Open the key, and under **API restrictions** choose only **YouTube Data API v3**. Leave **Application restrictions** at **None**.
6. Paste it in the YouTube tab of the remote and tap **Save**. The remote tries it first.

It works for every phone at home. To make another one later, delete the key in the Google console: the remote then asks for a new one.

**Where the key is kept:** in `config.json` on your TV or computer. No phone gets it back, and it is not written in addresses. Do not put it in pictures or reports.

### How many searches

Google gives a new project **100 searches a day**, for the whole home together. Asking for the lengths of the videos counts apart, and has far more room (10,000 a day). Google can change this: see [its page](https://developers.google.com/youtube/v3/determine_quota_cost).

What saves some:

- The same words within 6 hours cost nothing. Up to 100 searches are remembered.
- Links and names of videos do not need the key.

When they are used up, the remote says so, and searches open on the TV, where there is no such limit.

## How it works

- `search.js` asks Google for 20 videos, then for their lengths.
- It asks for results for India (`regionCode: 'IN'`). To change that, edit this word in `search.js`. A choice for it in the remote would be a welcome [contribution](../../CONTRIBUTING.md).
- If there is no answer in 12 seconds, or any other problem, the search opens on the TV. But only if you are still looking at the page, so that it never takes over the TV later.

## If it does not work

| | |
|---|---|
| "Google does not accept this key" | Is YouTube Data API v3 enabled in the **same** project? A new key can need a few minutes. Application restrictions must be **None** |
| "The free searches for today are used up" | They start again at midnight Pacific Time, which is in the early afternoon in India |
| "YouTube did not answer" | No internet, or Google is slow. Try again |
| Speaking never searches | Use the microphone **on the keyboard**, or tap Search |
