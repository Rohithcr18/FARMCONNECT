---
description: Repository Information Overview
alwaysApply: true
---

# Land Rental Application Information

## Summary
A full-stack web application for land rental management built with React.js frontend and Node.js backend. The platform allows land owners to list properties and renters to find and favorite lands. It includes features like user authentication, land listings, search & filter, favorites, and a dashboard.

## Structure
- **Backend/**: Node.js & Express server with MongoDB integration
- **frontend/**: React 19 application built with Vite
- **crop-ai/**: Python-based AI models for crop recommendation and yield prediction
- **slideshow/**: Image assets for the application
- **start-servers.bat**: Windows batch script to start both frontend and backend

## Language & Runtime
**Frontend Language**: JavaScript/JSX (React 19.1.0)
**Backend Language**: JavaScript (Node.js)
**AI Component**: Python
**Node.js Version**: v18+ required
**Build System**: Vite 7.0.4 for frontend, npm scripts for backend
**Package Manager**: npm

## Dependencies

### Backend Dependencies
**Main Dependencies**:
- express 5.1.0: Web server framework
- mongoose 8.16.0: MongoDB ODM
- jsonwebtoken 9.0.2: Authentication
- bcryptjs 2.4.3: Password hashing
- cors 2.8.5: Cross-origin resource sharing
- multer 2.0.2: File uploads
- dotenv 16.5.0: Environment variables

### Frontend Dependencies
**Main Dependencies**:
- react 19.1.0: UI library
- react-dom 19.1.0: DOM rendering
- react-router-dom 7.7.1: Routing
- axios 1.11.0: HTTP client
- tailwindcss 3.4.17: CSS framework
- @headlessui/react 2.2.7: UI components
- recharts 2.15.4: Charts and data visualization
- react-hook-form 7.62.0: Form handling

## Build & Installation

### Backend Setup
```bash
cd Backend
npm install
```

### Frontend Setup
```bash
cd frontend
npm install
```

### Start Application
```bash
# Using batch script (Windows)
start-servers.bat

# Manual start
# Terminal 1
cd Backend
npm start

# Terminal 2
cd frontend
npm run dev
```

## Database
**Database**: MongoDB
**Connection String**: mongodb://127.0.0.1:27017/landrentaldb
**Models**: User, Land, Favorite, Equipment, CropRecommendation, and others
**Authentication**: JWT-based with bcrypt password hashing

## API Endpoints

### Authentication
- POST /api/auth/register: User registration
- POST /api/auth/login: User login
- GET /api/auth/profile: Get user profile

### Lands
- GET /api/lands: Get all lands with filtering
- GET /api/lands/:id: Get single land
- POST /api/lands: Create land (owners only)
- PUT /api/lands/:id: Update land
- DELETE /api/lands/:id: Delete land

### Crop AI Integration
- POST /api/crops/recommend: Get crop recommendations
- POST /api/crops/predict-yield: Predict crop yield
- GET /api/crops/options: Get available options

## Testing
**Backend Testing**:
```bash
cd Backend
node test-land-api.js
node test-crop-api.js
node test-db-connection.js
```

**Connectivity Diagnosis**:
```bash
cd Backend
node diagnose-failure.js
```

## Troubleshooting
- Database connection issues: Check MongoDB is running on port 27017
- Backend server issues: Check port 5000 availability
- Frontend connectivity: Verify API base URL in frontend/src/services/api.js
- Authentication errors: Check JWT token handling in requests
- CORS issues: Backend is configured for CORS but may need adjustments