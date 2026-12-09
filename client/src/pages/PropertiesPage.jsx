import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, CardBody, Button, Input, Label, FormGroup, Alert, Spinner } from 'reactstrap';
import { fetchProperties, deleteProperty } from '../slices/propertySlice';
import PropertyCard from '../components/PropertyCard';
import { getDistanceKm } from '../utils/distance';

// Page that shows all properties with filters, search and the "Near me" feature
function PropertiesPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error, search } = useSelector((state) => state.properties);
  const [type, setType] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [myLocation, setMyLocation] = useState(null);
  const [message, setMessage] = useState('');

  // Loads the properties when the page opens
  useEffect(() => {
    dispatch(fetchProperties());
  }, [dispatch]);

  // Gets the user's location from the browser, or clears it if it is already on
  const handleNearMe = () => {
    setMessage('');

    if (myLocation) {
      setMyLocation(null);
      return;
    }
    if (!navigator.geolocation) {
      setMessage('Your browser does not support location.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setMyLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => {
        setMessage('Could not get your location. Please allow location access in the browser.');
      }
    );
  };

  // Deletes a property after the user confirms
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) {
      return;
    }
    setMessage('');
    try {
      await dispatch(deleteProperty(id)).unwrap();
    } catch (errorMessage) {
      setMessage(String(errorMessage));
    }
  };

  // Filters the properties by type, availability and search text, then sorts by distance
  const getVisibleProperties = () => {
    const searchText = search.trim().toLowerCase();

    let list = items.filter((property) => {
      if (type && property.type !== type) return false;
      if (availableOnly && !property.isAvailable) return false;
      if (searchText) {
        const text = `${property.title} ${property.city}`.toLowerCase();
        if (!text.includes(searchText)) return false;
      }
      return true;
    });

    if (myLocation) {
      list = list.map((property) => {
        const hasPlace = property.latitude !== undefined && property.longitude !== undefined;
        const distance = hasPlace
          ? getDistanceKm(myLocation.lat, myLocation.lng, property.latitude, property.longitude)
          : null;
        return { ...property, distance };
      });

      // Closest first, properties without a location go last
      list.sort((a, b) => {
        if (a.distance === null && b.distance === null) return 0;
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
    }

    return list;
  };

  const visibleProperties = getVisibleProperties();

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h1 className="h2 fw-bold mb-1">Properties</h1>
          <div className="text-muted">Manage your rental units and find what is available.</div>
        </div>
        <Button color="primary" onClick={() => navigate('/properties/new')}>
          + Add Property
        </Button>
      </div>

      <Card className="mb-4">
        <CardBody>
          <Row className="align-items-center g-3">
            <Col md="3">
              <Input type="select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Property type">
                <option value="">Type: All types</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Studio">Studio</option>
              </Input>
            </Col>
            <Col md="3">
              <FormGroup check className="mb-0">
                <Input
                  type="checkbox"
                  id="availableOnly"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                />
                <Label check for="availableOnly">Available only</Label>
              </FormGroup>
            </Col>
            <Col md="3">
              <Button color={myLocation ? 'primary' : 'light'} className="border" onClick={handleNearMe}>
                {myLocation ? 'Clear location' : '📍 Near me'}
              </Button>
            </Col>
            <Col md="3" className="text-md-end text-muted small">
              Showing {visibleProperties.length} properties
            </Col>
          </Row>
        </CardBody>
      </Card>

      {message && <Alert color="warning">{message}</Alert>}
      {error && <Alert color="danger">{error}</Alert>}

      {loading && items.length === 0 ? (
        <div className="text-center py-5"><Spinner color="primary" /></div>
      ) : visibleProperties.length === 0 ? (
        <Alert color="light" className="text-center">No properties found. Click "+ Add Property" to add one.</Alert>
      ) : (
        <Row className="g-4">
          {visibleProperties.map((property) => (
            <Col md="6" lg="4" key={property._id}>
              <PropertyCard property={property} distance={property.distance} onDelete={handleDelete} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default PropertiesPage;
