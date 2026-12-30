# Rentreturn

A rental property return calculator in English, Estonian and Russian. Enter a purchase price and a monthly rent to see the gross yield, then add costs and a mortgage for net and leveraged returns. One page, frontend only, works offline.

## Develop and verify

Use Node.js 22.12 or newer.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

`npm run build` type-checks and writes the static site to `dist/`. The service worker exists only in the build, so use `npm run preview` to try offline use.

## GitHub Pages

1. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
2. Push to `main`. The workflow runs the tests, builds and deploys. It can also be started from the Actions tab.
3. For this repository, the expected address is https://antomba.github.io/rentreturn/. The workflow reports the actual one.

All URLs are relative, so any repository name or a domain root works without configuration. There is no routing.

## How figures are calculated

Calculations use unrounded numbers. Rounding to two decimals happens only on display. A figure that cannot be calculated shows as "—".

| Figure | Formula |
|---|---|
| Gross rental yield | monthly rent × 12 / purchase price |
| Net operating income (NOI) | annual rent − vacancy − operating expenses |
| Net rental yield | NOI / (price + renovation + acquisition costs) |
| Monthly cash flow | NOI / 12 − mortgage payment |
| Initial cash | total cost − mortgage |
| Cash-on-cash return | annual cash flow / initial cash |
| Break-even rent | (annual expenses + mortgage payments) / (12 × share of the year let) |
| Price-to-rent ratio | purchase price / annual rent |
| Total ROI | (cumulative cash flow + property value − remaining mortgage − initial cash) / initial cash |

- Gross yield never includes vacancy, costs or appreciation.
- Blank costs count as zero, and the results list them.
- Total ROI uses the base case over the period chosen under Investment analysis. It leaves out selling costs and income tax.
- Year 1 uses today's rent and expenses; growth starts in year 2. Inflation affects only "Profit in today's money".
- Averages across properties are weighted by price (gross) and total cost (net).
- Amounts accept a comma or period as the decimal separator, and spaces between thousands. `200,000` is read as two hundred thousand; `1.500` is rejected as unclear.

These are estimates, not financial advice.

## Data and offline use

Properties, settings and unsaved input stay in this browser's local storage. Use **Settings → Export JSON** for a backup. Import checks the whole file first, then offers to merge or replace. When merging, the imported version of a property wins.

After the first load, the app works without a connection. A new version waits until you choose **Update**. To see the app with data, choose **Load examples** while no properties are saved.

## Structure

- `src/calculations/`: pure financial functions, with no UI or formatting
- `src/utils/`: number parsing, validation, formatting, translations
- `src/services/`: local storage, backup files, example data
- `src/hooks/`, `src/components/`, `src/pages/`: the interface
- `test/`: formulas, data handling and user flows
