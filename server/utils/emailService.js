const axios = require('axios');

const sendEmail = async ({ email, subject, message }) => {
  try {
    if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM_ADDRESS) {
      throw new Error('Email credentials not configured in environment variables');
    }

    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: {
          name: process.env.EMAIL_FROM_NAME || 'AI Cold Mail Generator',
          email: process.env.EMAIL_FROM_ADDRESS // must be a verified sender in Brevo
        },
        to: [{ email }],
        subject,
        textContent: message,
        htmlContent: `<p>${message}</p>`
      },
      {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        timeout: 10000 // fail fast instead of hanging
      }
    );

    console.log('Email sent:', response.data.messageId || response.data);
    return { success: true, message: 'Email sent successfully', messageId: response.data.messageId };
  } catch (error) {
    const detail = error.response?.data || error.message;
    console.error('Brevo email error:', detail);
    throw new Error(`Failed to send email: ${JSON.stringify(detail)}`);
  }
};

module.exports = sendEmail;