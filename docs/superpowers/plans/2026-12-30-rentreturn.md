# Rentreturn Implementation Plan

**Goal:** Build the rental property ROI calculator PWA described in the spec.
**Architecture:** Pure functions in `calculations/` take `PropertyValues` and return unrounded numbers or `null`. `utils/` parses, validates and formats. `services/` owns storage and backup. React components only render and dispatch.
**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide, vite-plugin-pwa, Vitest.
**Spec:** `docs/superpowers/specs/2026-12-30-rentreturn-design.md`

## Global Constraints

- Relative `base: './'`; no server routing; no runtime requests to other hosts.
- Money and percentages display with two decimals. No rounding in `calculations/`.
- Every UI string exists in EN, ET and RU (enforced by types).

## Review Focus

- Comma decimals and pasted grouped amounts (`200 000,50`) parse; ambiguous `1.500` is rejected for money.
- Mortgage equal to or above total cost: cash-on-cash and ROI are `null`, not infinite.
- 365 vacancy days: break-even rent is `null`.
- Typed payment below monthly interest: the loan grows and the user is warned.
- Corrupt saved data or a malformed import never destroys existing properties.

## Tasks

- [x] **1. Scaffold:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, icons, `.github/workflows/deploy.yml`. Check: build succeeds.
- [x] **2. Calculations (test first):** `rental.ts` `calculateMetrics(values)`, `financing.ts` `monthlyPayment()` / `amortize()`, `projection.ts` `resolveAssumptions()` / `project()`, `portfolio.ts` `summarise()` / `sortProperties()`, `comparison.ts` `compare()`.
- [x] **3. Input and data (test first):** `utils/number.ts` `parseDecimal()`, `utils/validation.ts` `validateField()`, `services/storage.ts`, `services/backup.ts` `parseBackup()` / `mergeProperties()`, translations.
- [x] **4. UI:** reusable components, hooks, one page with a settings dialog, lazy charts; flow tests for calculate, save, reload, compare.
- [x] **5. Verify:** tests, type check, build, subpath and offline check, both themes, mobile and desktop, three languages. README.
