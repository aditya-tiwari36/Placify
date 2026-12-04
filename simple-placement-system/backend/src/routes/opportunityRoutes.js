const express = require('express');
const { getOpportunities, getOpportunityById, createOpportunity, addOpportunitySkill, deleteOpportunitySkill } = require('../controllers/opportunityController');
const { requireAdmin, requireAuth } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', requireAuth, getOpportunities);
router.get('/:id', requireAuth, getOpportunityById);
router.post('/', requireAdmin, createOpportunity);

router.post('/:id/skills', requireAdmin, addOpportunitySkill);
router.delete('/:id/skills/:skillId', requireAdmin, deleteOpportunitySkill);

module.exports = router;
