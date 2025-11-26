const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Request password reset
router.post('/forgot-password', authController.requestPasswordReset);

// Verify reset token
router.get('/reset-password/:token', authController.verifyResetToken);

// Reset password
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;