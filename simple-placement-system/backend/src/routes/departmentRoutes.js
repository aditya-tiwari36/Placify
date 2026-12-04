const express = require('express');
const { getAllDepartments } = require('../controllers/departmentController');
const { requireAuth } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', requireAuth, getAllDepartments);

module.exports = router;
