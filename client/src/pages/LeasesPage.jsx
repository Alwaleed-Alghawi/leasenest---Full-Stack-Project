import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, Button, Table, Badge, Alert, Spinner } from 'reactstrap';
import { fetchLeases, deleteLease } from '../slices/leaseSlice';
import { formatDate, formatMoney } from '../utils/format';

// Page that shows all leases in a table
function LeasesPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((state) => state.leases);
  const [message, setMessage] = useState('');

  // Loads the leases when the page opens
  useEffect(() => {
    dispatch(fetchLeases());
  }, [dispatch]);

  // Deletes a lease after the user confirms
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lease?')) {
      return;
    }
    setMessage('');
    try {
      await dispatch(deleteLease(id)).unwrap();
    } catch (errorMessage) {
      setMessage(String(errorMessage));
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h1 className="h2 fw-bold mb-1">Leases</h1>
          <div className="text-muted">All tenant agreements with server-calculated totals.</div>
        </div>
        <Button color="primary" onClick={() => navigate('/leases/new')}>
          + Add Lease
        </Button>
      </div>

      {message && <Alert color="warning">{message}</Alert>}
      {error && <Alert color="danger">{error}</Alert>}

      {loading && items.length === 0 ? (
        <div className="text-center py-5"><Spinner color="primary" /></div>
      ) : items.length === 0 ? (
        <Alert color="light" className="text-center">No leases yet. Click "+ Add Lease" to add one.</Alert>
      ) : (
        <div className="bg-white border rounded">
          <Table responsive hover className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Tenant</th>
                <th>Property</th>
                <th>Start</th>
                <th>End</th>
                <th>Monthly Rent</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((lease) => (
                <tr key={lease._id}>
                  <td>{lease.tenantName}</td>
                  <td>{lease.property ? lease.property.title : 'Deleted property'}</td>
                  <td>{formatDate(lease.startDate)}</td>
                  <td>{formatDate(lease.endDate)}</td>
                  <td>{formatMoney(lease.monthlyRent)}</td>
                  <td className="fw-semibold text-primary">{formatMoney(lease.totalAmount)}</td>
                  <td>
                    <Badge color={lease.isActive ? 'success' : 'secondary'}>
                      {lease.isActive ? 'Active' : 'Ended'}
                    </Badge>
                  </td>
                  <td className="text-end text-nowrap">
                    <Button size="sm" color="light" className="border me-2" onClick={() => navigate(`/leases/${lease._id}/edit`)}>
                      Edit
                    </Button>
                    <Button size="sm" color="danger" outline onClick={() => handleDelete(lease._id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </Container>
  );
}

export default LeasesPage;
