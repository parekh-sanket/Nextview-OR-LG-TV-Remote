# Apps and inputs

![The apps of the TV, and its inputs](../images/features/apps.jpg)

[Start page](../../README.md) · [All features](README.md)

## How to use it

- **Apps** tab: tap an app, and it opens on the TV.
- **More**, **What to show**: tap HDMI 1, HDMI 2 and so on. "Connected" means the TV sees a device there.
- **More**, **TV settings**: opens the menu of the TV. Look at the TV then, and use the arrows.

## How it works

- The list and the pictures come from the TV itself. Nothing is written down in this project, so new apps appear by themselves. The list is read again when you open the Apps, YouTube or More tab.
- Pictures are fetched from the TV once, and then kept by the phone for a week.
- LG puts its own adverts into the list as if they were apps. They are left out.

Code: `refresh()`, `open()`, `input()` and `icon()` in `tv.js`.

## Limits

- Apps can be opened, and closed under [For you](for-you.md), but not installed or removed.
- An app opens at its own first page. Only YouTube can open a certain video.

## If it does not work

| | |
|---|---|
| The page is empty | The TV is off, or has just started. Open the tab again after a few seconds |
| A new app is missing | Go to another tab and back |
| HDMI says "Empty", but something is there | Switch that device on |
