const { PrismaClient } = require('@prisma/client');
const { calculateMatchScore } = require('../services/matchingService');
const { serializeOpportunity, serializeStudent } = require('../utils/serializers');
const { syncStudentPlacementStatus } = require('../services/placementService');

const prisma = new PrismaClient();
const allowedStatuses = ['Applied', 'Shortlisted', 'Rejected', 'Selected'];

const applicationInclude = {
  student: {
    include: {
      department: true,
      placedCompany: true,
      skills: { include: { skill: true } }
    }
  },
  opportunity: {
    include: {
      company: true,
      requiredSkills: { include: { skill: true } }
    }
  }
};

const buildApplicationWhere = (query = {}) => {
  const where = {};

  if (query.status && allowedStatuses.includes(query.status)) {
    where.Status = query.status;
  }

  if (query.search) {
    where.OR = [
      { student: { is: { Name: { contains: query.search, mode: 'insensitive' } } } },
      { student: { is: { Roll_Number: { contains: query.search, mode: 'insensitive' } } } },
      { opportunity: { is: { Title: { contains: query.search, mode: 'insensitive' } } } },
      { opportunity: { is: { company: { is: { Company_Name: { contains: query.search, mode: 'insensitive' } } } } } }
    ];
  }

  return where;
};

const enrichApplication = (application) => {
  const student = serializeStudent(application.student);
  const opportunity = serializeOpportunity(application.opportunity);

  return {
    ...application,
    student,
    opportunity,
    matchScore: calculateMatchScore(student, opportunity)
  };
};

const applyForOpportunity = async (req, res, next) => {
  try {
    const { Student_ID, Opportunity_ID } = req.body;
    const studentId = Number.parseInt(Student_ID, 10);
    const opportunityId = Number.parseInt(Opportunity_ID, 10);

    if (!Number.isInteger(studentId) || !Number.isInteger(opportunityId)) {
      return res.status(400).json({ success: false, message: 'Student_ID and Opportunity_ID are required' });
    }

    if (req.user?.role === 'Student' && req.user.Student_ID !== studentId) {
      return res.status(403).json({ success: false, message: 'You can only submit your own applications' });
    }

    const [student, opportunity, existing] = await Promise.all([
      prisma.student.findUnique({
        where: { Student_ID: studentId },
        include: { skills: { include: { skill: true } } }
      }),
      prisma.opportunity.findUnique({
        where: { Opportunity_ID: opportunityId },
        include: {
          company: true,
          requiredSkills: { include: { skill: true } }
        }
      }),
      prisma.application.findFirst({
        where: {
          Student_ID: studentId,
          Opportunity_ID: opportunityId
        }
      })
    ]);

    if (!student || !opportunity) {
      return res.status(404).json({ success: false, message: 'Student or opportunity not found' });
    }

    if (existing) {
      return res.status(400).json({ success: false, message: 'Already applied' });
    }

    if (student.Is_Blacklisted) {
      return res.status(400).json({ success: false, message: 'Blacklisted students cannot apply' });
    }

    if (student.Is_Placed) {
      return res.status(400).json({ success: false, message: 'Placed students cannot apply for new opportunities' });
    }

    if (!student.Is_Eligible) {
      return res.status(400).json({ success: false, message: 'Student is not eligible to apply' });
    }

    if (opportunity.company.Is_Blacklisted) {
      return res.status(400).json({ success: false, message: 'This company is currently blacklisted' });
    }

    const application = await prisma.application.create({
      data: {
        Student_ID: studentId,
        Opportunity_ID: opportunityId,
        Status: 'Applied'
      },
      include: applicationInclude
    });

    return res.status(201).json({ success: true, data: enrichApplication(application) });
  } catch (error) {
    return next(error);
  }
};

const getApplicationsByStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const parsedStudentId = Number.parseInt(studentId, 10);

    const applications = await prisma.application.findMany({
      where: { Student_ID: parsedStudentId },
      include: {
        opportunity: {
          include: { company: true, requiredSkills: { include: { skill: true } } }
        }
      },
      orderBy: { Application_Date: 'desc' }
    });

    return res.json({
      success: true,
      data: applications.map((application) => ({
        ...application,
        opportunity: serializeOpportunity(application.opportunity)
      }))
    });
  } catch (error) {
    return next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Status } = req.body;
    const applicationId = Number.parseInt(id, 10);

    if (!allowedStatuses.includes(Status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const application = await tx.application.update({
        where: { Application_ID: applicationId },
        data: { Status },
        include: {
          student: true,
          opportunity: { include: { company: true } }
        }
      });

      await syncStudentPlacementStatus(application.Student_ID, tx);

      return tx.application.findUnique({
        where: { Application_ID: applicationId },
        include: applicationInclude
      });
    });

    return res.json({ success: true, data: enrichApplication(updated) });
  } catch (error) {
    return next(error);
  }
};

const getAllApplications = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 100);
    const skip = (page - 1) * limit;
    const where = buildApplicationWhere(req.query);

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: applicationInclude,
        orderBy: { Application_Date: 'desc' },
        skip,
        take: limit
      }),
      prisma.application.count({ where })
    ]);

    return res.json({
      success: true,
      data: applications.map(enrichApplication),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  applyForOpportunity,
  getApplicationsByStudent,
  updateApplicationStatus,
  getAllApplications
};
