const express = require('express');
const router = express.Router();
const { getSkills, createSkill, deleteSkill } = require('../controllers/skillController');
const { requireAdmin, requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, getSkills);
router.post('/', requireAdmin, createSkill);
router.delete('/:id', requireAdmin, deleteSkill);

module.exports = router;
