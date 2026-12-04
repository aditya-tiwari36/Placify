const { toNumber, flattenStudentSkills, flattenOpportunitySkills } = require('../utils/serializers');

const normalizeSkill = (skill) => String(skill || '').trim().toLowerCase();

const buildSkillSet = (skills = []) => new Set(skills.map(normalizeSkill).filter(Boolean));

const calculateMatchScore = (student, opportunity) => {
  const requiredSkills = opportunity.Required_Skills?.length
    ? opportunity.Required_Skills
    : flattenOpportunitySkills(opportunity.requiredSkills);
  const studentSkills = student.Skills?.length ? student.Skills : flattenStudentSkills(student.skills);

  const normalizedRequiredSkills = buildSkillSet(requiredSkills);
  const normalizedStudentSkills = buildSkillSet(studentSkills);

  const totalRequiredSkills = normalizedRequiredSkills.size;
  const matchedSkills = [...normalizedRequiredSkills].filter((skill) => normalizedStudentSkills.has(skill)).length;

  const skillOverlapScore = totalRequiredSkills > 0 ? (matchedSkills / totalRequiredSkills) * 70 : 0;

  const minCGPA = toNumber(opportunity.Minimum_CGPA) || 0;
  const studentCGPA = toNumber(student.CGPA) || 0;
  let cgpaScore = 0;
  if (minCGPA <= 0) {
    cgpaScore = 20;
  } else if (studentCGPA >= minCGPA) {
    const headroom = Math.min(studentCGPA - minCGPA, 2);
    cgpaScore = Math.min(20, 14 + (headroom / 2) * 6);
  } else {
    const shortfallRatio = Math.min(1, (minCGPA - studentCGPA) / minCGPA);
    cgpaScore = Math.max(0, 14 * (1 - shortfallRatio));
  }

  const maxBacklogs = Number.isInteger(opportunity.Max_Backlogs) ? opportunity.Max_Backlogs : 0;
  const backlogCount = Number.parseInt(student.Backlogs_Count, 10) || 0;
  const passesEligibilityGate =
    student.Is_Eligible !== false &&
    !student.Is_Blacklisted &&
    !student.Is_Placed &&
    backlogCount <= maxBacklogs &&
    studentCGPA >= minCGPA;

  let eligibilityScore = 0;
  if (passesEligibilityGate) {
    eligibilityScore = 10;
  } else if (
    student.Is_Eligible !== false &&
    !student.Is_Blacklisted &&
    !student.Is_Placed &&
    backlogCount <= maxBacklogs + 1
  ) {
    eligibilityScore = 4;
  }

  const finalScore = Math.round(skillOverlapScore + cgpaScore + eligibilityScore);

  return Math.max(0, Math.min(100, finalScore));
};

module.exports = { calculateMatchScore };
