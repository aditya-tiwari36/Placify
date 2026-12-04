const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const departmentsSeed = [
  'Computer Engineering',
  'Information Technology',
  'Electronics and Telecommunication',
  'Mechanical Engineering',
  'Civil Engineering'
];

const companiesSeed = [
  { Company_Name: 'Tata Consultancy Services', Industry: 'IT Services', Location: 'Mumbai, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'Infosys', Industry: 'IT Services', Location: 'Pune, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'Accenture', Industry: 'Consulting', Location: 'Bengaluru, Karnataka', Is_Blacklisted: false },
  { Company_Name: 'Capgemini', Industry: 'IT Services', Location: 'Mumbai, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'Reliance Jio', Industry: 'Telecommunication', Location: 'Navi Mumbai, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'Microsoft India', Industry: 'Technology', Location: 'Hyderabad, Telangana', Is_Blacklisted: false },
  { Company_Name: 'Amazon India', Industry: 'E-Commerce', Location: 'Bengaluru, Karnataka', Is_Blacklisted: false },
  { Company_Name: 'Google India', Industry: 'Technology', Location: 'Bengaluru, Karnataka', Is_Blacklisted: false },
  { Company_Name: 'Larsen & Toubro', Industry: 'Engineering', Location: 'Chennai, Tamil Nadu', Is_Blacklisted: false },
  { Company_Name: 'Mahindra & Mahindra', Industry: 'Automobile', Location: 'Pune, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'ZS Associates', Industry: 'Analytics', Location: 'Pune, Maharashtra', Is_Blacklisted: false },
  { Company_Name: 'Wipro', Industry: 'IT Services', Location: 'Hyderabad, Telangana', Is_Blacklisted: true }
];

const masterSkills = [
  'Java',
  'Python',
  'C++',
  'JavaScript',
  'TypeScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'SQL',
  'AWS',
  'Docker',
  'Git',
  'Data Structures',
  'Algorithms',
  'Machine Learning',
  'TensorFlow',
  'Power BI',
  'Excel',
  'AutoCAD',
  'SolidWorks',
  'PLC',
  'Computer Networks',
  'Cloud Computing',
  'REST APIs',
  'Testing',
  'Spring Boot',
  'Linux'
];

const opportunityTemplates = [
  { company: 'Tata Consultancy Services', Title: 'Ninja Developer', Type: 'Full-Time', No_of_Positions: 45, Salary: 360000, Minimum_CGPA: 6.5, Mode: 'On_Campus', Max_Backlogs: 1, Required_Skills: ['Java', 'SQL', 'Data Structures', 'REST APIs'] },
  { company: 'Infosys', Title: 'Systems Engineer', Type: 'Full-Time', No_of_Positions: 30, Salary: 420000, Minimum_CGPA: 6.5, Mode: 'Hybrid', Max_Backlogs: 1, Required_Skills: ['Java', 'SQL', 'Testing', 'Git'] },
  { company: 'Accenture', Title: 'Associate Software Engineer', Type: 'Full-Time', No_of_Positions: 28, Salary: 450000, Minimum_CGPA: 6.8, Mode: 'Virtual', Max_Backlogs: 0, Required_Skills: ['JavaScript', 'Node.js', 'REST APIs', 'Git'] },
  { company: 'Capgemini', Title: 'Analyst Programmer', Type: 'Full-Time', No_of_Positions: 18, Salary: 500000, Minimum_CGPA: 7.0, Mode: 'On_Campus', Max_Backlogs: 0, Required_Skills: ['Java', 'Spring Boot', 'SQL', 'Testing'] },
  { company: 'Reliance Jio', Title: 'Network Engineer', Type: 'Full-Time', No_of_Positions: 20, Salary: 550000, Minimum_CGPA: 7.0, Mode: 'On_Campus', Max_Backlogs: 0, Required_Skills: ['Computer Networks', 'Python', 'Cloud Computing', 'Excel'] },
  { company: 'Microsoft India', Title: 'SDE-1', Type: 'Full-Time', No_of_Positions: 4, Salary: 2400000, Minimum_CGPA: 8.7, Mode: 'Hybrid', Max_Backlogs: 0, Required_Skills: ['C++', 'Data Structures', 'Algorithms', 'REST APIs'] },
  { company: 'Amazon India', Title: 'Cloud Support Associate', Type: 'Full-Time', No_of_Positions: 12, Salary: 1100000, Minimum_CGPA: 7.8, Mode: 'Hybrid', Max_Backlogs: 0, Required_Skills: ['AWS', 'Linux', 'Cloud Computing', 'Testing'] },
  { company: 'Google India', Title: 'Software Engineering Intern', Type: 'Internship', No_of_Positions: 3, Salary: 125000, Minimum_CGPA: 8.8, Mode: 'Virtual', Max_Backlogs: 0, Required_Skills: ['Python', 'Algorithms', 'Data Structures', 'Testing'] },
  { company: 'Larsen & Toubro', Title: 'Graduate Engineer Trainee', Type: 'Full-Time', No_of_Positions: 10, Salary: 650000, Minimum_CGPA: 7.0, Mode: 'On_Campus', Max_Backlogs: 1, Required_Skills: ['AutoCAD', 'Excel', 'Testing'] },
  { company: 'Mahindra & Mahindra', Title: 'Mechanical Design Intern', Type: 'Internship', No_of_Positions: 6, Salary: 30000, Minimum_CGPA: 7.2, Mode: 'Hybrid', Max_Backlogs: 0, Required_Skills: ['SolidWorks', 'AutoCAD', 'Excel'] },
  { company: 'ZS Associates', Title: 'Business Analytics Associate', Type: 'Full-Time', No_of_Positions: 7, Salary: 950000, Minimum_CGPA: 7.6, Mode: 'Virtual', Max_Backlogs: 0, Required_Skills: ['SQL', 'Python', 'Power BI', 'Excel'] },
  { company: 'Wipro', Title: 'Project Engineer', Type: 'Full-Time', No_of_Positions: 25, Salary: 380000, Minimum_CGPA: 6.3, Mode: 'Virtual', Max_Backlogs: 1, Required_Skills: ['Java', 'Git', 'Testing', 'REST APIs'] }
];

const departmentProfiles = {
  'Computer Engineering': [
    ['Java', 'SQL', 'React.js', 'Node.js', 'MongoDB', 'Git', 'Data Structures'],
    ['Python', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    ['C++', 'Java', 'Algorithms', 'Data Structures', 'Testing', 'Git'],
    ['JavaScript', 'TypeScript', 'React.js', 'Node.js', 'REST APIs', 'Docker']
  ],
  'Information Technology': [
    ['JavaScript', 'React.js', 'Node.js', 'MongoDB', 'AWS', 'Git'],
    ['Python', 'SQL', 'Power BI', 'Excel', 'Machine Learning'],
    ['Java', 'SQL', 'Testing', 'REST APIs', 'Git'],
    ['TypeScript', 'React.js', 'Node.js', 'Cloud Computing', 'Docker']
  ],
  'Electronics and Telecommunication': [
    ['Python', 'Computer Networks', 'Cloud Computing', 'Excel', 'Testing'],
    ['C++', 'Python', 'PLC', 'Testing', 'Git'],
    ['Python', 'Machine Learning', 'TensorFlow', 'Excel'],
    ['Computer Networks', 'AWS', 'Linux', 'Cloud Computing']
  ],
  'Mechanical Engineering': [
    ['SolidWorks', 'AutoCAD', 'Excel', 'Testing'],
    ['Python', 'SolidWorks', 'AutoCAD', 'Power BI'],
    ['Excel', 'AutoCAD', 'Testing', 'Git'],
    ['SolidWorks', 'PLC', 'Excel', 'Python']
  ],
  'Civil Engineering': [
    ['AutoCAD', 'Excel', 'Testing'],
    ['AutoCAD', 'Power BI', 'Excel', 'Git'],
    ['Excel', 'Testing', 'Python'],
    ['AutoCAD', 'Excel', 'SQL']
  ]
};

const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Ishaan', 'Krish', 'Rohan', 'Dev',
  'Ananya', 'Aadhya', 'Diya', 'Kavya', 'Meera', 'Ishita', 'Riya', 'Sneha', 'Pooja', 'Tanvi'
];

const lastNames = [
  'Sharma', 'Patel', 'Reddy', 'Iyer', 'Gupta', 'Nair', 'Joshi', 'Mehta', 'Singh', 'Kadam',
  'Kulkarni', 'Rao', 'Desai', 'Shah', 'Mishra', 'Bansal', 'Verma', 'Menon', 'Das', 'Chauhan'
];

const proficiencyByIndex = ['Beginner', 'Intermediate', 'Advanced'];

const buildStudents = (departments) => {
  const students = [];
  const passingYears = [2025, 2026, 2027];
  let studentCounter = 1;

  for (const department of departments) {
    const profiles = departmentProfiles[department.Department_Name];
    for (let index = 0; index < 12; index += 1) {
      const firstName = firstNames[(studentCounter + index) % firstNames.length];
      const lastName = lastNames[(studentCounter * 2 + index) % lastNames.length];
      const name = `${firstName} ${lastName}`;
      const rollPrefix =
        department.Department_Name === 'Computer Engineering' ? 'COE' :
        department.Department_Name === 'Information Technology' ? 'IT' :
        department.Department_Name === 'Electronics and Telecommunication' ? 'EXTC' :
        department.Department_Name === 'Mechanical Engineering' ? 'MECH' : 'CIV';

      const cgpa = Number((5 + ((studentCounter * 7) % 51) / 10).toFixed(2));
      const backlogs = studentCounter % 11 === 0 ? 2 : studentCounter % 7 === 0 ? 1 : 0;
      const isBlacklisted = studentCounter % 19 === 0;
      const isEligible = !isBlacklisted && backlogs <= 1 && cgpa >= 6;
      const baseSkills = profiles[index % profiles.length];
      const extraSkill = masterSkills[(studentCounter * 3) % masterSkills.length];
      const skills = [...new Set([...baseSkills, extraSkill])];

      students.push({
        Roll_Number: `202${(studentCounter % 3) + 1}${rollPrefix}${String(studentCounter).padStart(3, '0')}`,
        Name: name,
        Email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${studentCounter}@mit.edu.in`,
        Department_ID: department.Department_ID,
        CGPA: cgpa,
        Backlogs_Count: backlogs,
        Year_of_Passing: passingYears[studentCounter % passingYears.length],
        Is_Eligible: isEligible,
        Is_Blacklisted: isBlacklisted,
        Skills: skills
      });

      studentCounter += 1;
    }
  }

  return students;
};

async function main() {
  console.log('Clearing existing data...');
  await prisma.studentSkill.deleteMany();
  await prisma.opportunitySkill.deleteMany();
  await prisma.application.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.student.deleteMany();
  await prisma.company.deleteMany();
  await prisma.department.deleteMany();
  await prisma.college.deleteMany();
  await prisma.skill.deleteMany();

  const college = await prisma.college.create({
    data: {
      College_Name: 'Mumbai Institute of Technology',
      Location: 'Mumbai, Maharashtra',
      departments: {
        create: departmentsSeed.map((Department_Name) => ({ Department_Name }))
      }
    },
    include: {
      departments: true
    }
  });

  console.log('Seeding skills...');
  const createdSkills = {};
  for (const Skill_Name of masterSkills) {
    const skill = await prisma.skill.create({ data: { Skill_Name } });
    createdSkills[Skill_Name] = skill;
  }

  console.log('Seeding companies...');
  const createdCompanies = {};
  for (const company of companiesSeed) {
    const createdCompany = await prisma.company.create({ data: company });
    createdCompanies[company.Company_Name] = createdCompany;
  }

  console.log('Seeding students...');
  const students = buildStudents(college.departments);
  const createdStudents = [];
  for (let index = 0; index < students.length; index += 1) {
    const student = students[index];
    const createdStudent = await prisma.student.create({
      data: student
    });

    createdStudents.push(createdStudent);

    for (let skillIndex = 0; skillIndex < student.Skills.length; skillIndex += 1) {
      const skillName = student.Skills[skillIndex];
      await prisma.studentSkill.create({
        data: {
          Student_ID: createdStudent.Student_ID,
          Skill_ID: createdSkills[skillName].Skill_ID,
          Proficiency: proficiencyByIndex[(index + skillIndex) % proficiencyByIndex.length]
        }
      });
    }
  }

  console.log('Seeding opportunities...');
  const createdOpportunities = [];
  for (let index = 0; index < opportunityTemplates.length; index += 1) {
    const opportunity = opportunityTemplates[index];
    const deadline = new Date(Date.UTC(2026, 4 + (index % 4), 10 + index));
    const createdOpportunity = await prisma.opportunity.create({
      data: {
        Company_ID: createdCompanies[opportunity.company].Company_ID,
        Title: opportunity.Title,
        Type: opportunity.Type,
        No_of_Positions: opportunity.No_of_Positions,
        Salary: opportunity.Salary,
        Minimum_CGPA: opportunity.Minimum_CGPA,
        Deadline: deadline,
        Mode: opportunity.Mode,
        Required_Skills: opportunity.Required_Skills,
        Max_Backlogs: opportunity.Max_Backlogs
      }
    });

    createdOpportunities.push(createdOpportunity);

    const weightStep = Math.floor(100 / opportunity.Required_Skills.length);
    for (let skillIndex = 0; skillIndex < opportunity.Required_Skills.length; skillIndex += 1) {
      const skillName = opportunity.Required_Skills[skillIndex];
      await prisma.opportunitySkill.create({
        data: {
          Opportunity_ID: createdOpportunity.Opportunity_ID,
          Skill_ID: createdSkills[skillName]?.Skill_ID || createdSkills.Java.Skill_ID,
          Weightage: Math.max(15, Math.min(50, weightStep + skillIndex * 5))
        }
      });
    }
  }

  console.log('Seeding applications and placement outcomes...');
  for (let index = 0; index < createdStudents.length; index += 1) {
    const student = createdStudents[index];
    const applicationCount = 1 + (index % 3);

    for (let offset = 0; offset < applicationCount; offset += 1) {
      const opportunity = createdOpportunities[(index + offset * 2) % createdOpportunities.length];
      const status =
        index % 17 === 0 && offset === 0 ? 'Selected' :
        index % 7 === 0 && offset === 0 ? 'Shortlisted' :
        index % 5 === 0 && offset === 1 ? 'Rejected' :
        'Applied';

      await prisma.application.create({
        data: {
          Student_ID: student.Student_ID,
          Opportunity_ID: opportunity.Opportunity_ID,
          Status: student.Is_Blacklisted ? 'Rejected' : status,
          Application_Date: new Date(Date.UTC(2026, 0, 1 + ((index + offset) % 80)))
        }
      });

      if (status === 'Selected' && !student.Is_Blacklisted) {
        await prisma.student.update({
          where: { Student_ID: student.Student_ID },
          data: {
            Is_Placed: true,
            Placed_Company_ID: opportunity.Company_ID
          }
        });
      }
    }
  }

  console.log('Seed complete.');
  console.log(`Students: ${createdStudents.length}`);
  console.log(`Companies: ${Object.keys(createdCompanies).length}`);
  console.log(`Opportunities: ${createdOpportunities.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
