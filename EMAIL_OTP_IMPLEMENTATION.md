# Email OTP Verification Implementation
### Backend Changes

1. **New Dependencies**
   - `nodemailer` - Installed for sending emails

2. **New Files Created**
   - `server/models/OTP.js` - MongoDB model for storing temporary OTPs
   - `server/utils/emailService.js` - Email service using nodemailer
   - `server/.env` - Environment variables file (created with your credentials)

3. **Updated Files**
   - `server/routes/auth.js` - Added three new endpoints:
     - `POST /api/auth/register/send-otp` - Sends OTP to user's email
     - `POST /api/auth/register/verify-otp` - Verifies OTP and creates account
     - `POST /api/auth/register/resend-otp` - Resends OTP if needed

### Frontend Changes

1. **Updated Files**
   - `client/src/components/Register.js` - Added OTP verification step:
     - Registration form → OTP verification screen → Account created
     - Added OTP input field with 6-digit validation
     - Added "Resend OTP" functionality
     - Added "Back to registration" option

## How It Works

1. **User Registration Flow:**
   - User fills out registration form (name, email, password, role)
   - On form submission, OTP is generated and sent to user's email
   - User is shown OTP verification screen
   - User enters 6-digit OTP from email
   - OTP is verified, and account is created
   - User is redirected to their dashboard

2. **OTP Details:**
   - 6-digit numeric code
   - Valid for 10 minutes
   - Automatically deleted from database after expiration
   - Can be resent if needed

## Environment Variables

The `.env` file has been created in the `server` directory with:
- MongoDB Atlas connection string
- Gmail email credentials (storemanagementsystemweb@gmail.com)
- Server port configuration

**Note:** The `.env` file contains sensitive information and should NOT be committed to git.

## Testing the Implementation

1. **Start the server:**
   ```bash
   cd server
   npm start
   ```

2. **Start the client:**
   ```bash
   cd client
   npm start
   ```

3. **Test Registration:**
   - Go to the registration page
   - Fill out the form
   - Submit the form
   - Check your email for the OTP
   - Enter the OTP in the verification screen
   - Account should be created successfully

## Email Configuration

The email service is configured to use Gmail SMTP with:
- **Email:** storemanagementsystemweb@gmail.com
- **App Password:** ----------
- **Host:** smtp.gmail.com
- **Port:** 587

## Security Features

- OTPs expire after 10 minutes
- OTPs are automatically deleted from database
- Only one active OTP per email at a time
- User data is stored temporarily until OTP verification
- Email validation before account creation

## Troubleshooting

1. **Email not received:**
   - Check spam folder
   - Verify email address is correct
   - Check server logs for email sending errors
   - Verify Gmail app password is correct

2. **OTP expired:**
   - Click "Resend OTP" to get a new code
   - OTPs are valid for 10 minutes only

3. **Server errors:**
   - Ensure `.env` file exists in `server` directory
   - Verify MongoDB connection is working
   - Check that nodemailer is installed

## Files Modified/Created

### Created:
- `server/models/OTP.js`
- `server/utils/emailService.js`
- `server/.env`
- `server/ENV_SETUP.md`

### Modified:
- `server/routes/auth.js`
- `client/src/components/Register.js`
- `server/package.json` (nodemailer added)

## Next Steps

1. Test the registration flow end-to-end
2. Verify emails are being sent correctly
3. Test OTP expiration (wait 10+ minutes)
4. Test resend OTP functionality
5. Monitor server logs for any issues

---

**Implementation Complete!** ✅

Your registration system now includes email OTP verification using nodemailer.



