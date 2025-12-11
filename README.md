# Discount and Offer Management System

A full-stack MERN application for managing discount coupons and offers for online stores.

## Features

### For Stores
- Create, edit, and delete coupons
- Set expiry dates and usage limits
- Attach redirect links to store websites
- Track coupon usage with detailed analytics
- View top performing coupons
- Monitor recent usage activity

### For Users
- Browse all available coupons
- Copy coupon codes with one click
- Mark coupons as used
- Redirect to store websites via provided links
- View coupon details and expiry dates

## Tech Stack

- **Frontend**: React.js, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (MongoDB Atlas)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Project Structure

```
final/
├── server/                 # Backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   ├── server.js          # Express server
│   └── package.json
├── client/                # Frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── utils/         # API utilities
│   │   └── App.js
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account (connection string already configured)

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Update `.env` file with your MongoDB connection string (already configured):
```
MONGODB_URI=mongodb+srv://mayankstore:Mynk123@@store.tbmeh0y.mongodb.net/?appName=store
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
```

4. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in client directory:
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the React app:
```bash
npm start
```

The app will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register/user` - Register as user
- `POST /api/auth/register/store` - Register as store
- `POST /api/auth/login` - Login (user or store)
- `GET /api/auth/me` - Get current user (protected)

### Coupons
- `GET /api/coupons/active` - Get all active coupons (public)
- `GET /api/coupons/store` - Get store's coupons (store only)
- `GET /api/coupons/:id` - Get single coupon
- `POST /api/coupons` - Create coupon (store only)
- `PUT /api/coupons/:id` - Update coupon (store only)
- `DELETE /api/coupons/:id` - Delete coupon (store only)
- `POST /api/coupons/:id/use` - Mark coupon as used (user only)

### Analytics
- `GET /api/analytics` - Get store analytics (store only)

## Usage

1. **Landing Page**: Visit the homepage to see the landing page with login/register options
2. **Register**: Create an account as either a User or Store
3. **Login**: Login with your credentials
4. **Store Dashboard**: 
   - Create and manage coupons
   - View analytics
   - Track usage
5. **User Dashboard**: 
   - Browse available coupons
   - Copy codes
   - Mark as used
   - Visit store websites

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- Input validation

## Notes

- The MongoDB connection string includes special characters that are URL-encoded in the server code
- Change the JWT_SECRET in production
- All passwords must be at least 6 characters
- Coupon codes are automatically converted to uppercase









