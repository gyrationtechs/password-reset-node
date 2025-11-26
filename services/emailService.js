const { SendLayer } = require('sendlayer');
require('dotenv').config();

const sendlayer = new SendLayer(process.env.SENDLAYER_API_KEY);

const sendPasswordResetEmail = async (email, name, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">Password Reset Request</h1>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #333; line-height: 1.6;">
          Hi <strong>${name}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #333; line-height: 1.6;">
          We received a request to reset your password. Click the button below to create a new password:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p style="font-size: 14px; color: #666; line-height: 1.6;">
          This link will expire in <strong>15 minutes</strong> for security reasons.
        </p>
        
        <p style="font-size: 14px; color: #666; line-height: 1.6;">
          If you didn't request a password reset, please ignore this email or contact support if you have concerns.
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="font-size: 12px; color: #999; margin: 0;">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${resetUrl}" style="color: #667eea; word-break: break-all;">${resetUrl}</a>
          </p>
        </div>
      </div>
    </div>
  `;

  const textContent = `
    Hi ${name},
    
    We received a request to reset your password. Click the link below to create a new password:
    
    ${resetUrl}
    
    This link will expire in 15 minutes for security reasons.
    
    If you didn't request a password reset, please ignore this email or contact support if you have concerns.
  `;

  try {
    const response = await sendlayer.Emails.send({
      from: {
        email: process.env.FROM_EMAIL,
        name: process.env.FROM_NAME,
      },
      to: [{
        email: email,
        name: name,
      }],
      subject: 'Password Reset Request',
      html: htmlContent,
      text: textContent,
      tags: ['password-reset'],
    });

    console.log('Password reset email sent:', response);
    return response;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

const sendPasswordChangeConfirmation = async (email, name) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #10b981; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">✓ Password Changed Successfully</h1>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #333; line-height: 1.6;">
          Hi <strong>${name}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #333; line-height: 1.6;">
          Your password has been changed successfully. You can now log in with your new password.
        </p>
        
        <p style="font-size: 14px; color: #666; line-height: 1.6;">
          If you didn't make this change, please contact our support team immediately.
        </p>
      </div>
    </div>
  `;

  const textContent = `
    Hi ${name},
    
    Your password has been changed successfully. You can now log in with your new password.
    
    If you didn't make this change, please contact our support team immediately.
  `;

  try {
    await sendlayer.Emails.send({
      from: {
        email: process.env.FROM_EMAIL,
        name: process.env.FROM_NAME,
      },
      to: [{
        email: email,
        name: name,
      }],
      subject: 'Password Changed Successfully',
      html: htmlContent,
      text: textContent,
      tags: ['password-change-confirmation'],
    });
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendPasswordChangeConfirmation,
};