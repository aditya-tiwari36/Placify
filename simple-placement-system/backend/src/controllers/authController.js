const { PrismaClient } = require('@prisma/client');
const { createAuthToken } = require('../utils/authToken');
const { serializeStudent } = require('../utils/serializers');

const prisma = new PrismaClient();

const login = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ success: false, message: 'Email and role are required' });
    }

    if (role === 'Admin') {
      if (String(email).trim().toLowerCase() === 'admin@college.edu') {
        const user = { role: 'Admin', name: 'System Admin', Email: 'admin@college.edu' };
        return res.json({ success: true, user, token: createAuthToken(user) });
      }

      return res.status(401).json({ success: false, message: 'Invalid Admin Credentials' });
    }

    const student = await prisma.student.findUnique({
      where: { Email: String(email).trim().toLowerCase() },
      include: {
        department: true,
        placedCompany: true,
        skills: { include: { skill: true } }
      }
    });

    if (!student) {
      return res.status(401).json({ success: false, message: 'Student not found' });
    }

    const user = { ...serializeStudent(student), role: 'Student' };
    return res.json({ success: true, user, token: createAuthToken(user) });
  } catch (error) {
    return next(error);
  }
};

module.exports = { login };
