const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getSkills = async (req, res) => {
  try {
    const skills = await prisma.skill.findMany({
      include: {
        _count: {
          select: {
            studentSkills: true,
            opportunitySkills: true
          }
        }
      },
      orderBy: { Skill_Name: 'asc' }
    });
    const data = skills.map(s => ({
       ...s,
       Usage_Count: s._count.studentSkills + s._count.opportunitySkills
    }));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const createSkill = async (req, res) => {
  try {
    const { Skill_Name } = req.body;
    const newSkill = await prisma.skill.create({
      data: { Skill_Name }
    });
    res.status(201).json({ success: true, data: newSkill });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Skill already exists' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.skill.delete({
      where: { Skill_ID: parseInt(id) }
    });
    res.json({ success: true, message: 'Skill deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { getSkills, createSkill, deleteSkill };
