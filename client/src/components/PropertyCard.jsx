import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardBody, CardTitle, Badge, Button } from 'reactstrap';
import { formatMoney } from '../utils/format';

// Card that shows one property with its Edit and Delete buttons
function PropertyCard({ property, distance, onDelete }) {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);

  // Shows the placeholder if the image link does not load
  const handleImageError = () => {
    setImageFailed(true);
  };

  // Opens the edit form of this property
  const handleEdit = () => {
    navigate(`/properties/${property._id}/edit`);
  };

  // Tells the page that this property should be deleted
  const handleDelete = () => {
    onDelete(property._id);
  };

  const showDistance = distance !== null && distance !== undefined;

  return (
    <Card className="h-100 shadow-sm overflow-hidden">
      {property.imageUrl && !imageFailed ? (
        <img src={property.imageUrl} alt={property.title} className="property-img" onError={handleImageError} />
      ) : (
        <div className="property-photo">Property photo</div>
      )}
      <CardBody>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <CardTitle tag="h5" className="mb-0">{property.title}</CardTitle>
          <Badge color={property.isAvailable ? 'success' : 'danger'}>
            {property.isAvailable ? 'Available' : 'Rented'}
          </Badge>
        </div>
        <div className="text-muted small mb-2">
          {showDistance ? `${property.city} · ${distance.toFixed(1)} km away` : property.city}
        </div>
        <div className="rent-text mb-1">{`${formatMoney(property.monthlyRent)} / month`}</div>
        <div className="text-muted small mb-3">
          {`${property.bedrooms} bd · ${property.type} · ${property.isFurnished ? 'Furnished' : 'Unfurnished'}`}
        </div>
        <div className="d-flex gap-2">
          <Button size="sm" color="light" className="border" onClick={handleEdit}>
            Edit
          </Button>
          <Button size="sm" color="danger" outline onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

export default PropertyCard;
