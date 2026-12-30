# Rentreturn: design

Approved in conversation on 2026-12-30.

## Intent

A static, installable, offline PWA. An investor enters a purchase price and a monthly rent and immediately sees the gross rental yield, then can go on to net and leveraged returns, scenarios, a portfolio and comparison. It is a sibling of `vahendustasu` and should look like one.

Priorities: calculation accuracy, simplicity, performance, usability. Non-goals: backend, accounts, tax advice, selling costs, income tax, currencies other than EUR.

## Approaches

1. **React + Tailwind + Recharts (chosen).** Named in the request. Costs more bytes, so charts load as a separate chunk.
2. Dependency-free JavaScript like `vahendustasu`. Lighter, but contradicts the request.

## Look and language

- Off-white canvas, deep green brand, white rounded cards, pale green result panel, numbered section tags, "r." icon, Georgia headings. Matching dark theme.
- Estonian, English and Russian. English is the default. Switch in Settings.
- One page, no navigation (changed by the user during the build; the request listed five sections). From the top: calculator and results, investment analysis folded away, saved properties with totals, comparison once there are two. Settings is a dialog.

## Calculation rules

Unrounded numbers internally; rounding only when formatting. An undefined result is `null` and shows as "—".

| Figure | Rule |
|---|---|
| Annual rent | monthly rent × 12, before vacancy |
| Gross yield | annual rent / purchase price. Never includes vacancy or appreciation |
| Total cost | price + renovation + acquisition costs |
| NOI | annual rent × (1 − vacancy days / 365) − operating expenses |
| Net yield | NOI / total cost |
| Mortgage payment | annuity; principal / months at 0%; a typed payment overrides it |
| Monthly cash flow | NOI / 12 − mortgage payment |
| Initial cash | total cost − mortgage |
| Cash-on-cash | annual cash flow / initial cash |
| Break-even rent | (expenses + annual mortgage payments) / (12 × occupancy) |
| Price-to-rent | purchase price / annual rent |
| Property value in year n | (market value, or price if blank) × (1 + appreciation)^n |
| Total ROI | (cumulative cash flow + value − remaining loan − initial cash) / initial cash, base case, chosen period |

- Purchase price and rent are required. Blank costs count as €0, and the results say which ones are blank.
- A mortgage needs a rate and a term. Leveraged figures stay empty until they are present.
- A down payment that does not equal price − mortgage gives a warning; it does not change results.
- Year 1 uses today's rent and expenses; growth starts in year 2. Expense growth is nominal. Inflation only converts profit into today's money.
- Scenario fields left blank use defaults. Rent growth and vacancy defaults derive from the property's own inputs.
- Property management fees are monthly.
- Portfolio averages are weighted: total rent / total price, and total NOI / total cost. Incomplete properties are left out of totals and counted in a note.

## Data

LocalStorage keys are prefixed `rentreturn.` because GitHub Pages projects share an origin. Unsaved calculator input survives a reload. Unreadable saved data is set aside, not overwritten. Import validates the whole file before changing anything, then asks to merge (same id: the imported version wins) or replace.

## Offline

All assets are precached. An update waits until the user accepts it.
