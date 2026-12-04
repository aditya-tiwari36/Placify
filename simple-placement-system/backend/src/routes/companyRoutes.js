const express = require('express');
const { getCompanies, toggleCompanyBlacklist } = require('../controllers/companyController');
const { requireAdmin, requireAuth } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', requireAuth, getCompanies);
router.put('/:id/blacklist', requireAdmin, toggleCompanyBlacklist);

module.exports = router;
