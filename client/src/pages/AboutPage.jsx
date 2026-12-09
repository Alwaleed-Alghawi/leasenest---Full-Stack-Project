import { Container, Card, CardBody } from 'reactstrap';

const contributions = [
  'Front-end: React pages, Reactstrap components and Redux Toolkit state',
  'Back-end: Express REST API with validation and the lease calculation',
  'Database: MongoDB (Mongoose) collections and sample data',
  'DevOps: Docker, GitHub and deployment',
];

const references = [
  'React documentation - react.dev',
  'Redux Toolkit documentation - redux-toolkit.js.org',
  'Reactstrap documentation - reactstrap.github.io',
  'React Router documentation - reactrouter.com',
  'Express documentation - expressjs.com',
  'Mongoose documentation - mongoosejs.com',
  'MongoDB Atlas documentation - mongodb.com/docs/atlas',
  'MDN Web Docs - Geolocation API',
  'Docker documentation - docs.docker.com',
];

// Page about the developer, their role and the references used
function AboutPage() {
  return (
    <Container className="py-4" style={{ maxWidth: '900px' }}>
      <h1 className="h2 fw-bold mb-1">About the Developer</h1>
      <p className="text-muted">Project team and references.</p>

      <Card className="mb-4">
        <CardBody className="p-4">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="rounded-circle" style={{ width: '72px', height: '72px', backgroundColor: '#e0ecfc' }}></div>
            <div>
              <h4 className="fw-bold mb-1">Alwaleed Khalid Al Ghawi</h4>
              <div className="text-muted">Student ID: 26S21114 · Section: 1</div>
              <div className="text-primary fw-medium">Full-Stack Developer (solo project)</div>
            </div>
          </div>
          <h6 className="fw-bold">Contributions</h6>
          <ul className="text-muted mb-0">
            {contributions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="p-4">
          <h5 className="fw-bold">References</h5>
          <ul className="text-muted mb-0">
            {references.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </Container>
  );
}

export default AboutPage;
