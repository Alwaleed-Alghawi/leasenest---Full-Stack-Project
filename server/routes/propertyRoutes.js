const express = require('express');
const protect = require('../middleware/auth');
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');

const router = express.Router();

// All property routes need a logged in user
router.use(protect);

router.route('/').get(getProperties).post(createProperty);
router.route('/:id').get(getProperty).put(updateProperty).delete(deleteProperty);

module.exports = router;
