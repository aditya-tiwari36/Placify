const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const opportunityRoutes = require('./src/routes/opportunityRoutes');
const applicationRoutes = require('./src/routes/applicationRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');
const companyRoutes = require('./src/routes/companyRoutes');
const skillRoutes = require('./src/routes/skillRoutes');
const departmentRoutes = require('./src/routes/departmentRoutes');
const errorHandler = require('./src/middleware/errorHandler');
const { attachUser } = require('./src/middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;
const frontendPath = path.join(__dirname, '..', 'frontend');

// Middleware
app.use(cors());
app.use(express.json());
app.use(attachUser);
app.use(express.static(frontendPath));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/departments', departmentRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
