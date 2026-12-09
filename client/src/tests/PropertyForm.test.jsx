import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../store';
import PropertyFormPage from '../pages/PropertyFormPage';

// Shows the property form with the Redux store and router
const showForm = () => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <PropertyFormPage />
      </MemoryRouter>
    </Provider>
  );
};

describe('Property form', () => {
  // Test 9: saving an empty form shows a validation message
  it('shows an error when required fields are empty', () => {
    showForm();
    fireEvent.click(screen.getByRole('button', { name: 'Save Property' }));
    expect(screen.getByText('Please fill in all required fields')).toBeInTheDocument();
  });

  // Test 10: the form has the required controls and they can be used
  it('lets the user type a title, pick Furnished No and tick an amenity', () => {
    showForm();

    const title = screen.getByLabelText('Title *');
    fireEvent.change(title, { target: { value: 'Test Villa' } });
    expect(title).toHaveValue('Test Villa');

    const furnishedNo = screen.getByLabelText('No');
    fireEvent.click(furnishedNo);
    expect(furnishedNo).toBeChecked();

    const parking = screen.getByLabelText('Parking');
    expect(parking).not.toBeChecked();
    fireEvent.click(parking);
    expect(parking).toBeChecked();
  });
});
