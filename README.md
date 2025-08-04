# Authentication Application

A full-stack authentication system built with ReactJS frontend and NestJS backend using Typescript, and MongoDB database.

## 🚀 Features

### Frontend (React + TypeScript)
- JWT-based authentication
- Form validation with React Hook Form
- Toast notifications
- Protected routes
- Responsive design with Tailwind CSS
- Modern UI components

### Backend (NestJS + MongoDB)
- JWT-based authentication
- Password hashing with bcrypt
- Comprehensive input validation
- Swagger API documentation
- Winston logging
- Security middleware (Helmet, CORS)


## 🎯 Overview

### Authentication Flow
1. **Sign Up**: Create new account with email, name, and password
2. **Sign In**: Authenticate with existing credentials
3. **Protected Routes**: Dashboard accessible only to authenticated users
4. **Auto-logout**: Automatic logout on token expiration

### Form Validation
- **Email**: Valid email format validation
- **Name**: Minimum 3 characters
- **Password**: 
  - Minimum 8 characters
  - At least one letter
  - At least one number
  - At least one special character (@$!%*?&)

### Security Features
- Password hashing with bcrypt (12 salt rounds)
- JWT token authentication
- CORS protection
- Helmet security headers
- Input validation and sanitization
- Rate limiting protection

### UI/UX Features
- **Responsive Design**
- **Loading States**
- **Error Handling**
- **Toast Notifications**
- **Password Visibility Toggle**
- **Modern Styling**

## 📊 Monitoring & Logging (bonus)

### Backend Logging
- Winston logger with file and console transports
- Structured logging with timestamps
- Error tracking and stack traces

### Frontend Error Handling
- Global error boundaries
- API error interceptors
- User-friendly error messages
- Toast notifications for feedback

## 📖 API Documentation (bonus)

Once the backend is running, visit:
- **Swagger UI**: http://localhost:3001/api/docs
- **API Base URL**: http://localhost:3001/api/v1

## 📁 Project Structure

```
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── users/          # Users module
│   │   ├── common/         # Shared utilities
│   │   ├── app.module.ts   # Main application module
│   │   └── main.ts         # Application entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx         # Main application component
│   │   └── index.tsx       # Application entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
└── README.md               # This file
```

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
```

### 2. Backend Setup
Find the necessary steps in the Backend ReadMe file.
The backend will run on [http://localhost:3001](http://localhost:3001)

### 3. Frontend Setup
Find the necessary steps in the Frontend ReadMe file.
The frontend will run on [http://localhost:3000](http://localhost:3000)
