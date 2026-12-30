export const en = {
  calculator: 'Calculator', portfolio: 'Saved properties', comparison: 'Comparison', settings: 'Settings',

  property: 'Property', costs: 'Costs and value', rental: 'Rental income', expenses: 'Operating expenses', financing: 'Financing', optional: 'Optional',
  name: 'Property name', location: 'Location',
  purchasePrice: 'Purchase price', renovationCosts: 'Renovation costs', acquisitionCosts: 'Acquisition costs', marketValue: 'Estimated market value',
  monthlyRent: 'Monthly rent', annualRentIncrease: 'Annual rent increase', vacancyDays: 'Vacancy, days per year',
  monthlyMaintenance: 'Maintenance per month', monthlyAssociation: 'Apartment association per month', managementFees: 'Property management per month',
  annualInsurance: 'Insurance per year', annualPropertyTax: 'Property tax per year', otherAnnualExpenses: 'Other expenses per year',
  downPayment: 'Down payment', mortgageAmount: 'Mortgage amount', interestRate: 'Annual interest rate', mortgageTermYears: 'Mortgage term',
  monthlyPaymentOverride: 'Monthly mortgage payment',
  marketValueHint: 'If blank, projections start from the purchase price.',
  paymentHint: 'Calculated for you. Type an amount to replace it.',
  daysUnit: 'days', yearsUnit: 'years', yearsCount: '{n} years', year: 'Year',

  errorFormat: 'Enter a number, such as {example}.', errorNegative: 'Enter zero or a positive number.', errorRange: 'Enter a value from {min} to {max}.',
  errorName: 'Enter a name to save this property.', errorFix: 'Correct the marked fields before saving.',

  results: 'Results', grossReturns: 'Gross return', grossNote: 'Before vacancy and costs',
  netReturns: 'Net return', netNote: 'After vacancy and expenses, before the mortgage',
  leveragedReturns: 'Leveraged return', leveragedNote: 'After mortgage payments, on your own cash',
  totalReturns: 'Total return', totalNote: 'Base case: cash flow plus growth in equity. Excludes selling costs and income tax.',
  grossYield: 'Gross rental yield', netYield: 'Net rental yield', cashOnCash: 'Cash-on-cash return', annualRent: 'Annual rent', priceToRent: 'Price-to-rent ratio',
  noi: 'Net operating income (NOI)', vacancyLoss: 'Rent lost to vacancy', annualExpenses: 'Annual expenses', totalCost: 'Total investment cost',
  monthlyCashFlow: 'Monthly cash flow', mortgagePayment: 'Mortgage payment per month', initialCash: 'Initial cash invested', breakEvenRent: 'Break-even monthly rent',
  totalRoi: 'Total ROI', totalProfit: 'Total profit',
  missingRequired: 'To see the yield, enter: {fields}.', missingFinancing: 'For mortgage results, enter: {fields}.', blankCosts: 'Blank, counted as zero: {fields}.',
  warnDownPayment: 'Price minus mortgage is {amount}, which differs from the down payment. Results use the mortgage amount.',
  warnBelowInterest: 'This payment does not cover the interest, so the debt will not shrink.',
  warnNoInitialCash: 'The mortgage covers the whole cost, so there is no invested cash to measure a return on.',

  newProperty: 'New property', editing: 'Editing: {name}', save: 'Save property', saveChanges: 'Save changes', saved: 'Saved.', startNew: 'Start new',
  unsaved: 'Unsaved changes',

  analysis: 'Investment analysis', assumptions: 'Assumptions', assumptionsHint: 'Percent per year. Blank fields use the grey value.',
  conservative: 'Conservative', base: 'Base case', optimistic: 'Optimistic', scenario: 'Scenario', period: 'Period',
  appreciation: 'Property appreciation', rentGrowth: 'Rent growth', inflation: 'Inflation', vacancyRate: 'Vacancy rate', expenseGrowth: 'Expense growth',
  chartCashFlow: 'Annual cash flow', chartValue: 'Property value', chartRent: 'Cumulative rental income', chartRoi: 'Total ROI over time',
  projection: 'Projected results', propertyValue: 'Property value', cumulativeRent: 'Cumulative rent', cumulativeCashFlow: 'Cumulative cash flow',
  loanBalance: 'Remaining mortgage', realProfit: 'Profit in today’s money', yearByYear: 'Year by year', rentReceived: 'Rent received', annualCashFlow: 'Cash flow',
  analysisEmpty: 'Enter the price, rent and any mortgage details to see projections.',
  analysisNote: 'Year 1 uses today’s rent and expenses. Projections are estimates, not forecasts.',
  loadingCharts: 'Loading charts…',

  portfolioValue: 'Total property value', investedCapital: 'Total invested capital', investedNote: 'Own cash, without mortgages', totalMonthlyRent: 'Total monthly rent', totalAnnualRent: 'Total annual rent',
  averageGross: 'Average gross yield', averageNet: 'Average net yield', weightedPrice: 'Weighted by price', weightedCost: 'Weighted by total cost', totalCashFlow: 'Total monthly cash flow',
  incomplete: 'Left out of the totals because details are missing: {n}.', incompleteBadge: 'Details missing',

  emptyText: 'Properties you save appear here.',
  loadExamples: 'Load examples',
  sortBy: 'Sort by', ascending: 'Lowest first', descending: 'Highest first',
  edit: 'Edit', duplicate: 'Duplicate', remove: 'Delete', copyName: '{name} (copy)',
  deleteTitle: 'Delete this property?', deleteText: '“{name}” will be removed from this browser. This cannot be undone.',
  discardTitle: 'Discard unsaved changes?', discardText: 'The calculator has changes that are not saved.', discard: 'Discard', cancel: 'Cancel',

  chooseProperties: 'Choose at least two properties', metric: 'Metric', best: 'Best', comparisonSelect: 'Select another property to compare.',
  comparisonNote: 'For prices and costs, the lowest value is marked best.',

  language: 'Language', theme: 'Theme', themeSystem: 'Match device', themeLight: 'Light', themeDark: 'Dark',
  data: 'Your data', dataText: 'Properties are stored only in this browser. Export a backup before clearing browser data or changing device.',
  exportData: 'Export JSON', importData: 'Import JSON', deleteAll: 'Delete all properties', deleteAllTitle: 'Delete all properties?', deleteAllText: 'Properties to delete: {n}. This cannot be undone. Export a backup first if you may need them.',
  importTitle: 'Import properties', importText: 'New: {added}. Updated: {updated}. Merging keeps your other properties. Replacing deletes them.', merge: 'Merge', replace: 'Replace all', imported: 'Properties imported: {n}.',
  importFormat: 'This is not a Rentreturn backup file.', importVersion: 'This backup was made by a newer version of the app.', importProperty: 'Property number {n} in the file is not valid. Nothing was imported.', importRead: 'The file could not be read.',

  storageFailed: 'This browser could not save your data. The calculator still works, but changes will be lost.',
  storageUnreadable: 'Some saved properties could not be read. The original data has been kept in this browser.',
  privacy: 'Your calculations stay on your device.', offlineReady: 'Ready to use offline', offlinePreparing: 'Preparing for offline use…', offlineFailed: 'Not ready for offline use. Try again while online.',
  updateReady: 'A new version is ready.', reload: 'Update', install: 'Install app', installTitle: 'Always at hand', installApple: 'On iPhone or iPad, open the Share menu in Safari and choose “Add to Home Screen”.',
  installOther: 'In other browsers, choose “Install app” or “Add to Home Screen” from the menu, if available.', installOffline: 'After the first load, the app also works without internet.', done: 'Done', close: 'Close'
};
export type TranslationKey = keyof typeof en;
export type Translations = Record<TranslationKey, string>;
