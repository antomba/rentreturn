# Rentreturn

A rental yield calculator in English, Estonian and Russian. Enter a purchase price and a monthly rent; it shows the annual rental yield:

> monthly rent × 12 / purchase price × 100

The result is before costs and vacancy. It is calculated unrounded and shown with two decimals. The app works offline after the first load, follows the device's light or dark theme, and stores only the chosen language.

Amounts accept a comma or period as the decimal separator, and spaces between thousands. `200,000` is read as two hundred thousand; `1.500` is rejected as unclear.

## Develop

Use Node.js 22.12 or newer.

```sh
npm install
npm run dev
npm test
npm run build
```

The service worker exists only in the build. Use `npm run preview` to try offline use.

## GitHub Pages

1. In **Settings → Pages**, set the source to **GitHub Actions**.
2. Push to `main`. The workflow tests, builds and deploys to https://antomba.github.io/rentreturn/.

All URLs are relative, so any repository name works.
