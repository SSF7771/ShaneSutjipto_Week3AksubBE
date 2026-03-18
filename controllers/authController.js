const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userRegister = async (req, res, next) => {
  try {
    const { 
      name, email, password, dob
    } = req.body;

    // Password Validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) 
      return res.status(400).json({ success: false, message: "Password does not meet the criterias (Must be at least 8 characters, Has a capital, small letter, number, and symbol)" });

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