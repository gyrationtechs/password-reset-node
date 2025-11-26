const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const { sendPasswordResetEmail, sendPasswordChangeConfirmation } = require('../services/EmailService');

// Request password reset
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({
        error: 'Please provide a valid email address',
      });
    }

    // Find user (but don't reveal if user exists)
    const user = await User.findOne({ email: email.toLowerCase() });
    
    // Always return success to prevent email enumeration
    if (!user) {
      return res.status(200).json({
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    }

    // Delete any existing reset tokens for this user
    await PasswordReset.deleteMany({ userId: user._id });

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash token before saving to database
    const hashedToken = await bcrypt.hash(resetToken, 10);

    // Save hashed token to database
    await PasswordReset.create({
      userId: user._id,
      token: hashedToken,
    });

    // Send reset email with original (unhashed) token
    await sendPasswordResetEmail(user.email, user.name, resetToken);

    res.status(200).json({
      message: 'If an account with that email exists, a password reset link has been sent.',
    });

  } catch (error) {
    console.error('Error in requestPasswordReset:', error);
    res.status(500).json({
      error: 'An error occurred. Please try again later.',
    });
  }
};

// Verify reset token
exports.verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        error: 'Reset token is required',
      });
    }

    // Find all reset tokens and check each one
    const resetTokens = await PasswordReset.find().populate('userId');

    let validToken = null;
    for (const resetToken of resetTokens) {
      const isValid = await bcrypt.compare(token, resetToken.token);
      if (isValid) {
        validToken = resetToken;
        break;
      }
    }

    if (!validToken) {
      return res.status(400).json({
        error: 'Invalid or expired reset token',
      });
    }

    res.status(200).json({
      message: 'Token is valid',
      email: validToken.userId.email,
    });

  } catch (error) {
    console.error('Error in verifyResetToken:', error);
    res.status(500).json({
      error: 'An error occurred. Please try again later.',
    });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Validate inputs
    if (!token) {
      return res.status(400).json({
        error: 'Reset token is required',
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long',
      });
    }

    // Find valid reset token
    const resetTokens = await PasswordReset.find().populate('userId');

    let validToken = null;
    for (const resetToken of resetTokens) {
      const isValid = await bcrypt.compare(token, resetToken.token);
      if (isValid) {
        validToken = resetToken;
        break;
      }
    }

    if (!validToken) {
      return res.status(400).json({
        error: 'Invalid or expired reset token',
      });
    }

    // Update user password
    const user = validToken.userId;
    user.password = password;
    await user.save();

    // Delete used token
    await PasswordReset.deleteOne({ _id: validToken._id });

    // Send confirmation email
    await sendPasswordChangeConfirmation(user.email, user.name);

    res.status(200).json({
      message: 'Password has been reset successfully',
    });

  } catch (error) {
    console.error('Error in resetPassword:', error);
    res.status(500).json({
      error: 'An error occurred. Please try again later.',
    });
  }
};