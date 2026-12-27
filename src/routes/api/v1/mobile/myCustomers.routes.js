const express = require('express');
const router = express.Router();
const { protect } = require('../../../../middleware/auth');
const myCustomersController = require('../../../../controllers/v1/myCustomers.controller');

// GET /api/v1/mobile/customers/my
router.get(
  '/customers/my',
  protect(['SALES_REP', 'BRANCH_MANAGER']),
  myCustomersController.getMyCustomers
);

module.exports = router;
