import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';

const property = {
  _id: '1',
  title: 'Seaview Apartment',
  city: 'Muscat',
  type: 'Apartment',
  monthlyRent: 350,
  bedrooms: 2,
  isFurnished: true,
  isAvailable: true,
};

// Shows a PropertyCard inside a router (the card uses navigation)
const showCard = (props) => {
  render(
    <MemoryRouter>
      <PropertyCard onDelete={() => {}} {...props} />
    </MemoryRouter>
  );
};

describe('PropertyCard', () => {
  // Test 5: an available property shows its details and the Available badge
  it('shows the title, rent and Available badge', () => {
    showCard({ property });
    expect(screen.getByText('Seaview Apartment')).toBeInTheDocument();
    expect(screen.getByText('OMR 350 / month')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  // Test 6: a rented property shows the Rented badge and the distance
  it('shows the Rented badge and the distance when given', () => {
    showCard({ property: { ...property, isAvailable: false }, distance: 2.34 });
    expect(screen.getByText('Rented')).toBeInTheDocument();
    expect(screen.getByText('Muscat · 2.3 km away')).toBeInTheDocument();
  });
  // Test 7: a property with an image link shows the picture instead of the placeholder
  it('shows the picture when there is an image link', () => {
    showCard({ property: { ...property, imageUrl: 'https://example.com/house.jpg' } });
    expect(screen.getByAltText('Seaview Apartment')).toHaveAttribute('src', 'https://example.com/house.jpg');
    expect(screen.queryByText('Property photo')).not.toBeInTheDocument();
  });

  // Test 8: a property without an image link shows the placeholder
  it('shows the placeholder when there is no image link', () => {
    showCard({ property });
    expect(screen.getByText('Property photo')).toBeInTheDocument();
  });
});
