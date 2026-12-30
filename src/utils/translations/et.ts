import type { Translations } from './en';

export const et: Translations = {
  calculator: 'Kalkulaator', portfolio: 'Salvestatud objektid', comparison: 'Võrdlus', settings: 'Seaded',

  property: 'Kinnisvara', costs: 'Kulud ja väärtus', rental: 'Üüritulu', expenses: 'Tegevuskulud', financing: 'Finantseerimine', optional: 'Valikuline',
  name: 'Objekti nimi', location: 'Asukoht',
  purchasePrice: 'Ostuhind', renovationCosts: 'Renoveerimiskulud', acquisitionCosts: 'Ostuga seotud kulud', marketValue: 'Hinnanguline turuväärtus',
  monthlyRent: 'Üür kuus', annualRentIncrease: 'Üüri kasv aastas', vacancyDays: 'Vakantsus, päeva aastas',
  monthlyMaintenance: 'Hooldus kuus', monthlyAssociation: 'Korteriühistu kulud kuus', managementFees: 'Haldustasu kuus',
  annualInsurance: 'Kindlustus aastas', annualPropertyTax: 'Maamaks aastas', otherAnnualExpenses: 'Muud kulud aastas',
  downPayment: 'Sissemakse', mortgageAmount: 'Laenusumma', interestRate: 'Intressimäär aastas', mortgageTermYears: 'Laenuperiood',
  monthlyPaymentOverride: 'Laenumakse kuus',
  marketValueHint: 'Kui väli on tühi, algab prognoos ostuhinnast.',
  paymentHint: 'Arvutatakse automaatselt. Soovi korral sisesta oma summa.',
  daysUnit: 'päeva', yearsUnit: 'aastat', yearsCount: '{n} aastat', year: 'Aasta',

  errorFormat: 'Sisesta arv, näiteks {example}.', errorNegative: 'Sisesta null või positiivne arv.', errorRange: 'Sisesta väärtus vahemikus {min} kuni {max}.',
  errorName: 'Salvestamiseks sisesta objekti nimi.', errorFix: 'Paranda enne salvestamist märgitud väljad.',

  results: 'Tulemused', grossReturns: 'Brutotootlus', grossNote: 'Enne vakantsust ja kulusid',
  netReturns: 'Netotootlus', netNote: 'Pärast vakantsust ja kulusid, enne laenumakseid',
  leveragedReturns: 'Tootlus laenuga', leveragedNote: 'Pärast laenumakseid, sinu omakapitalilt',
  totalReturns: 'Kogutootlus', totalNote: 'Baasstsenaarium: rahavoog ja omakapitali kasv. Ei sisalda müügikulusid ega tulumaksu.',
  grossYield: 'Üüri brutotootlus', netYield: 'Üüri netotootlus', cashOnCash: 'Omakapitali tootlus', annualRent: 'Üür aastas', priceToRent: 'Hinna ja üüri suhe',
  noi: 'Puhas tegevustulu (NOI)', vacancyLoss: 'Vakantsuse tõttu saamata üür', annualExpenses: 'Kulud aastas', totalCost: 'Investeeringu kogumaksumus',
  monthlyCashFlow: 'Rahavoog kuus', mortgagePayment: 'Laenumakse kuus', initialCash: 'Esialgne omakapital', breakEvenRent: 'Kulusid kattev üür kuus',
  totalRoi: 'Kogutootlus (ROI)', totalProfit: 'Kogukasum',
  missingRequired: 'Tootluse nägemiseks sisesta: {fields}.', missingFinancing: 'Laenuga tulemuste jaoks sisesta: {fields}.', blankCosts: 'Tühjad väljad, arvestatud nullina: {fields}.',
  warnDownPayment: 'Ostuhind miinus laen on {amount}, mis erineb sissemaksest. Arvutus kasutab laenusummat.',
  warnBelowInterest: 'See makse ei kata intressi, seega laen ei vähene.',
  warnNoInitialCash: 'Laen katab kogu maksumuse, seega puudub omakapital, millelt tootlust arvutada.',

  newProperty: 'Uus objekt', editing: 'Muutmisel: {name}', save: 'Salvesta objekt', saveChanges: 'Salvesta muudatused', saved: 'Salvestatud.', startNew: 'Alusta uut',
  unsaved: 'Salvestamata muudatused',

  analysis: 'Investeeringu analüüs', assumptions: 'Eeldused', assumptionsHint: 'Protsenti aastas. Tühja välja korral kasutatakse halli väärtust.',
  conservative: 'Konservatiivne', base: 'Baas', optimistic: 'Optimistlik', scenario: 'Stsenaarium', period: 'Periood',
  appreciation: 'Kinnisvara väärtuse kasv', rentGrowth: 'Üüri kasv', inflation: 'Inflatsioon', vacancyRate: 'Vakantsuse määr', expenseGrowth: 'Kulude kasv',
  chartCashFlow: 'Aastane rahavoog', chartValue: 'Kinnisvara väärtus', chartRent: 'Kumulatiivne üüritulu', chartRoi: 'Kogutootlus ajas',
  projection: 'Prognoositud tulemused', propertyValue: 'Kinnisvara väärtus', cumulativeRent: 'Kumulatiivne üür', cumulativeCashFlow: 'Kumulatiivne rahavoog',
  loanBalance: 'Laenujääk', realProfit: 'Kasum tänases rahas', yearByYear: 'Aastate kaupa', rentReceived: 'Saadud üür', annualCashFlow: 'Rahavoog',
  analysisEmpty: 'Prognoosi nägemiseks sisesta hind, üür ja laenu korral selle andmed.',
  analysisNote: 'Esimene aasta kasutab tänast üüri ja kulusid. Prognoos on hinnang, mitte lubadus.',
  loadingCharts: 'Graafikute laadimine…',

  portfolioValue: 'Kinnisvara koguväärtus', investedCapital: 'Investeeritud kapital kokku', investedNote: 'Oma raha, ilma laenudeta', totalMonthlyRent: 'Üür kuus kokku', totalAnnualRent: 'Üür aastas kokku',
  averageGross: 'Keskmine brutotootlus', averageNet: 'Keskmine netotootlus', weightedPrice: 'Kaalutud ostuhinnaga', weightedCost: 'Kaalutud kogumaksumusega', totalCashFlow: 'Rahavoog kuus kokku',
  incomplete: 'Puuduvate andmete tõttu kogusummadest välja jäetud: {n}.', incompleteBadge: 'Andmed puudu',

  emptyText: 'Salvestatud objektid ilmuvad siia.',
  loadExamples: 'Laadi näidised',
  sortBy: 'Järjesta', ascending: 'Väiksemad eespool', descending: 'Suuremad eespool',
  edit: 'Muuda', duplicate: 'Kopeeri', remove: 'Kustuta', copyName: '{name} (koopia)',
  deleteTitle: 'Kas kustutada see objekt?', deleteText: '„{name}” eemaldatakse sellest brauserist. Seda ei saa tagasi võtta.',
  discardTitle: 'Kas loobuda salvestamata muudatustest?', discardText: 'Kalkulaatoris on salvestamata muudatusi.', discard: 'Loobu muudatustest', cancel: 'Tühista',

  chooseProperties: 'Vali vähemalt kaks objekti', metric: 'Näitaja', best: 'Parim', comparisonSelect: 'Võrdlemiseks vali veel üks objekt.',
  comparisonNote: 'Hindade ja kulude puhul on parim väikseim väärtus.',

  language: 'Keel', theme: 'Teema', themeSystem: 'Nagu seadmes', themeLight: 'Hele', themeDark: 'Tume',
  data: 'Sinu andmed', dataText: 'Objektid on salvestatud ainult sellesse brauserisse. Enne brauseri andmete kustutamist või seadme vahetamist ekspordi varukoopia.',
  exportData: 'Ekspordi JSON', importData: 'Impordi JSON', deleteAll: 'Kustuta kõik objektid', deleteAllTitle: 'Kas kustutada kõik objektid?', deleteAllText: 'Kustutatavaid objekte: {n}. Seda ei saa tagasi võtta. Kui võid neid veel vajada, ekspordi enne varukoopia.',
  importTitle: 'Objektide import', importText: 'Uusi: {added}. Uuendatavaid: {updated}. Ühendamisel jäävad sinu teised objektid alles. Asendamisel need kustutatakse.', merge: 'Ühenda', replace: 'Asenda kõik', imported: 'Imporditud objekte: {n}.',
  importFormat: 'See ei ole Rentreturni varukoopia.', importVersion: 'See varukoopia on tehtud rakenduse uuema versiooniga.', importProperty: 'Failis olev objekt number {n} ei ole korrektne. Midagi ei imporditud.', importRead: 'Faili ei õnnestunud lugeda.',

  storageFailed: 'Brauser ei saanud andmeid salvestada. Kalkulaator töötab, kuid muudatused lähevad kaotsi.',
  storageUnreadable: 'Osa salvestatud objekte ei õnnestunud lugeda. Algsed andmed on selles brauseris alles.',
  privacy: 'Sinu arvutused jäävad sinu seadmesse.', offlineReady: 'Valmis võrguühenduseta kasutamiseks', offlinePreparing: 'Võrguühenduseta kasutamise ettevalmistamine…', offlineFailed: 'Võrguühenduseta kasutamine pole veel valmis. Proovi uuesti võrguühendusega.',
  updateReady: 'Uus versioon on valmis.', reload: 'Uuenda', install: 'Installi rakendus', installTitle: 'Alati käepärast', installApple: 'iPhone’is või iPadis ava Safaris jagamismenüü ja vali „Lisa avakuvale”.',
  installOther: 'Teistes brauserites vali menüüst „Installi rakendus” või „Lisa avakuvale”, kui see on saadaval.', installOffline: 'Pärast esimest laadimist töötab rakendus ka ilma internetita.', done: 'Valmis', close: 'Sulge'
};
