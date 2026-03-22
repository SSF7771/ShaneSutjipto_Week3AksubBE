const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const verifyUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) 
        return res.status(401).json({ success: false, message: "Please do the login step!" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user) 
      return res.status(403).json({ success: false, message: "User not found!" });
    
    req.user = user;
    next();
    
  } catch (error) {
    res.status(401).json({ success: false, message: "Token Invalid!", error: error.message });
  }
};

const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: Access Denied" });
    }
    next();
  };
};

module.exports = { 
    verifyUser,
    authorize
};