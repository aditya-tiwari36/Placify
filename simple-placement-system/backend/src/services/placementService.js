const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const syncStudentPlacementStatus = async (studentId, tx = prisma) => {
  const selectedApplications = await tx.application.findMany({
    where: {
      Student_ID: studentId,
      Status: 'Selected'
    },
    include: {
      opportunity: {
        include: {
          company: true
        }
      }
    },
    orderBy: {
      Application_Date: 'desc'
    }
  });

  const latestSelection = selectedApplications[0];

  return tx.student.update({
    where: { Student_ID: studentId },
    data: {
      Is_Placed: Boolean(latestSelection),
      Placed_Company_ID: latestSelection ? latestSelection.opportunity.Company_ID : null
    },
    include: {
      placedCompany: true,
      department: true,
      skills: { include: { skill: true } }
    }
  });
};

module.exports = { syncStudentPlacementStatus };
