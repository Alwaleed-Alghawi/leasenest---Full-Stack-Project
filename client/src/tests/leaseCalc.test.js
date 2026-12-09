import { calculateLease } from '../utils/leaseCalc';

describe('Lease calculation', () => {
  // Test 1: a full year with rent 350 and deposit 150
  it('calculates 12 months and the correct total for one year', () => {
    const result = calculateLease('2026-01-01', '2026-12-31', 350, 150);
    expect(result.months).toBe(12);
    expect(result.totalAmount).toBe(4350);
  });

  // Test 2: six months with rent 180 and deposit 100
  it('calculates 6 months and the correct total for half a year', () => {
    const result = calculateLease('2026-09-01', '2027-02-28', 180, 100);
    expect(result.months).toBe(6);
    expect(result.totalAmount).toBe(1180);
  });

  // Test 3: a very short lease still counts as at least one month
  it('counts at least 1 month for a short lease', () => {
    const result = calculateLease('2026-05-01', '2026-05-10', 300, 0);
    expect(result.months).toBe(1);
    expect(result.totalAmount).toBe(300);
  });
});
