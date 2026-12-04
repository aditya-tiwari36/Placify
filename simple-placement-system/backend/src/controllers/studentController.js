const { PrismaClient } = require('@prisma/client');
const { serializeStudent, flattenStudentSkills } = require('../utils/serializers');

const prisma = new PrismaClient();

const parseStudentFilters = (query = {}) => {
  const filters = {};

  if (query.placed === 'true') filters.Is_Placed = true;
  if (query.placed === 'false') filters.Is_Placed = false;
  if (query.blacklisted === 'true') filters.Is_Blacklisted = true;
  if (query.blacklisted === 'false') filters.Is_Blacklisted = false;
  if (query.eligible === 'true') filters.Is_Eligible = true;
  if (query.eligible === 'false') filters.Is_Eligible = false;

  return filters;
};

const buildStudentWhere = (query = {}) => {
  const where = {
    ...parseStudentFilters(query)
  };

  if (query.search) {
    where.OR = [
      { Name: { contains: query.search, mode: 'insensitive' } },
      { Email: { contains: query.search, mode: 'insensitive' } },
      { Roll_Number: { contains: query.search, mode: 'insensitive' } }
    ];
  }

  return where;
};

const studentInclude = {
  department: { include: { college: true } },
  placedCompany: true,
  skills: { include: { skill: true } }
};

const syncNamedStudentSkills = async (studentId, skillNames = []) => {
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

  for (const skillName of normalizedSkills) {
    let skill = existingSkillMap.get(skillName);
    if (!skill) {
      skill = await prisma.skill.create({ data: { Skill_Name: skillName } });
      existingSkillMap.set(skillName, skill);
    }

    await prisma.studentSkill.upsert({
      where: {
        Student_ID_Skill_ID: {
          Student_ID: studentId,
          Skill_ID: skill.Skill_ID
        }
      },
      update: {},
      create: {
        Student_ID: studentId,
        Skill_ID: skill.Skill_ID,
        Proficiency: 'Intermediate'
      }
    });
  }
};

const getPagination = (query = {}) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 25, 1), 100);

  return { page, limit, skip: (page - 1) * limit };
};

const buildStudentPayload = async (body, existingStudentId = null) => {
  const {
    Name,
    Email,
    Roll_Number,
    Department_ID,
    Year_of_Passing,
    CGPA,
    Backlogs_Count = 0,
    Resume_URL,
    Is_Eligible = true,
    Skills = []
  } = body;

  if (!Name || !Email || !Department_ID || !Year_of_Passing || CGPA === undefined || CGPA === null) {
    return { error: 'Name, Email, Department, Year of Passing, and CGPA are required' };
  }

  const normalizedEmail = String(Email).trim().toLowerCase();
  const normalizedRoll = Roll_Number ? String(Roll_Number).trim() : null;
  const parsedDepartmentId = Number.parseInt(Department_ID, 10);
  const parsedYear = Number.parseInt(Year_of_Passing, 10);
  const parsedBacklogs = Number.parseInt(Backlogs_Count, 10) || 0;
  const parsedCGPA = Number.parseFloat(CGPA);

  if (!Number.isInteger(parsedDepartmentId)) {
    return { error: 'Department_ID must be a valid number' };
  }

  if (!Number.isInteger(parsedYear)) {
    return { error: 'Year_of_Passing must be a valid year' };
  }

  if (Number.isNaN(parsedCGPA) || parsedCGPA < 0 || parsedCGPA > 10) {
    return { error: 'CGPA must be a number between 0 and 10' };
  }

  if (parsedBacklogs < 0) {
    return { error: 'Backlogs_Count cannot be negative' };
  }

  const duplicateWhere = existingStudentId
    ? {
        OR: [{ Email: normalizedEmail }, ...(normalizedRoll ? [{ Roll_Number: normalizedRoll }] : [])],
        NOT: { Student_ID: existingStudentId }
      }
    : {
        OR: [{ Email: normalizedEmail }, ...(normalizedRoll ? [{ Roll_Number: normalizedRoll }] : [])]
      };

  const duplicate = await prisma.student.findFirst({ where: duplicateWhere });
  if (duplicate) {
    return { error: 'Student with this email or roll number already exists' };
  }

  const skillNames = Array.isArray(Skills)
    ? [...new Set(Skills.map((skill) => String(skill).trim()).filter(Boolean))]
    : [];

  return {
    data: {
      Name: String(Name).trim(),
      Email: normalizedEmail,
      ...(normalizedRoll ? { Roll_Number: normalizedRoll } : {}),
      Department_ID: parsedDepartmentId,
      Year_of_Passing: parsedYear,
      CGPA: parsedCGPA,
      Backlogs_Count: parsedBacklogs,
      Resume_URL: Resume_URL ? String(Resume_URL).trim() : null,
      Is_Eligible: Boolean(Is_Eligible),
      Skills: skillNames
    }
  };
};

const getStudentInfo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({
      where: { Student_ID: Number.parseInt(id, 10) },
      include: studentInclude
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.json({ success: true, data: serializeStudent(student) });
  } catch (error) {
    return next(error);
  }
};

