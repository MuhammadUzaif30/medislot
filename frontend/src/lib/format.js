const number = new Intl.NumberFormat('en-PK');

export const formatNumber = (value) => number.format(value);
export const formatFee = (amount) => `Rs ${number.format(amount)}`;
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
