const express = require('express');
const router = express.Router();
const { userRegister, userLogin } = require('../controllers/authController');
const authLimiter = require('../middlewares/rateLimiterMiddleware');

router.post('/register', authLimiter, userRegister);
router.post('/login', authLimiter, userLogin);

module.exports = router;