const getAllStudents = async (req, res, next) => {
  try {
    const where = buildStudentWhere(req.query);
    const { page, limit, skip } = getPagination(req.query);

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: studentInclude,
        orderBy: [{ Is_Placed: 'asc' }, { Roll_Number: 'asc' }],
        skip,
        take: limit
      }),
      prisma.student.count({ where })
    ]);

    return res.json({
      success: true,
      data: students.map(serializeStudent),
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

const toggleEligibility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Is_Eligible } = req.body;

    if (typeof Is_Eligible !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Is_Eligible must be a boolean' });
    }

    const updated = await prisma.student.update({
      where: { Student_ID: Number.parseInt(id, 10) },
      data: { Is_Eligible },
      include: studentInclude
    });

    return res.json({ success: true, data: serializeStudent(updated) });
  } catch (error) {
    return next(error);
  }
};

const addStudentSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Skill_ID, Proficiency } = req.body;
    const studentId = Number.parseInt(id, 10);
    const skillId = Number.parseInt(Skill_ID, 10);

    if (!Number.isInteger(skillId) || !['Beginner', 'Intermediate', 'Advanced'].includes(Proficiency)) {
      return res.status(400).json({ success: false, message: 'Valid Skill_ID and Proficiency are required' });
    }

    const newSkill = await prisma.studentSkill.create({
      data: {
        Student_ID: studentId,
        Skill_ID: skillId,
        Proficiency
      },
      include: { skill: true }
    });

    const studentSkills = await prisma.studentSkill.findMany({
      where: { Student_ID: studentId },
      include: { skill: true }
    });

    await prisma.student.update({
      where: { Student_ID: studentId },
      data: { Skills: flattenStudentSkills(studentSkills) }
    });

    return res.status(201).json({ success: true, data: newSkill });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Skill already assigned' });
    }

    return next(error);
  }
};

const deleteStudentSkill = async (req, res, next) => {
  try {
    const { id, skillId } = req.params;
    const studentId = Number.parseInt(id, 10);

    await prisma.studentSkill.delete({
      where: {
        Student_ID_Skill_ID: {
          Student_ID: studentId,
          Skill_ID: Number.parseInt(skillId, 10)
        }
      }
    });

    const studentSkills = await prisma.studentSkill.findMany({
      where: { Student_ID: studentId },
      include: { skill: true }
    });

    await prisma.student.update({
      where: { Student_ID: studentId },
      data: { Skills: flattenStudentSkills(studentSkills) }
    });

    return res.json({ success: true, message: 'Skill removed' });
  } catch (error) {
    return next(error);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const payload = await buildStudentPayload(req.body);
    if (payload.error) {
      return res.status(400).json({ success: false, message: payload.error });
    }

    if (!payload.data.Roll_Number) {
      return res.status(400).json({ success: false, message: 'Roll_Number is required' });
    }

    const newStudent = await prisma.student.create({
      data: payload.data,
      include: studentInclude
    });

    await syncNamedStudentSkills(newStudent.Student_ID, payload.data.Skills);

    const hydratedStudent = await prisma.student.findUnique({
      where: { Student_ID: newStudent.Student_ID },
      include: studentInclude
    });

    return res.status(201).json({ success: true, data: serializeStudent(hydratedStudent) });
  } catch (error) {
    return next(error);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentId = Number.parseInt(id, 10);
    const existingStudent = await prisma.student.findUnique({
      where: { Student_ID: studentId }
    });

    if (!existingStudent) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const mergedBody = {
      ...existingStudent,
      ...req.body,
      Roll_Number: req.body.Roll_Number ?? existingStudent.Roll_Number
    };
    const payload = await buildStudentPayload(mergedBody, studentId);

    if (payload.error) {
      return res.status(400).json({ success: false, message: payload.error });
    }

    const updated = await prisma.student.update({
      where: { Student_ID: studentId },
      data: payload.data,
      include: studentInclude
    });

    if (Array.isArray(req.body.Skills)) {
      await syncNamedStudentSkills(studentId, payload.data.Skills);
    }

    const hydratedStudent = await prisma.student.findUnique({
      where: { Student_ID: studentId },
      include: studentInclude
    });

    return res.json({ success: true, data: serializeStudent(hydratedStudent || updated) });
  } catch (error) {
    return next(error);
  }
};

const markStudentAsPlaced = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Company_ID } = req.body;
    const studentId = Number.parseInt(id, 10);
    const companyId = Number.parseInt(Company_ID, 10);

    if (!Number.isInteger(companyId)) {
      return res.status(400).json({ success: false, message: 'Company_ID is required' });
    }

    const updated = await prisma.student.update({
      where: { Student_ID: studentId },
      data: {
        Is_Placed: true,
        Placed_Company_ID: companyId
      },
      include: studentInclude
    });

    return res.json({ success: true, data: serializeStudent(updated) });
  } catch (error) {
    return next(error);
  }
};

const toggleStudentBlacklist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Is_Blacklisted } = req.body;

    if (typeof Is_Blacklisted !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Is_Blacklisted must be a boolean' });
    }

    const updated = await prisma.student.update({
      where: { Student_ID: Number.parseInt(id, 10) },
      data: {
        Is_Blacklisted,
        ...(Is_Blacklisted
          ? { Is_Eligible: false }
          : {})
      },
      include: studentInclude
    });

    return res.json({ success: true, data: serializeStudent(updated) });
  } catch (error) {
    return next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentId = Number.parseInt(id, 10);

    await prisma.application.deleteMany({ where: { Student_ID: studentId } });
    await prisma.studentSkill.deleteMany({ where: { Student_ID: studentId } });
    await prisma.student.delete({ where: { Student_ID: studentId } });

    return res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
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
};
