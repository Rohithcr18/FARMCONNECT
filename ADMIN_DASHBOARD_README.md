# FarmConnect Admin Dashboard

## Overview
The FarmConnect Admin Dashboard is a comprehensive administrative interface for managing the FarmConnect platform. It provides full control over users, land listings, equipment, AI usage monitoring, and system logs.

## Features

### 🏠 Dashboard Overview
- Real-time statistics and metrics
- Interactive charts for data visualization
- Recent activity monitoring
- Quick action buttons

### 👥 User Management
- View all registered users (owners, renters, admins)
- Ban/unban user accounts
- Filter by user type and status
- Search and sort functionality

### 🏞️ Land Management
- Review and approve/reject land listings
- Filter by approval status and land type
- Detailed land information with image gallery
- Bulk approval actions

### 🚜 Equipment Management
- Manage equipment rental listings
- Approve/reject equipment submissions
- Filter by category and condition
- Equipment specifications viewer

### 🤖 Crop AI Monitoring
- Monitor AI service usage and performance
- Track crop recommendation and yield prediction requests
- View success rates and response times
- Detailed request/response logs

### 📋 Admin Activity Logs
- Complete audit trail of admin actions
- Filter by action type and admin
- Detailed change tracking
- Security monitoring

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** authentication with admin role verification
- **Middleware** for request logging and authorization

### Frontend
- **React 19.1.0** with functional components and hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Recharts** for data visualization
- **Heroicons** for UI icons

## API Endpoints

All admin endpoints are protected by JWT authentication and admin role verification:

### Dashboard
- `GET /api/admin/dashboard/stats` - Get overview statistics

### User Management
- `GET /api/admin/users` - List all users with filtering
- `POST /api/admin/users/:id/ban` - Ban a user
- `POST /api/admin/users/:id/unban` - Unban a user

### Land Management
- `GET /api/admin/lands` - List all lands with filtering
- `POST /api/admin/lands/:id/approve` - Approve a land listing
- `POST /api/admin/lands/:id/reject` - Reject a land listing

### Equipment Management
- `GET /api/admin/equipment` - List all equipment with filtering
- `POST /api/admin/equipment/:id/approve` - Approve equipment listing
- `POST /api/admin/equipment/:id/reject` - Reject equipment listing

### Monitoring
- `GET /api/admin/crop-logs` - Get AI usage logs
- `GET /api/admin/logs` - Get admin activity logs

## Database Schema Updates

### User Schema
```javascript
userType: {
  type: String,
  enum: ['owner', 'renter', 'admin'],
  required: true
}
```

### Land Schema
```javascript
approvalStatus: {
  type: String,
  enum: ['pending', 'approved', 'rejected'],
  default: 'pending'
},
approvedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
},
approvedAt: Date,
rejectionReason: String
```

### Equipment Schema
```javascript
approvalStatus: {
  type: String,
  enum: ['pending', 'approved', 'rejected'],
  default: 'pending'
},
approvedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
},
approvedAt: Date,
rejectionReason: String
```

### New Collections

#### CropLog
Tracks all AI service usage:
```javascript
{
  type: String, // 'crop_recommendation' | 'yield_prediction'
  user: ObjectId,
  status: String, // 'success' | 'error'
  inputData: Object,
  outputData: Object,
  errorMessage: String,
  responseTime: Number,
  ipAddress: String,
  userAgent: String,
  createdAt: Date
}
```

#### AdminLog
Tracks all admin actions:
```javascript
{
  admin: ObjectId,
  action: String,
  description: String,
  targetResource: {
    type: String,
    id: String,
    name: String
  },
  changes: Object,
  ipAddress: String,
  userAgent: String,
  createdAt: Date
}
```

## Security Features

### Authentication & Authorization
- JWT token verification for all admin routes
- Admin role validation middleware
- Automatic token refresh handling
- Protected route components

### Audit Logging
- All admin actions are automatically logged
- IP address and user agent tracking
- Change tracking for data modifications
- Security event monitoring

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration

## Component Architecture

### Reusable Components
- **AdminSidebar**: Navigation with responsive design
- **DataTable**: Sortable, searchable, paginated table
- **StatsCard**: Metric display cards with animations
- **AdminLayout**: Layout wrapper for admin pages
- **ProtectedAdminRoute**: Route protection component

### Page Components
- **AdminDashboard**: Main dashboard with stats and charts
- **UserManagement**: User administration interface
- **LandManagement**: Land approval and management
- **EquipmentManagement**: Equipment approval system
- **CropAILogs**: AI usage monitoring
- **AdminLogs**: Activity audit interface

## Routing Structure

```
/admin                    → Dashboard Overview
/admin/users             → User Management
/admin/lands             → Land Management
/admin/equipment         → Equipment Management
/admin/crop-logs         → AI Usage Logs
/admin/logs              → Admin Activity Logs
```

## Setup Instructions

### Prerequisites
1. Node.js (v16 or higher)
2. MongoDB database
3. Environment variables configured

### Backend Setup
1. Install dependencies: `npm install`
2. Set environment variables:
   ```
   JWT_SECRET=your_jwt_secret
   MONGODB_URI=your_mongodb_connection_string
   ```
3. Start server: `npm start`

### Frontend Setup
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Start development server: `npm start`

### Creating Admin User
1. Register a regular user account
2. Update user document in MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { userType: "admin" } }
   )
   ```

## Usage Guide

### Accessing Admin Dashboard
1. Login with admin credentials
2. Navigate to `/admin`
3. Use sidebar navigation to access different sections

### Managing Users
1. Go to User Management
2. Use filters to find specific users
3. Click actions to ban/unban users
4. Search by name or email

### Approving Content
1. Navigate to Land/Equipment Management
2. Filter by "Pending" status
3. Click "View" to see details
4. Use "Approve" or "Reject" buttons
5. Provide rejection reason when needed

### Monitoring AI Usage
1. Access Crop AI Logs section
2. View success rates and performance metrics
3. Filter by service type or status
4. Click "View Details" for request information

### Reviewing Admin Activity
1. Go to Admin Logs section
2. Filter by action type or admin
3. View detailed change logs
4. Monitor security events

## Performance Considerations

### Database Optimization
- Indexed fields for faster queries
- Pagination for large datasets
- Efficient aggregation pipelines
- Connection pooling

### Frontend Optimization
- Component lazy loading
- Memoized expensive calculations
- Optimized re-renders
- Image optimization

### Caching Strategy
- API response caching
- Static asset caching
- Database query optimization
- CDN integration ready

## Security Best Practices

### Access Control
- Role-based permissions
- JWT token expiration
- Session management
- Route protection

### Data Validation
- Input sanitization
- Schema validation
- File upload restrictions
- Rate limiting ready

### Monitoring
- Failed login attempts tracking
- Suspicious activity detection
- Error logging
- Performance monitoring

## Troubleshooting

### Common Issues
1. **Admin access denied**: Verify user has admin role in database
2. **API errors**: Check JWT token validity and server logs
3. **Charts not loading**: Ensure recharts dependency is installed
4. **Images not displaying**: Verify backend image serving configuration

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in backend.

## Contributing

### Code Standards
- ESLint configuration for consistent code style
- Prettier for code formatting
- Component documentation
- Test coverage requirements

### Development Workflow
1. Create feature branch
2. Implement changes with tests
3. Update documentation
4. Submit pull request
5. Code review process

## License
This project is part of the FarmConnect platform and follows the same licensing terms.

## Support
For technical support or questions about the admin dashboard, please contact the development team or create an issue in the project repository.
