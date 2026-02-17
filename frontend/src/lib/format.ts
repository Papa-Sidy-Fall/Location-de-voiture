export const formatPriceFCFA = (amount: number): string =>
  new Intl.NumberFormat('fr-FR').format(amount);
