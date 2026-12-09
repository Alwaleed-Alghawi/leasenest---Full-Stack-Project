import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

// Only shows the page if the user is logged in, otherwise goes to the login page
function ProtectedRoute({ children }) {
  const token = useSelector((state) => state.auth.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
