const nodemailer = require('nodemailer');



// Create transporter

const createTransporter = () => {

  return nodemailer.createTransport({

    service: 'gmail',

    host: process.env.EMAIL_HOST || 'smtp.gmail.com',

    port: parseInt(process.env.EMAIL_PORT) || 587,

    secure: false, // true for 465, false for other ports

    auth: {

      user: process.env.EMAIL_USER,

      pass: process.env.EMAIL_PASS

    }

  });

};



// Send OTP Email

const sendOTPEmail = async (email, otp, name) => {

  try {

    const transporter = createTransporter();



    const mailOptions = {

      from: `"Store Management System" <${process.env.EMAIL_USER}>`,

      to: email,

      subject: 'Email Verification - OTP Code',

      html: `

        <!DOCTYPE html>

        <html>

        <head>

          <style>

            body {

              font-family: Arial, sans-serif;

              line-height: 1.6;

              color: #333;

              max-width: 600px;

              margin: 0 auto;

              padding: 20px;

            }

            .container {

              background-color: #f9f9f9;

              border-radius: 10px;

              padding: 30px;

              box-shadow: 0 2px 4px rgba(0,0,0,0.1);

            }

            .header {

              text-align: center;

              color: #4a5568;

              margin-bottom: 30px;

            }

            .otp-box {

              background-color: #ffffff;

              border: 2px dashed #4299e1;

              border-radius: 8px;

              padding: 20px;

              text-align: center;

              margin: 30px 0;

            }

            .otp-code {

              font-size: 32px;

              font-weight: bold;

              color: #2d3748;

              letter-spacing: 8px;

              font-family: 'Courier New', monospace;

            }

            .message {

              color: #4a5568;

              margin: 20px 0;

            }

            .footer {

              margin-top: 30px;

              padding-top: 20px;

              border-top: 1px solid #e2e8f0;

              text-align: center;

              color: #718096;

              font-size: 12px;

            }

            .warning {

              background-color: #fff5f5;

              border-left: 4px solid #fc8181;

              padding: 15px;

              margin: 20px 0;

              border-radius: 4px;

            }

          </style>

        </head>

        <body>

          <div class="container">

            <div class="header">

              <h1>Email Verification</h1>

            </div>

           

            <p class="message">Hello ${name},</p>

           

            <p class="message">

              Thank you for registering with Layers.

              Please use the following OTP (One-Time Password) to verify your email address:

            </p>

           

            <div class="otp-box">

              <div class="otp-code">${otp}</div>

            </div>

           

            <div class="warning">

              <strong>⚠️ Important:</strong> This OTP will expire in 10 minutes.

              Do not share this code with anyone.

            </div>

           

            <p class="message">

              If you didn't request this verification, please ignore this email.

            </p>

           

            <div class="footer">

              <p>This is an automated email. Please do not reply.</p>

              <p>&copy; ${new Date().getFullYear()} Store Management System. All rights reserved.</p>

            </div>

          </div>

        </body>

        </html>

      `,

      text: `

        Email Verification - OTP Code

       

        Hello ${name},

       

        Thank you for registering with Layers.

        Please use the following OTP to verify your email address:

       

        OTP: ${otp}

       

        This OTP will expire in 10 minutes.

        Do not share this code with anyone.

       

        If you didn't request this verification, please ignore this email.

      `

    };



    const info = await transporter.sendMail(mailOptions);

    console.log('Email sent successfully:', info.messageId);

    return { success: true, messageId: info.messageId };

  } catch (error) {

    console.error('Error sending email:', error);

    return { success: false, error: error.message };

  }

};



// Send Contact Form Email
const sendContactEmail = async (name, email, subject, query) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"LAYERS Contact Us Form" <${process.env.EMAIL_USER}>`,
      to: 'mayankchaudhary7289@gmail.com', // Recipient email
      replyTo: email, // Allow replying directly to the sender
      subject: `Contact Us Form: ${subject}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #f9f9f9;
              border-radius: 10px;
              padding: 30px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              color: #4a5568;
              margin-bottom: 30px;
              border-bottom: 2px solid #4299e1;
              padding-bottom: 20px;
            }
            .info-box {
              background-color: #ffffff;
              border-left: 4px solid #4299e1;
              padding: 15px;
              margin: 15px 0;
              border-radius: 4px;
            }
            .label {
              font-weight: bold;
              color: #2d3748;
              margin-right: 10px;
            }
            .message-box {
              background-color: #ffffff;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              text-align: center;
              color: #718096;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Contact Us Form Submission</h1>
            </div>
            
            <div class="info-box">
              <p><span class="label">Name:</span> ${name}</p>
              <p><span class="label">Email:</span> <a href="mailto:${email}">${email}</a></p>
              <p><span class="label">Subject:</span> ${subject}</p>
            </div>

            <div class="message-box">
              <p><strong>Message:</strong></p>
              <p style="white-space: pre-wrap;">${query}</p>
            </div>

            <div class="footer">
              <p>This email was sent from the LAYERS contact form.</p>
              <p>You can reply directly to this email to respond to ${name}.</p>
              <p>&copy; ${new Date().getFullYear()} LAYERS. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Contact Us Form Submission
        
        Name: ${name}
        Email: ${email}
        Subject: ${subject}
        
        Message:
        ${query}
        
        ---
        This email was sent from the LAYERS contact Us form.
       
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Contact form email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending contact form email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendOTPEmail,
  sendContactEmail
};

