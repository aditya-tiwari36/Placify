const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, totalOpportunities, totalApplications, placedStudents, blacklistedStudents, blacklistedCompanies] =
      await Promise.all([
        prisma.student.count(),
        prisma.opportunity.count(),
        prisma.application.count(),
        prisma.student.count({ where: { Is_Placed: true } }),
        prisma.student.count({ where: { Is_Blacklisted: true } }),
        prisma.company.count({ where: { Is_Blacklisted: true } })
      ]);

    const applicationsWithCompany = await prisma.application.findMany({
      include: {
        opportunity: {
          include: { company: true }
        }
      }
    });

    const industryStats = {};
    applicationsWithCompany.forEach((application) => {
      const industry = application.opportunity.company.Industry;
      industryStats[industry] = (industryStats[industry] || 0) + 1;
    });

    return res.json({
      success: true,
      data: {
        totalStudents,
        totalOpportunities,
        totalApplications,
        placedStudents,
        blacklistedStudents,
        blacklistedCompanies,
        chartData: {
          labels: Object.keys(industryStats),
          data: Object.values(industryStats)
        }
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboardStats };
