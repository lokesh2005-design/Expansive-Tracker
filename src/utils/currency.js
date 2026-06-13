export const getCurrencySymbol = (code) => {
  switch (code) {
    case 'EUR': return '€';
    case 'INR': return '₹';
    case 'GBP': return '£';
    default: return '$';
  }
};

export const formatCurrency = (amount, currency = 'USD', options = {}) => {
  const symbol = getCurrencySymbol(currency);
  const value = Number(amount);
  const formatted = Math.abs(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  });
  if (value < 0) return `-${symbol}${formatted}`;
  return `${symbol}${formatted}`;
};

export const formatSignedCurrency = (amount, currency = 'USD', type = 'expense') => {
  const symbol = getCurrencySymbol(currency);
  const formatted = Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const prefix = type === 'income' ? '+' : '-';
  return `${prefix}${symbol}${formatted}`;
};
