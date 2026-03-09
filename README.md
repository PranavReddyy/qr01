# qr.

A single-purpose QR code generator. Type, get a QR code, leave.

## Features

- **Live generation** — QR updates as you type, debounced 150ms
- **Color controls** — 7 foreground color swatches + custom color picker; transparent/white/black/custom background
- **Export** — PNG (2× resolution) and SVG download, with or without background
- **Dark / light mode** — toggle UI chrome without affecting QR colors
- **No server, no tracking, no auth** — fully client-side

## Stack

- [Next.js](https://nextjs.org) (App Router)
- [qrcode.react](https://github.com/zpao/qrcode.react) for QR rendering
- IBM Plex Mono via Google Fonts
- Tailwind CSS
