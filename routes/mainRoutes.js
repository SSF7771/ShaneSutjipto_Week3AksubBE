const express = require('express');
const router = express.Router();
const { 
    assignRole,
    createNews,
    editNews,
    publishNews,
    deleteNews,
    searchNews, 
} = require('../controllers/mainController');
const authorize = require('../middlewares/roleCheckerMiddleware');
const { verifyUser } = require("../middlewares/authMiddleware")

// PUBLIC & RATE LIMITED ROUTES
router.get('/news/search', searchNews);

// PROTECTED ROUTES
router.put('/admin/assign-role', verifyUser, authorize(['admin']), assignRole);

router.post('/news', verifyUser, authorize(['writer', 'admin']), createNews);
router.put('/news/:id', verifyUser, authorize(['writer', 'admin']), editNews);
router.patch('/news/:id/publish', verifyUser, authorize(['editor']), publishNews);
router.delete('/news/:id', verifyUser, authorize(['writer', 'editor', 'admin']), deleteNews);

module.exports = router;