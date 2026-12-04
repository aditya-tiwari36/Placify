const { PrismaClient } = require('@prisma/client');
const { calculateMatchScore } = require('../services/matchingService');
const { serializeOpportunity, flattenOpportunitySkills } = require('../utils/serializers');

const prisma = new PrismaClient();

const opportunityInclude = {
  company: true,
  requiredSkills: { include: { skill: true } }
};

const syncNamedOpportunitySkills = async (opportunityId, skillNames = []) => {
  const normalizedSkills = [...new Set(skillNames.map((skill) => String(skill).trim()).filter(Boolean))];
  if (!normalizedSkills.length) {
    return;
  }

  const existingSkills = await prisma.skill.findMany({
    where: {
      Skill_Name: {
        in: normalizedSkills
      }
    }
  });

  const existingSkillMap = new Map(existingSkills.map((skill) => [skill.Skill_Name, skill]));
  const defaultWeight = Math.max(15, Math.floor(100 / normalizedSkills.length));

  for (const skillName of normalizedSkills) {
    let skill = existingSkillMap.get(skillName);
    if (!skill) {
      skill = await prisma.skill.create({ data: { Skill_Name: skillName } });
      existingSkillMap.set(skillName, skill);
    }

    await prisma.opportunitySkill.upsert({
      where: {
        Opportunity_ID_Skill_ID: {
          Opportunity_ID: opportunityId,
          Skill_ID: skill.Skill_ID
        }
      },
      update: {},
      create: {
        Opportunity_ID: opportunityId,
        Skill_ID: skill.Skill_ID,
        Weightage: defaultWeight
      }
    });
  }
};

const buildOpportunityWhere = (query = {}) => {
  const where = {};

  if (query.search) {
    where.OR = [
      { Title: { contains: query.search, mode: 'insensitive' } },
      { company: { is: { Company_Name: { contains: query.search, mode: 'insensitive' } } } },
      { company: { is: { Industry: { contains: query.search, mode: 'insensitive' } } } }
    ];
  }

  if (query.excludeBlacklistedCompanies === 'true') {
    where.company = { is: { Is_Blacklisted: false } };
  }

  return where;
};

const hydrateOpportunity = (opportunity, student = null) => {
  const serialized = serializeOpportunity(opportunity);
  if (!student) {
    return serialized;
  }

  return {
    ...serialized,
    matchScore: calculateMatchScore(student, serialized)
  };
};

const getOpportunities = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 100);
    const skip = (page - 1) * limit;
    const where = buildOpportunityWhere(req.query);

    const [opportunities, total] = await Promise.all([
      prisma.opportunity.findMany({
        where,
        include: opportunityInclude,
        orderBy: { Deadline: 'asc' },
        skip,
        take: limit
      }),
      prisma.opportunity.count({ where })
    ]);

    let student = null;
    if (req.query.studentId) {
      student = await prisma.student.findUnique({
        where: { Student_ID: Number.parseInt(req.query.studentId, 10) },
        include: { skills: { include: { skill: true } } }
      });
    }

    return res.json({
      success: true,
      data: opportunities.map((opportunity) => hydrateOpportunity(opportunity, student)),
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

const getOpportunityById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const opportunity = await prisma.opportunity.findUnique({
      where: { Opportunity_ID: Number.parseInt(id, 10) },
      include: opportunityInclude
    });

    if (!opportunity) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }

    let student = null;
    if (req.query.studentId) {
      student = await prisma.student.findUnique({
        where: { Student_ID: Number.parseInt(req.query.studentId, 10) },
        include: { skills: { include: { skill: true } } }
      });
    }

    return res.json({ success: true, data: hydrateOpportunity(opportunity, student) });
  } catch (error) {
    return next(error);
  }
};

const createOpportunity = async (req, res, next) => {
  try {
    const {
      Company_ID,
      Title,
      Type,
      No_of_Positions,
      Salary,
      Minimum_CGPA,
      Deadline,
      Mode,
      Required_Skills = [],
      Max_Backlogs = 0
    } = req.body;

    if (!Company_ID || !Title || !Type || !No_of_Positions || Salary === undefined || Minimum_CGPA === undefined || !Deadline || !Mode) {
      return res.status(400).json({ success: false, message: 'All required opportunity fields must be provided' });
    }

    const newOpportunity = await prisma.opportunity.create({
      data: {
        Company_ID: Number.parseInt(Company_ID, 10),
        Title: String(Title).trim(),
        Type: String(Type).trim(),
        No_of_Positions: Number.parseInt(No_of_Positions, 10),
        Salary: Number.parseFloat(Salary),
        Minimum_CGPA: Number.parseFloat(Minimum_CGPA),
        Deadline: new Date(Deadline),
        Mode: String(Mode).trim(),
        Required_Skills: Array.isArray(Required_Skills)
          ? [...new Set(Required_Skills.map((skill) => String(skill).trim()).filter(Boolean))]
          : [],
        Max_Backlogs: Number.parseInt(Max_Backlogs, 10) || 0
      },
      include: opportunityInclude
    });

    await syncNamedOpportunitySkills(newOpportunity.Opportunity_ID, newOpportunity.Required_Skills);

    const hydratedOpportunity = await prisma.opportunity.findUnique({
      where: { Opportunity_ID: newOpportunity.Opportunity_ID },
      include: opportunityInclude
    });

    return res.status(201).json({ success: true, data: hydrateOpportunity(hydratedOpportunity || newOpportunity) });
  } catch (error) {
    return next(error);
  }
};

const addOpportunitySkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Skill_ID, Weightage } = req.body;
    const opportunityId = Number.parseInt(id, 10);

    if (!Number.parseInt(Skill_ID, 10) || !Number.parseInt(Weightage, 10)) {
      return res.status(400).json({ success: false, message: 'Skill_ID and Weightage are required' });
    }

    const newSkill = await prisma.opportunitySkill.create({
      data: {
        Opportunity_ID: opportunityId,
        Skill_ID: Number.parseInt(Skill_ID, 10),
        Weightage: Number.parseInt(Weightage, 10)
      },
      include: { skill: true }
    });

    const opportunitySkills = await prisma.opportunitySkill.findMany({
      where: { Opportunity_ID: opportunityId },
      include: { skill: true }
    });

    await prisma.opportunity.update({
      where: { Opportunity_ID: opportunityId },
      data: { Required_Skills: flattenOpportunitySkills(opportunitySkills) }
    });

    return res.status(201).json({ success: true, data: newSkill });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Skill already assigned to opportunity' });
    }

    return next(error);
  }
};

const deleteOpportunitySkill = async (req, res, next) => {
  try {
    const { id, skillId } = req.params;
    const opportunityId = Number.parseInt(id, 10);

    await prisma.opportunitySkill.delete({
      where: {
        Opportunity_ID_Skill_ID: {
          Opportunity_ID: opportunityId,
          Skill_ID: Number.parseInt(skillId, 10)
        }
      }
    });

    const opportunitySkills = await prisma.opportunitySkill.findMany({
      where: { Opportunity_ID: opportunityId },
      include: { skill: true }
    });

    await prisma.opportunity.update({
      where: { Opportunity_ID: opportunityId },
      data: { Required_Skills: flattenOpportunitySkills(opportunitySkills) }
    });

    return res.json({ success: true, message: 'Requirement removed' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getOpportunities,
  getOpportunityById,
  createOpportunity,
  addOpportunitySkill,
  deleteOpportunitySkill
};
