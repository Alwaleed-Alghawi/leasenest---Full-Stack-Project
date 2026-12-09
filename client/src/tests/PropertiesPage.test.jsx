import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../store';
import PropertiesPage from '../pages/PropertiesPage';

// Fake server answer so the test does not need the real server
vi.mock('../api', () => ({
  default: {
    get: vi.fn(() =>
      Promise.resolve({
        data: [
          { _id: '1', title: 'Seaview Apartment', city: 'Muscat', type: 'Apartment', monthlyRent: 350, bedrooms: 2, isFurnished: true, isAvailable: true },
          { _id: '2', title: 'Al Khuwair Studio', city: 'Muscat', type: 'Studio', monthlyRent: 180, bedrooms: 1, isFurnished: true, isAvailable: false },
          { _id: '3', title: 'Qurum Villa', city: 'Muscat', type: 'Villa', monthlyRent: 900, bedrooms: 4, isFurnished: false, isAvailable: true },
        ],
      })
    ),
  },
  getErrorMessage: (error) => error.message,
}));

// Shows the Properties page with the Redux store and router
const showPage = () => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <PropertiesPage />
      </MemoryRouter>
    </Provider>
  );
};

describe('Properties page', () => {
  // Test 11: all properties from the server are listed
  it('shows all the properties from the server', async () => {
    showPage();
    expect(await screen.findByText('Seaview Apartment')).toBeInTheDocument();
    expect(screen.getByText('Al Khuwair Studio')).toBeInTheDocument();
    expect(screen.getByText('Qurum Villa')).toBeInTheDocument();
  });

  // Test 12: the Available only checkbox hides rented properties
  it('hides rented properties when Available only is ticked', async () => {
    showPage();
    expect(await screen.findByText('Al Khuwair Studio')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Available only'));

    expect(screen.queryByText('Al Khuwair Studio')).not.toBeInTheDocument();
    expect(screen.getByText('Seaview Apartment')).toBeInTheDocument();
  });

  // Test 13: the type dropdown filters the list
  it('filters the properties by type', async () => {
    showPage();
    expect(await screen.findByText('Qurum Villa')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Property type'), { target: { value: 'Villa' } });

    expect(screen.getByText('Qurum Villa')).toBeInTheDocument();
    expect(screen.queryByText('Seaview Apartment')).not.toBeInTheDocument();
  });
});
