const express = require('express');
const protect = require('../middleware/auth');
const {
  getLeases,
  getLease,
  createLease,
  updateLease,
  deleteLease,
} = require('../controllers/leaseController');

const router = express.Router();

// All lease routes need a logged in user
router.use(protect);

router.route('/').get(getLeases).post(createLease);
router.route('/:id').get(getLease).put(updateLease).delete(deleteLease);

module.exports = router;
