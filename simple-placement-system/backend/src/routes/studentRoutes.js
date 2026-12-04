const express = require('express');
const {
  getStudentInfo,
  getAllStudents,
  toggleEligibility,
  addStudentSkill,
  deleteStudentSkill,
  createStudent,
  updateStudent,
  deleteStudent,
  markStudentAsPlaced,
  toggleStudentBlacklist
} = require('../controllers/studentController');
const { requireAdmin, requireAdminOrSelf } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', requireAdmin, getAllStudents);
router.post('/', requireAdmin, createStudent);
router.get('/:id', requireAdminOrSelf('id'), getStudentInfo);
router.put('/:id', requireAdmin, updateStudent);
router.delete('/:id', requireAdmin, deleteStudent);
router.patch('/:id/eligible', requireAdmin, toggleEligibility);
router.put('/:id/place', requireAdmin, markStudentAsPlaced);
router.put('/:id/blacklist', requireAdmin, toggleStudentBlacklist);

router.post('/:id/skills', requireAdminOrSelf('id'), addStudentSkill);
router.delete('/:id/skills/:skillId', requireAdminOrSelf('id'), deleteStudentSkill);

module.exports = router;
