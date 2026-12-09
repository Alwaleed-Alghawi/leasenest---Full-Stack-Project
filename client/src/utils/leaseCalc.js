// Works out the months and total of a lease (same formula as the server): months x rent + deposit
export const calculateLease = (startDate, endDate, monthlyRent, deposit) => {
  const oneDay = 24 * 60 * 60 * 1000;

  // Count the first and last day, then treat one month as 30 days
  const days = Math.round((new Date(endDate) - new Date(startDate)) / oneDay) + 1;
  const months = Math.max(1, Math.round(days / 30));

  const totalAmount = Math.round((months * monthlyRent + deposit) * 1000) / 1000;

  return { months, totalAmount };
};
