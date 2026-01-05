# Postman Collection - Raco AI User Management API

## 📦 Import the Collection

### Method 1: Import from File
1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `collection.json` from this directory
5. Click **Import**

### Method 2: Import from URL
If the collection is hosted, you can import via URL:
1. Click **Import** in Postman
2. Select **Link** tab
3. Paste the collection URL
4. Click **Continue** and **Import**

## 🔧 Setup

### 1. Environment Variables
The collection uses two variables that are automatically managed:

- `baseUrl` - API base URL (default: `http://localhost:3000/api`)
- `token` - JWT authentication token (automatically saved after login/register)

### 2. Configure Base URL (Optional)
If your server runs on a different port or domain:

1. Click on the collection name **"Raco AI - User Management API"**
2. Go to **Variables** tab
3. Update `baseUrl` current value:
   - Local: `http://localhost:3000/api`
   - Production: `https://your-domain.com/api`

## 🚀 Quick Start

### Step 1: Check API Health
Run the **Health Check** → **API Health Check** request to verify the API is running.

### Step 2: Register a New User
1. Open **Authentication** → **Register User**
2. Modify the request body with your details:
```json
{
  "name": "Your Name",
  "email": "your.email@example.com",
  "password": "yourpassword123"
}
```
3. Click **Send**
4. The JWT token will be automatically saved to `{{token}}` variable

### Step 3: Test Protected Endpoints
Now you can call any protected endpoint:
- **Get My Profile**
- **Get My Orders**
- **Get My Payments**

The token is automatically included in the Authorization header.

## 📁 Collection Structure

```
Raco AI - User Management API/
├── Authentication/
│   ├── Register User
│   └── Login User
├── User Profile/
│   ├── Get My Profile
│   └── Update My Profile
├── User Orders/
│   └── Get My Orders
├── User Payments/
│   └── Get My Payments
└── Health Check/
    └── API Health Check
```

## 🔐 Authentication

### Automatic Token Management
The collection is configured to automatically:
1. Save the token when you register or login
2. Include the token in all protected requests via `Authorization: Bearer {{token}}`

### Manual Token Setup
If you need to set the token manually:
1. Copy your JWT token
2. Click on the collection **"Raco AI - User Management API"**
3. Go to **Variables** tab
4. Paste token in the `token` variable's **Current Value**

## 📝 Request Examples

### 1. Register User
```http
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Get Profile (Protected)
```http
GET http://localhost:3000/api/users/me
Authorization: Bearer {{token}}
```

## 🧪 Tests

Each request includes automated tests that verify:
- ✅ Response status codes
- ✅ Response structure
- ✅ Required fields presence
- ✅ Data types
- ✅ Security (no password in responses)

### View Test Results
After sending a request:
1. Check the **Test Results** tab at the bottom
2. All tests should show green checkmarks ✓

### Sample Test Output
```
✓ Status code is 200
✓ Response has success, message, and data
✓ Response contains user and token
✓ Password not in response
```

## 📊 Response Examples

All requests include example responses showing:
- ✅ Success scenarios
- ❌ Error scenarios
- 🔒 Authorization errors
- ⚠️ Validation errors

To view examples:
1. Click on a request
2. Select the **Examples** dropdown (top right)
3. Browse different response scenarios

## 🎯 Test Accounts

If you've run `npm run prisma:seed`, you have these test accounts:

### Admin Account
```
Email: admin@raco.ai
Password: admin123
```

### Regular User Account
```
Email: user@raco.ai
Password: user123
```

## 🔧 Troubleshooting

### Token Not Saving
1. Ensure the register/login request completed successfully (status 201/200)
2. Check the **Console** tab in Postman for "Token saved" message
3. Manually verify in Collection → Variables → token has a value

### 401 Unauthorized Errors
1. Verify you've logged in first
2. Check the `{{token}}` variable has a value
3. Ensure the Authorization header is set to `Bearer {{token}}`
4. Token might be expired (30-day expiry) - login again

### Connection Refused
1. Verify the API server is running (`npm run dev`)
2. Check the `baseUrl` variable matches your server address
3. Ensure correct port number

### Validation Errors
Review the error message for specific validation requirements:
- Name: 2-100 characters
- Email: Valid email format
- Password: Minimum 6 characters

## 📚 Additional Resources

- **API Documentation**: See `../api/` folder
- **Setup Guide**: See `../../SETUP.md`
- **Quick Start**: See `../../QUICK_START.md`

## 💡 Tips

1. **Use the Collection Runner** to test all endpoints sequentially:
   - Click on collection → **Run collection**
   - All requests will execute in order

2. **Save Responses** for reference:
   - Click **Save Response** after running a request
   - Access saved responses via the Examples dropdown

3. **Export Collection** to share with team:
   - Right-click collection → **Export**
   - Choose Collection v2.1 format

4. **Create Environments** for different stages:
   - Development: `http://localhost:3000/api`
   - Staging: `https://staging.yourapi.com/api`
   - Production: `https://api.yourapi.com/api`

## 🎉 Happy Testing!

You now have a complete Postman collection for testing the User Management API. All endpoints are documented with examples and automated tests.








