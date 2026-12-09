// Works out the number of months and the total amount of a lease (months x rent + deposit)
const calculateLease = (startDate, endDate, monthlyRent, deposit) => {
  const oneDay = 24 * 60 * 60 * 1000;

  // Count both the first and the last day, then treat one month as 30 days
  const days = Math.round((new Date(endDate) - new Date(startDate)) / oneDay) + 1;
  const months = Math.max(1, Math.round(days / 30));

  // Round to 3 decimals because OMR uses baisa
  const totalAmount = Math.round((months * monthlyRent + deposit) * 1000) / 1000;

  return { months, totalAmount };
};

module.exports = calculateLease;
