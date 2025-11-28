# Land Rental Application

A full-stack web application for land rental management built with React.js frontend and Node.js backend.

## 🚀 Features

- **User Authentication** - Register/Login for land owners and renters
- **Land Listings** - Create, view, update, and delete land listings
- **Search & Filter** - Find lands by location, price, size, and type
- **Favorites** - Save favorite land listings
- **Dashboard** - Manage your lands and profile
- **Responsive Design** - Works on desktop and mobile devices

## 🛠️ Technology Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- CORS enabled

### Frontend
- React 19.1.0
- React Router DOM for navigation
- Axios for API calls
- Tailwind CSS for styling
- Custom CSS for enhanced UI

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community) or use MongoDB Atlas
- **Git** (optional) - For cloning the repository

## 🔧 Installation & Setup

### 1. Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd land

# Or download and extract the ZIP file
```

### 2. Setup Backend

Navigate to the backend directory and install dependencies:
```bash
cd Backend
npm install
```

Create a `.env` file with the following variables (already configured):
```
PORT=5000
MONGOLINK=mongodb://localhost:27017/landrentaldb
JWT_SECRET=your-super-secret-jwt-key-for-land-rental-app-2024
NODE_ENV=development
```

### 3. Setup Frontend

Navigate to the frontend directory and install dependencies:
```bash
cd ../frontend
npm install
```

### 4. Start MongoDB

**Option 1: Local MongoDB**
- Start MongoDB service on your system
- Default connection: `mongodb://localhost:27017`

**Option 2: MongoDB Compass**
- Open MongoDB Compass
- Connect to `mongodb://localhost:27017`

### 5. Start the Application

**Option 1: Using the Batch Script (Windows)**
```bash
# From the root directory (land/)
start-servers.bat
```

**Option 2: Manual Start**

Terminal 1 - Backend:
```bash
cd Backend
npm start
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Documentation**: Available at backend endpoints

## 🧪 Testing the API

Run the test script to verify backend connectivity:
```bash
cd Backend
node test-land-api.js
```

This will:
- Test server connectivity
- Create a test user account
- Add a sample land listing
- Verify all API endpoints

## 📱 Usage Guide

### For Land Owners:
1. **Register** as an "Owner"
2. **Login** to your account
3. **Add New Land** from the dashboard
4. **Manage Your Listings** - edit, delete, or update status
5. **View Analytics** of your properties

### For Renters:
1. **Register** as a "Renter"
2. **Browse Lands** by category or search
3. **Filter Results** by location, price, size
4. **Save Favorites** for quick access
5. **Contact Land Owners** directly

## 🎨 Key Pages

- `/` - Home page with featured lands
- `/lands` - Browse all available lands
- `/lands/agricultural` - Agricultural lands only
- `/lands/development` - Development lands only
- `/add-land` - Add new land (owners only)
- `/dashboard` - User dashboard
- `/favorites` - Saved favorite lands
- `/login` - User authentication
- `/register` - New user registration

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Lands
- `GET /api/lands` - Get all lands (with filtering)
- `GET /api/lands/:id` - Get single land
- `POST /api/lands` - Create land (owners only)
- `PUT /api/lands/:id` - Update land (owners only)
- `DELETE /api/lands/:id` - Delete land (owners only)
- `GET /api/lands/user/my-lands` - Get user's lands

### Favorites
- `POST /api/lands/:landId/favorite` - Toggle favorite
- `GET /api/lands/user/favorites` - Get user favorites

## 🛠️ Troubleshooting

### Common Issues

#### Backend Server Won't Start
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Kill process if needed
taskkill /PID <process-id> /F

# Or use different port in .env
PORT=5001
```

#### MongoDB Connection Failed
```bash
# Ensure MongoDB is running
# Windows: Check Services for MongoDB
# Start MongoDB service

# Or update connection string in .env
MONGOLINK=mongodb://127.0.0.1:27017/landrentaldb
```

#### Frontend Won't Start
```bash
# Clear node_modules and reinstall
cd frontend
rm -rf node_modules
npm install
npm run dev
```

#### CORS Errors
- Backend already configured for CORS
- If issues persist, check API base URL in `frontend/src/services/api.js`

#### "Add Land" Not Working
1. **Login Required**: Must be logged in as an "Owner"
2. **Check Network**: Verify backend is running on port 5000
3. **Browser Console**: Check for JavaScript errors
4. **API Response**: Verify server logs for errors

### Debug Steps

1. **Check Backend Status**:
   ```bash
   cd Backend
   npm start
   # Should show: Server running on port 5000
   # Should show: MongoDB Connected: mongodb://localhost:27017/landrentaldb
   ```

2. **Test API Manually**:
   ```bash
   # Test server health
   curl http://localhost:5000/api/lands
   
   # Or open in browser
   http://localhost:5000/api/lands
   ```

3. **Check Browser Network Tab**:
   - Open DevTools (F12)
   - Go to Network tab
   - Try adding land
   - Check for failed requests (red entries)

4. **Check Browser Console**:
   - Look for JavaScript errors
   - Common issues: CORS, 401 Unauthorized, 500 Server Error

### Performance Tips

- **Database**: Create indexes for faster queries
- **Images**: Implement image optimization and CDN
- **Caching**: Add Redis for session management
- **Security**: Implement rate limiting in production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

If you encounter issues:

1. **Check this README** for common solutions
2. **Run the test script** to verify setup
3. **Check browser console** for errors
4. **Verify MongoDB connection**
5. **Ensure both servers are running**

## 🔮 Future Enhancements

- [ ] Image upload and storage
- [ ] Real-time notifications
- [ ] Payment integration
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Email notifications
- [ ] Advanced search with maps
- [ ] Rental agreements

---

## 🏗️ Project Structure

```
land/
├── Backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   └── landController.js     # Land management logic
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Land.js              # Land schema
│   │   └── Favorite.js          # Favorites schema
│   ├── router/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   └── landRoutes.js        # Land endpoints
│   ├── .env                     # Environment variables
│   ├── server.js                # Express server setup
│   ├── package.json             # Backend dependencies
│   └── test-land-api.js         # API testing script
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Components/           # Reusable components
│   │   ├── Context/              # React Context providers
│   │   ├── Pages/                # Page components
│   │   ├── services/             # API services
│   │   └── App.jsx               # Main App component
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Vite configuration
├── start-servers.bat             # Windows startup script
└── README.md                     # This file
```

Happy coding! 🎉
#   f a r m c o n n e c t  
 #   F A R M C O N N E C T  
 