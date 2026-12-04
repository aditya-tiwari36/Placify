const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllDepartments = async (req, res, next) => {
  try {
    const deps = await prisma.department.findMany({
      orderBy: { Department_Name: 'asc' }
    });
    res.json({ success: true, data: deps });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllDepartments };
