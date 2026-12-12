# Gemini Stop Auto Scroll on Send

A Tampermonkey / Violentmonkey userscript that stops Google Gemini chat from jumping to the bottom after you send a message. Your scroll position stays where you left it, so you can keep reading long answers or older messages.

## Features

- Keeps your scroll position after you send with Enter or the send button
- Undoes Gemini's automatic jump to the bottom during a short hold window
- Releases the hold as soon as you scroll yourself (mouse wheel, touch, scrollbar drag)
- No dependencies, no network requests, no data collection

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) in your browser.
2. Open [gemini-no-autoscroll.user.js](gemini-no-autoscroll.user.js) and click **Raw**. Your userscript manager offers to install it.
3. Or create a new script in the manager and paste the file contents.
4. Reload https://gemini.google.com.

## Settings

Edit the constants at the top of the script:

| Constant | Default | Meaning |
|---|---|---|
| `HOLD_MS` | `6000` | How long to block the jump after send (ms). Raise it if Gemini still jumps while a reply streams. |
| `USER_GRACE_MS` | `300` | Window in which wheel/touch input counts as a manual scroll (ms). |

## Limitations

- Gemini changes its page structure over time. If the script stops working, the scroll container selectors in `getScroller()` may need updating.
- The hold lasts a fixed time. Scrolling that starts after `HOLD_MS` is not blocked.

## Keywords

Gemini, Google Gemini, auto scroll, stop auto scroll, scroll position, keep scroll position, chat scroll, Tampermonkey, Violentmonkey, userscript, chatbot, productivity
