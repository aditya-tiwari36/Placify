const express = require('express');
const { applyForOpportunity, getApplicationsByStudent, updateApplicationStatus, getAllApplications } = require('../controllers/applicationController');
const { requireAdmin, requireAdminOrSelf, requireAuth } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', requireAuth, applyForOpportunity);
router.get('/all', requireAdmin, getAllApplications);
router.get('/student/:studentId', requireAdminOrSelf('studentId'), getApplicationsByStudent);
router.put('/:id/status', requireAdmin, updateApplicationStatus);

module.exports = router;
