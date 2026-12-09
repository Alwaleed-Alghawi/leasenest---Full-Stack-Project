import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { Card, CardBody, Button, Form, FormGroup, Label, Input, Alert } from 'reactstrap';
import { loginUser, registerUser } from '../slices/authSlice';

// Page where the user logs in or creates a new account
function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, loading } = useSelector((state) => state.auth);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  // Already logged in, so go straight to the properties
  if (token) {
    return <Navigate to="/properties" replace />;
  }

  // Updates the form when the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Switches between the Login and Register forms
  const changeMode = (newMode) => {
    setMode(newMode);
    setError('');
  };

  // Sends the form to the server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      setError('Please fill in all the fields');
      return;
    }

    try {
      if (mode === 'login') {
        await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
      } else {
        await dispatch(registerUser(form)).unwrap();
      }
      navigate('/properties');
    } catch (message) {
      setError(String(message));
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="page-card shadow-sm" style={{ width: '420px', maxWidth: '95%' }}>
        <CardBody className="p-4">
          <div className="d-flex align-items-center mb-3">
            <span className="brand-logo">L</span>
            <h4 className="mb-0 fw-bold">LeaseNest</h4>
          </div>
          <h3 className="fw-bold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h3>
          <p className="text-muted">Log in to manage your properties and leases.</p>

          <div className="d-flex gap-2 mb-3">
            <Button color={mode === 'login' ? 'primary' : 'light'} className="flex-fill" onClick={() => changeMode('login')}>
              Login
            </Button>
            <Button color={mode === 'register' ? 'primary' : 'light'} className="flex-fill" onClick={() => changeMode('register')}>
              Register
            </Button>
          </div>

          {error && <Alert color="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <FormGroup>
                <Label for="name">Name</Label>
                <Input id="name" name="name" type="text" placeholder="Your name" value={form.name} onChange={handleChange} />
              </FormGroup>
            )}
            <FormGroup>
              <Label for="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
            </FormGroup>
            <Button color="primary" type="submit" block disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
            </Button>
          </Form>

          <p className="text-muted small text-center mt-3 mb-0">
            Demo account: demo@leasenest.com / demo1234
          </p>
        </CardBody>
      </Card>
    </div>
  );
}

export default LoginPage;
