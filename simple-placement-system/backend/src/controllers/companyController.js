const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getCompanies = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 100);
    const skip = (page - 1) * limit;

    const where = {};
    if (req.query.blacklisted === 'true') where.Is_Blacklisted = true;
    if (req.query.blacklisted === 'false') where.Is_Blacklisted = false;
    if (req.query.search) {
      where.OR = [
        { Company_Name: { contains: req.query.search, mode: 'insensitive' } },
        { Industry: { contains: req.query.search, mode: 'insensitive' } },
        { Location: { contains: req.query.search, mode: 'insensitive' } }
      ];
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        include: {
          opportunities: true,
          placedStudents: true
        },
        orderBy: { Company_Name: 'asc' },
        skip,
        take: limit
      }),
      prisma.company.count({ where })
    ]);

    return res.json({
      success: true,
      data: companies,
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

const toggleCompanyBlacklist = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Is_Blacklisted } = req.body;

    if (typeof Is_Blacklisted !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Is_Blacklisted must be a boolean' });
    }

    const updated = await prisma.company.update({
      where: { Company_ID: Number.parseInt(id, 10) },
      data: { Is_Blacklisted },
      include: {
        opportunities: true,
        placedStudents: true
      }
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getCompanies, toggleCompanyBlacklist };
