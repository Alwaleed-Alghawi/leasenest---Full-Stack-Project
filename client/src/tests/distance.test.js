import { getDistanceKm } from '../utils/distance';

describe('Distance calculation', () => {
  // Test 4: same point is 0 km and two Muscat places are a few km apart
  it('returns 0 for the same point and a sensible distance for two places', () => {
    expect(getDistanceKm(23.6, 58.4, 23.6, 58.4)).toBe(0);

    // Qurum to Al Khuwair is roughly 6 to 9 km
    const km = getDistanceKm(23.613, 58.472, 23.588, 58.415);
    expect(km).toBeGreaterThan(5);
    expect(km).toBeLessThan(10);
  });
});
