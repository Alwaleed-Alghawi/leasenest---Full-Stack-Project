import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Navbar, NavbarToggler, Collapse, Nav, NavItem, Input, Button } from 'reactstrap';
import { logout } from '../slices/authSlice';
import { setSearch } from '../slices/propertySlice';

// Gives the active menu link a different style
const getLinkClass = ({ isActive }) => {
  return isActive ? 'nav-link fw-semibold text-primary' : 'nav-link';
};

// Top navigation bar with the menu links, search box and logout button
function AppNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const search = useSelector((state) => state.properties.search);
  const user = useSelector((state) => state.auth.user);
  const [isOpen, setIsOpen] = useState(false);

  // Opens or closes the menu on small screens
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Saves the search text and shows the Properties page
  const handleSearch = (e) => {
    dispatch(setSearch(e.target.value));
    if (location.pathname !== '/properties') {
      navigate('/properties');
    }
  };

  // Logs the user out and goes back to the login page
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Navbar expand="md" light className="bg-white border-bottom px-3">
      <Link to="/properties" className="navbar-brand d-flex align-items-center fw-bold">
        <span className="brand-logo">L</span>
        LeaseNest
      </Link>
      <NavbarToggler onClick={toggleMenu} />
      <Collapse isOpen={isOpen} navbar>
        <Nav className="me-auto" navbar>
          <NavItem>
            <NavLink to="/properties" className={getLinkClass}>Properties</NavLink>
          </NavItem>
          <NavItem>
            <NavLink to="/leases" className={getLinkClass}>Leases</NavLink>
          </NavItem>
          <NavItem>
            <NavLink to="/about" className={getLinkClass}>About</NavLink>
          </NavItem>
        </Nav>
        <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
          <Input
            type="text"
            placeholder="Search by title or city…"
            value={search}
            onChange={handleSearch}
            style={{ minWidth: '240px' }}
          />
          {user && <span className="text-muted small d-none d-lg-inline">{user.name}</span>}
          <Button color="light" className="border" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </Collapse>
    </Navbar>
  );
}

export default AppNavbar;
