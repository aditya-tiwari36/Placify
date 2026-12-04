const { verifyAuthToken } = require('../utils/authToken');

const attachUser = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const user = verifyAuthToken(token);

  if (user) {
    req.user = user;
  }

  next();
};

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  next();
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }

  next();
};

const requireAdmin = requireRole('Admin');

const requireAdminOrSelf = (studentIdParam = 'id') => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  if (req.user.role === 'Admin') {
    return next();
  }

  const requestedStudentId = Number.parseInt(req.params[studentIdParam], 10);
  if (req.user.role === 'Student' && req.user.Student_ID === requestedStudentId) {
    return next();
  }

  return res.status(403).json({ success: false, message: 'You can only access your own profile' });
};

module.exports = {
  attachUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requireAdminOrSelf
};
