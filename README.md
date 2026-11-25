# Project Camp – Backend

A RESTful backend API built with **Node.js, Express.js and MongoDB**. This project focuses on implementing authentication, user account management, token-based security and email verification as the foundation for a collaborative project management platform.

## Features

### Authentication & User Management
- User registration with email verification
- User login using email and password
- JWT-based authentication
- Access token and refresh token generation
- Secure password hashing using bcrypt
- Logout functionality
- Fetch authenticated user details
- Change password
- Forgot password and password reset
- Resend email verification

### Backend Infrastructure
- REST API development using Express.js
- MongoDB integration using Mongoose
- Request validation using express-validator
- Centralized error handling
- Reusable asynchronous request handler
- Cookie parsing and CORS configuration
- Email delivery using Nodemailer and Mailgen
- Health-check endpoint

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Nodemailer | Email delivery |
| Mailgen | Email templates |
| express-validator | Request validation |
| cookie-parser | Cookie handling |

## Project Structure

```text
Project_Management_System/
│
├── public/
│   └── images/
│
├── src/
│   ├── controllers/
│   │   ├── authcontroller.js
│   │   └── healthchecker.controller.js
│   │
│   ├── db/
│   │   └── database.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── validator.middleware.js
│   │
│   ├── models/
│   │   └── User.model.js
│   │
│   ├── routes/
│   │   ├── authroute.js
│   │   └── healthchecker_route.router.js
│   │
│   ├── utils/
│   │   ├── API-ERROR.js
│   │   ├── ApiResponse.js
│   │   ├── AsynHandler.js
│   │   ├── Clients.js
│   │   └── mail.js
│   │
│   ├── validators/
│   │   └── index.js
│   │
│   ├── app.js
│   └── index.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Project_Management_System
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000

MONGODB=your_mongodb_connection_string

CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=15m

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=7d

MAIL_TRAP_SMTP_HOST=your_smtp_host
MAIL_TRAP_SMTP_PORT=your_smtp_port
MAIL_TRAP_SMTP_USERNAME=your_smtp_username
MAIL_TRAP_SMTP_PASS=your_smtp_password

FORGOT_PASSWORD_REDIRECT=your_password_reset_route
```

Replace the example values with your own credentials. Never commit your actual `.env` file.

### 4. Start the development server

```bash
npm run dev
```

The server will start at:

```text
http://localhost:3000
```

For production mode:

```bash
npm start
```

## API Endpoints

Base URL:

```text
http://localhost:3000/api/v1
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out |
| GET | `/auth/current-user` | Get current user |
| POST | `/auth/change-password` | Change password |
| POST | `/auth/refresh-token` | Refresh access token |
| GET | `/auth/verify-email/:verificationToken` | Verify email |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password/:resetToken` | Reset password |
| POST | `/auth/resend-email-verification` | Resend verification email |

Protected routes require valid authentication.

### Health Check

```http
GET /api/v1/healthcheck/
```

Checks whether the backend server is running.

## Authentication Flow

1. A user registers with their username, email and password.
2. The password is hashed using bcrypt before being stored.
3. An email verification link is sent to the user.
4. The user logs in with their credentials.
5. The backend generates access and refresh JWTs.
6. Authentication middleware verifies access tokens before allowing access to protected routes.

## Future Scope

The broader Project Camp product requirements include:

- Project creation and management
- Team member invitations and role management
- Task assignment and status tracking
- Subtask management
- Project notes
- Task file attachments
- Role-based access control

These features are part of the planned product scope and will be implemented as development progresses.

## Learning Outcomes

Through this project, I am gaining practical experience with:

- Building REST APIs
- Understanding authentication and authorization
- Working with JWT access and refresh tokens
- Implementing password hashing
- Designing reusable Express middleware
- Connecting Node.js applications to MongoDB
- Handling email verification and password recovery
- Structuring backend applications

## License

This project is licensed under the ISC License.
