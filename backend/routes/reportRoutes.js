
const express = require('express');
const { getSalesReport } = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/sales', protect, adminOnly, getSalesReport);

module.exports = router;
