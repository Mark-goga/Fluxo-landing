// What Boost costs on every page, in US dollars. The per-month price and the saving are worked
// out from these two numbers. Keep them equal to the store prices, which come from the app's
// fastlane/subscriptions/products.json; change them here on the day the stores change.
const boostUsd = { monthly: 9.99, yearly: 95.99 };

const amounts = {
  monthly: boostUsd.monthly.toFixed(2),
  yearly: boostUsd.yearly.toFixed(2),
  yearlyPerMonth: (boostUsd.yearly / 12).toFixed(2),
};

const written = (write: (amount: string) => string) => ({
  monthly: write(amounts.monthly),
  yearly: write(amounts.yearly),
  yearlyPerMonth: write(amounts.yearlyPerMonth),
});

// Whole percent saved by paying for a year, as the app's paywall rounds it.
export const boostSaving = Math.round((1 - boostUsd.yearly / (boostUsd.monthly * 12)) * 100);

// "9.99", for structured data.
export const boostOffer = amounts;

// "$9.99"
export const boostDollarFirst = written((amount) => `$${amount}`);

// "9,99 $" with a no-break space
export const boostDollarLast = written((amount) => `${amount.replace(".", ",")}\u00a0$`);
