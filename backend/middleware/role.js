// middleware/role.js
const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
};

roleMiddleware.isAdmin = roleMiddleware('admin');
roleMiddleware.isStudent = roleMiddleware('student');

module.exports = roleMiddleware;