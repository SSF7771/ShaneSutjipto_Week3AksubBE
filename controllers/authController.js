const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userRegister = async (req, res, next) => {
  try {
    const { 
      name, email, password, dob
    } = req.body;

    // Password Validation
    const haveCaps = /[A-Z]/.test(password);  // at least one uppercase
    const haveLows = /[a-z]/.test(password);  // at least one lowercase
    const haveNums = /\d/.test(password); // at least one digit
    const haveSyms = /[@$!%*?&]/.test(password);  // at least one special char
    const haveLength = password.length >= 8;

    if (!haveLength)
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must be at least 8 characters)" });

    if (!haveCaps)
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must contain a capital)" });

    if (!haveLows)
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must contain a small letter)" });

    if (!haveNums)
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must contain at least a single number)" });

    if (!haveSyms)
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must contain a symbol)" });

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, dob: new Date(dob), role: 'reader' }
    });

    res.status(201).json({ success: true, message: "User registered successfully", user });

  } catch (error) {
    next(error); // Throw the error to errorMiddleware
  }
};

const userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) 
      return res.status(400).json({ success: false, message: "Please fill out your credentials.." });
    
    const user = await prisma.user.findUnique({ where: { email } });

    // IF USER DOES NOT EXISTS
    if (!user) 
      return res.status(404).json({ success: false, message: "User not found.." });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) 
      return res.status(401).json({ success: false, message: "Invalid Credentials..." });

    const token = jwt.sign({ 
      id: user.id, 
      role: user.role 
    }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(200).json({
      success: true,
      user,
      accessToken: token,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { 
    userRegister, 
    userLogin 
};