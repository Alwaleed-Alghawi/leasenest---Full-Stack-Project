import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../store';
import LoginPage from '../pages/LoginPage';

// Shows the login page with the Redux store and router
const showPage = () => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </Provider>
  );
};

describe('Login page', () => {
  // Test 14: the register tab shows the extra name field
  it('shows the name field only on the Register tab', () => {
    showPage();
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  // Test 15: empty fields show an error message
  it('shows an error when the fields are empty', () => {
    showPage();
    // The tab button and the submit button are both called Login, so click the last one (submit)
    const loginButtons = screen.getAllByRole('button', { name: 'Login' });
    fireEvent.click(loginButtons[loginButtons.length - 1]);
    expect(screen.getByText('Please fill in all the fields')).toBeInTheDocument();
  });
});
