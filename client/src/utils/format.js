// Shows an amount as OMR, for example "OMR 4,350"
export const formatMoney = (amount) => {
  return `OMR ${Number(amount).toLocaleString('en-US')}`;
};

// Shows a date as "01 Jan 2026"
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};
