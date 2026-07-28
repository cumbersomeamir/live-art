# Live Art

Live Art is a Manifest V3 Pomodoro extension that turns each break into the gradual discovery of a public-domain artwork from The Metropolitan Museum of Art. One deterministic painted mask grows across ten breaks, then the artwork rotates.

## Architecture

- A timestamp-based background service worker owns the timer and schedules phase boundaries with `chrome.alarms`.
- Durable timer, tasks, settings, progress, cache, and recent IDs live in `chrome.storage.local`; the current browser-session artwork lives in `chrome.storage.session`.
- A static content script injects one isolated extension-origin overlay iframe on normal web pages.
- The overlay uses Canvas compositing and seeded, spatially balanced pigment marks. It reconstructs prior marks and animates only the newly unlocked set.
- The official Met Collection API supplies public-domain artworks. A cached artwork or local generated abstract study is used offline.

## Build and install

```sh
npm install
npm run typecheck
npm test
npm run build
```

Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select this repository’s `dist` directory.

## Demo mode

Run `npm run dev`. Development builds expose demo controls in the popup, use a 15-second focus, a 30-second break, and an 8-second reveal. Production builds do not show these controls.

## Browser behaviour

Chrome blocks content scripts on internal pages, the Web Store, and some privileged pages. During a break Live Art opens or focuses its own `break.html` experience instead. The popup may close at any time: all timing derives from stored absolute timestamps, and the alarm wakes the service worker. Met requests require internet access; the last successful work is cached.
