# Claude IME Enter Guard

A userscript for [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) (Safari) / Tampermonkey / Greasemonkey that prevents accidental message submission on [Claude.ai](https://claude.ai) when confirming IME candidates with Enter.

[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-install-brightgreen)](https://greasyfork.org/en/scripts/570363-claude-ime-guard-safari) [![GitHub](https://img.shields.io/badge/GitHub-source-blue)](https://github.com/taozhe6/claude-ime-enter-guard)

**[中文说明 →](README.zh.md)**

---

## The Problem

When typing Chinese, Japanese, or Korean using an Input Method Editor (IME), pressing **Enter** to confirm a character candidate can accidentally **submit your message** to Claude before you've finished writing.

This happens because Claude.ai (built with React) doesn't always correctly detect IME composition state — especially in Safari on macOS.

## How It Works

The script intercepts keyboard and input events at the capture phase, **before** React's handlers run:

| Mechanism | What it does |
|-----------|-------------|
| `compositionstart / end` | Tracks IME composition state |
| `keydown` capture | Blocks plain Enter during or immediately after IME composition |
| `beforeinput` capture | Blocks `insertCompositionText` events while composing |
| `click / submit` capture | Blocks send-button clicks triggered in the same event round (150–350 ms guard) |
| `KeyboardEvent.isComposing` patch | Fixes Safari's stale `isComposing = false` so React's own handler also sees the correct value |

Normal Enter (not during IME) is **not affected** — it still submits your message as expected.

## Install

### Safari (macOS) — Userscripts app

1. Install **[Userscripts](https://apps.apple.com/app/userscripts/id1463298887)** from the Mac App Store and enable it in Safari → Settings → Extensions.
2. Open the Userscripts editor, create a new script, and paste the contents of [`claude-ime-enter-guard.user.js`](claude-ime-enter-guard.user.js).

### Chrome / Edge / Firefox — Tampermonkey

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Click: **[Install Script](https://github.com/taozhe6/claude-ime-enter-guard/raw/main/claude-ime-enter-guard.user.js)**

## Compatibility

| Browser | Platform | Status |
|---------|----------|--------|
| Safari | macOS | ✅ Primary target |
| Chrome / Edge | macOS / Windows | ✅ |
| Firefox | macOS / Windows | ✅ |

## License

MIT
