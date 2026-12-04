const toNumber = (value) => {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'object' && typeof value.toNumber === 'function') {
    return value.toNumber();
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

const flattenStudentSkills = (studentSkills = []) =>
  studentSkills.map((item) => item.skill?.Skill_Name).filter(Boolean);

const flattenOpportunitySkills = (requiredSkills = []) =>
  requiredSkills.map((item) => item.skill?.Skill_Name).filter(Boolean);

const serializeStudent = (student) => ({
  ...student,
  CGPA: toNumber(student.CGPA),
  skillsList: flattenStudentSkills(student.skills),
  skills: student.skills || [],
  Skills: student.Skills || flattenStudentSkills(student.skills),
  placedCompanyName: student.placedCompany?.Company_Name || null
});

const serializeOpportunity = (opportunity) => ({
  ...opportunity,
  Salary: toNumber(opportunity.Salary),
  Minimum_CGPA: toNumber(opportunity.Minimum_CGPA),
  requiredSkillsList: flattenOpportunitySkills(opportunity.requiredSkills),
  Required_Skills: opportunity.Required_Skills || flattenOpportunitySkills(opportunity.requiredSkills)
});

module.exports = {
  toNumber,
  flattenStudentSkills,
  flattenOpportunitySkills,
  serializeStudent,
  serializeOpportunity
};
