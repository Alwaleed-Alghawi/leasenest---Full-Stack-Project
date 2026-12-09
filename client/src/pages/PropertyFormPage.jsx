import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Card, CardBody, Row, Col, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import api, { getErrorMessage } from '../api';
import { createProperty, updateProperty } from '../slices/propertySlice';

const amenityOptions = ['Parking', 'Pool', 'Gym', 'Air conditioning'];

const emptyForm = {
  title: '',
  address: '',
  city: '',
  monthlyRent: '',
  bedrooms: '',
  type: '',
  availableFrom: '',
  isFurnished: 'yes',
  amenities: [],
  latitude: '',
  longitude: '',
  imageUrl: '',
};

// Form page used to add a new property or edit an existing one
function PropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // When editing, load the property from the server and fill the form
  useEffect(() => {
    if (!isEdit) return;

    // Gets the property and puts its values in the form
    const loadProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        const p = response.data;
        setForm({
          title: p.title,
          address: p.address,
          city: p.city,
          monthlyRent: String(p.monthlyRent),
          bedrooms: String(p.bedrooms),
          type: p.type,
          availableFrom: p.availableFrom ? p.availableFrom.slice(0, 10) : '',
          isFurnished: p.isFurnished ? 'yes' : 'no',
          amenities: p.amenities || [],
          latitude: p.latitude !== undefined ? String(p.latitude) : '',
          longitude: p.longitude !== undefined ? String(p.longitude) : '',
          imageUrl: p.imageUrl || '',
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };

    loadProperty();
  }, [id, isEdit]);

  // Updates the form when the user types or selects something
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Adds or removes an amenity when its checkbox is clicked
  const handleAmenity = (name) => {
    if (form.amenities.includes(name)) {
      setForm({ ...form, amenities: form.amenities.filter((item) => item !== name) });
    } else {
      setForm({ ...form, amenities: [...form.amenities, name] });
    }
  };

  // Hides the preview picture if the link does not load
  const hideBrokenImage = (e) => {
    e.target.style.display = 'none';
  };

  // Fills the latitude and longitude with the user's current location
  const handleUseLocation = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Your browser does not support location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((oldForm) => ({
          ...oldForm,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
      },
      () => {
        setError('Could not get your location. Please allow location access in the browser.');
      }
    );
  };

  // Checks the form, then sends it to the server to create or update the property
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.address.trim() || !form.city.trim() || !form.type || form.monthlyRent === '' || form.bedrooms === '') {
      setError('Please fill in all required fields');
      return;
    }

    const data = {
      ...form,
      monthlyRent: Number(form.monthlyRent),
      bedrooms: Number(form.bedrooms),
      isFurnished: form.isFurnished === 'yes',
    };

    setSaving(true);
    try {
      if (isEdit) {
        await dispatch(updateProperty({ id, data })).unwrap();
      } else {
        await dispatch(createProperty(data)).unwrap();
      }
      navigate('/properties');
    } catch (message) {
      setError(String(message));
      setSaving(false);
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: '800px' }}>
      <Card className="page-card shadow-sm">
        <CardBody className="p-4">
          <h2 className="fw-bold">{isEdit ? 'Edit Property' : 'Add Property'}</h2>
          <p className="text-muted">Fill in the details of the property.</p>

          {error && <Alert color="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit} noValidate>
            <FormGroup>
              <Label for="title">Title *</Label>
              <Input id="title" name="title" type="text" placeholder="e.g. Seaview Apartment" value={form.title} onChange={handleChange} />
            </FormGroup>

            <FormGroup>
              <Label for="imageUrl">Image URL (optional)</Label>
              <Input id="imageUrl" name="imageUrl" type="text" placeholder="https://example.com/photo.jpg" value={form.imageUrl} onChange={handleChange} />
              <div className="text-muted small">Paste the link of a photo. It must start with http:// or https://</div>
              {form.imageUrl && (
                <img key={form.imageUrl} src={form.imageUrl} alt="Preview" className="mt-2 rounded" style={{ maxHeight: '120px' }} onError={hideBrokenImage} />
              )}
            </FormGroup>

            <Row>
              <Col md="6">
                <FormGroup>
                  <Label for="address">Address *</Label>
                  <Input id="address" name="address" type="text" placeholder="Street / building" value={form.address} onChange={handleChange} />
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup>
                  <Label for="city">City *</Label>
                  <Input id="city" name="city" type="text" placeholder="Muscat" value={form.city} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <Row>
              <Col md="6">
                <FormGroup>
                  <Label for="monthlyRent">Monthly Rent (OMR) *</Label>
                  <Input id="monthlyRent" name="monthlyRent" type="number" min="1" placeholder="350" value={form.monthlyRent} onChange={handleChange} />
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup>
                  <Label for="bedrooms">Bedrooms *</Label>
                  <Input id="bedrooms" name="bedrooms" type="number" min="0" placeholder="2" value={form.bedrooms} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <Row>
              <Col md="6">
                <FormGroup>
                  <Label for="type">Property Type *</Label>
                  <Input id="type" name="type" type="select" value={form.type} onChange={handleChange}>
                    <option value="">Select type</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Studio">Studio</option>
                  </Input>
                </FormGroup>
              </Col>
              <Col md="6">
                <FormGroup>
                  <Label for="availableFrom">Available From</Label>
                  <Input id="availableFrom" name="availableFrom" type="date" value={form.availableFrom} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <FormGroup tag="fieldset">
              <Label className="d-block">Furnished?</Label>
              <FormGroup check inline>
                <Input type="radio" id="furnishedYes" name="isFurnished" value="yes" checked={form.isFurnished === 'yes'} onChange={handleChange} />
                <Label check for="furnishedYes">Yes</Label>
              </FormGroup>
              <FormGroup check inline>
                <Input type="radio" id="furnishedNo" name="isFurnished" value="no" checked={form.isFurnished === 'no'} onChange={handleChange} />
                <Label check for="furnishedNo">No</Label>
              </FormGroup>
            </FormGroup>

            <FormGroup>
              <Label className="d-block">Amenities</Label>
              {amenityOptions.map((name) => (
                <FormGroup check inline key={name}>
                  <Input
                    type="checkbox"
                    id={`amenity-${name}`}
                    checked={form.amenities.includes(name)}
                    onChange={() => handleAmenity(name)}
                  />
                  <Label check for={`amenity-${name}`}>{name}</Label>
                </FormGroup>
              ))}
            </FormGroup>

            <Row className="align-items-end">
              <Col md="4" className="mb-3">
                <Button type="button" color="light" className="border w-100" onClick={handleUseLocation}>
                  📍 Use my current location
                </Button>
              </Col>
              <Col md="4">
                <FormGroup>
                  <Label for="latitude">Latitude</Label>
                  <Input id="latitude" name="latitude" type="number" step="any" placeholder="23.5880" value={form.latitude} onChange={handleChange} />
                </FormGroup>
              </Col>
              <Col md="4">
                <FormGroup>
                  <Label for="longitude">Longitude</Label>
                  <Input id="longitude" name="longitude" type="number" step="any" placeholder="58.3829" value={form.longitude} onChange={handleChange} />
                </FormGroup>
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-2">
              <Button type="button" color="light" className="border" onClick={() => navigate('/properties')}>
                Cancel
              </Button>
              <Button type="submit" color="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Property'}
              </Button>
            </div>
          </Form>
        </CardBody>
      </Card>
    </Container>
  );
}

export default PropertyFormPage;
