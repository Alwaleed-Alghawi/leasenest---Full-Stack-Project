import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppNavbar from './components/AppNavbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyFormPage from './pages/PropertyFormPage';
import LeasesPage from './pages/LeasesPage';
import LeaseFormPage from './pages/LeaseFormPage';
import AboutPage from './pages/AboutPage';

// Main component: shows the navbar (when logged in) and all the pages
function App() {
  const token = useSelector((state) => state.auth.token);

  return (
    <>
      {token && <AppNavbar />}
      <Routes>
        <Route path="/" element={<Navigate to="/properties" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/properties" element={<ProtectedRoute><PropertiesPage /></ProtectedRoute>} />
        <Route path="/properties/new" element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>} />
        <Route path="/properties/:id/edit" element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>} />
        <Route path="/leases" element={<ProtectedRoute><LeasesPage /></ProtectedRoute>} />
        <Route path="/leases/new" element={<ProtectedRoute><LeaseFormPage /></ProtectedRoute>} />
        <Route path="/leases/:id/edit" element={<ProtectedRoute><LeaseFormPage /></ProtectedRoute>} />
        <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/properties" replace />} />
      </Routes>
      {token && <Footer />}
    </>
  );
}

export default App;
