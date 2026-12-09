import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Card, CardBody, Row, Col, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import api, { getErrorMessage } from '../api';
import { fetchProperties } from '../slices/propertySlice';
import { createLease, updateLease } from '../slices/leaseSlice';
import { calculateLease } from '../utils/leaseCalc';
import { formatMoney } from '../utils/format';

const emptyForm = {
  tenantName: '',
  tenantPhone: '',
  property: '',
  startDate: '',
  endDate: '',
  deposit: '',
  isActive: true,
};

// Form page used to add a new lease or edit an existing one
function LeaseFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const properties = useSelector((state) => state.properties.items);
  const [form, setForm] = useState(emptyForm);
  const [oldLease, setOldLease] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Loads the properties for the dropdown
  useEffect(() => {
    dispatch(fetchProperties());
  }, [dispatch]);

  // When editing, load the lease from the server and fill the form
  useEffect(() => {
    if (!isEdit) return;

    // Gets the lease and puts its values in the form
    const loadLease = async () => {
      try {
        const response = await api.get(`/leases/${id}`);
        const lease = response.data;
        setOldLease(lease);
        setForm({
          tenantName: lease.tenantName,
          tenantPhone: lease.tenantPhone,
          property: lease.property._id,
          startDate: lease.startDate.slice(0, 10),
          endDate: lease.endDate.slice(0, 10),
          deposit: String(lease.deposit),
          isActive: lease.isActive,
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };

    loadLease();
  }, [id, isEdit]);

  // Updates the form when the user types, selects or ticks something
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  // Works out the total preview shown under the form (the server calculates the final total)
  const getPreview = () => {
    const property = properties.find((item) => item._id === form.property);
    if (!property || !form.startDate || !form.endDate) return null;
    if (new Date(form.endDate) <= new Date(form.startDate)) return null;

    // When editing the same property, the lease keeps its old rent
    let rent = property.monthlyRent;
    if (oldLease && oldLease.property._id === form.property) {
      rent = oldLease.monthlyRent;
    }

    const deposit = Number(form.deposit || 0);
    const { months, totalAmount } = calculateLease(form.startDate, form.endDate, rent, deposit);
    return { months, rent, deposit, totalAmount };
  };

  // Checks the form, then sends it to the server to create or update the lease
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.tenantName.trim() || !form.tenantPhone.trim() || !form.property || !form.startDate || !form.endDate) {
      setError('Please fill in all required fields');
      return;
    }

    const data = { ...form, deposit: Number(form.deposit || 0) };

    setSaving(true);
    try {
      if (isEdit) {
        await dispatch(updateLease({ id, data })).unwrap();
      } else {
        await dispatch(createLease(data)).unwrap();
      }
      navigate('/leases');
    } catch (message) {
      setError(String(message));
      setSaving(false);
    }
  };

  // The dropdown shows available properties (and the lease's own property when editing)
  const propertyChoices = properties.filter((item) => item.isAvailable || item._id === form.property);
  const preview = getPreview();

  return (
    <Container className="py-4" style={{ maxWidth: '800px' }}>
      <Card className="page-card shadow-sm">
        <CardBody className="p-4">
          <h2 className="fw-bold">{isEdit ? 'Edit Lease' : 'Add Lease'}</h2>
          <p className="text-muted">The server checks the dates and availability, then calculates the final total.</p>

          {error && <Alert color="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit} noValidate>
            <Row>
              <Col md="6">
                <FormGroup>
                  <Label for="tenantName">Tenant Name *</Label>
                  <Input id="tenantName" name="tenantName" type="text" placeholder="Full name" value={form.tenantName} onChange={handleChange} />
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup>
                  <Label for="tenantPhone">Tenant Phone *</Label>
                  <Input id="tenantPhone" name="tenantPhone" type="text" placeholder="+968 9XXX XXXX" value={form.tenantPhone} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <FormGroup>
              <Label for="property">Property (available only) *</Label>
              <Input id="property" name="property" type="select" value={form.property} onChange={handleChange}>
                <option value="">Select a property</option>
                {propertyChoices.map((item) => (
                  <option key={item._id} value={item._id}>
                    {`${item.title} (${formatMoney(item.monthlyRent)}/month)`}
                  </option>
                ))}
              </Input>
            </FormGroup>

            <Row>
              <Col md="6">
                <FormGroup>
                  <Label for="startDate">Start Date *</Label>
                  <Input id="startDate" name="startDate" type="date" value={form.startDate} onChange={handleChange} />
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup>
                  <Label for="endDate">End Date *</Label>
                  <Input id="endDate" name="endDate" type="date" value={form.endDate} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <FormGroup>
              <Label for="deposit">Security Deposit (OMR)</Label>
              <Input id="deposit" name="deposit" type="number" min="0" placeholder="150" value={form.deposit} onChange={handleChange} />
            </FormGroup>

            <FormGroup check className="mb-3">
              <Input id="isActive" name="isActive" type="checkbox" checked={form.isActive} onChange={handleChange} />
              <Label check for="isActive">Lease is active</Label>
            </FormGroup>

            <div className="summary-box mb-3">
              <div className="small fw-semibold text-primary mb-2">Total preview</div>
              {preview ? (
                <>
                  <div className="d-flex justify-content-between"><span>Duration</span><span>{preview.months} months</span></div>
                  <div className="d-flex justify-content-between"><span>Monthly rent</span><span>{formatMoney(preview.rent)}</span></div>
                  <div className="d-flex justify-content-between"><span>Security deposit</span><span>{formatMoney(preview.deposit)}</span></div>
                  <div className="d-flex justify-content-between fw-bold fs-5 text-primary mt-1">
                    <span>Total amount</span><span>{formatMoney(preview.totalAmount)}</span>
                  </div>
                  <div className="text-muted small mt-1">Total = months × monthly rent + deposit</div>
                </>
              ) : (
                <div className="text-muted">Choose a property and valid dates to see the total.</div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2">
              <Button type="button" color="light" className="border" onClick={() => navigate('/leases')}>
                Cancel
              </Button>
              <Button type="submit" color="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Lease'}
              </Button>
            </div>
          </Form>
        </CardBody>
      </Card>
    </Container>
  );
}

export default LeaseFormPage;
