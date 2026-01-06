const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const { getProfile, updateProfile, listUsers, blockUser, unblockUser } = require('../controllers/userController');

router.get('/me', auth, getProfile);
router.put('/me', auth, updateProfile);

// admin routes
router.get('/', auth, adminOnly, listUsers);
router.put('/:id/block', auth, adminOnly, blockUser);
router.put('/:id/unblock', auth, adminOnly, unblockUser);

module.exports = router;