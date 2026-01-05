# 📥 Postman Collection Import Guide

## Quick Import (30 seconds)

### Step 1: Open Postman
Launch the Postman application on your computer.

### Step 2: Import the Collection
1. Click the **Import** button (top-left corner)
2. Click **Upload Files**
3. Navigate to: `docs/postman/collection.json`
4. Click **Open**
5. Click **Import**

✅ Done! The collection is now in your workspace.

---

## 🎯 First Request

### Test the API in 3 Steps:

#### 1. Health Check (Verify API is running)
- Expand the collection
- Click: **Health Check** → **API Health Check**
- Click **Send**
- Should return: `"message": "API is running"`

#### 2. Register a User
- Click: **Authentication** → **Register User**
- Click **Send** (uses default test data)
- ✅ Token is automatically saved!

#### 3. Get Your Profile
- Click: **User Profile** → **Get My Profile**
- Click **Send**
- See your profile data (without password)

---

## 🔐 Authentication Flow

```
┌─────────────────────────────────────┐
│  1. Register or Login               │
│     ↓                               │
│  2. Token Auto-Saved to {{token}}   │
│     ↓                               │
│  3. All Protected Requests Work!    │
└─────────────────────────────────────┘
```

**No manual token copying needed!** The collection handles it automatically.

---

## 📂 Collection Contents

### ✅ 9 Pre-configured Requests

#### Public Endpoints (No Auth Required)
- 🟢 **Health Check** - API status
- 🟢 **Register User** - Create new account
- 🟢 **Login User** - Get JWT token

#### Protected Endpoints (Requires Auth)
- 🔒 **Get My Profile** - View profile
- 🔒 **Update My Profile** - Edit name
- 🔒 **Get My Orders** - View orders with items
- 🔒 **Get My Payments** - View payment history

### ✅ Automatic Features
- 🔄 Auto-saves JWT token
- 🔄 Auto-includes token in requests
- ✅ Automated tests on all requests
- 📝 Multiple example responses
- 📖 Full documentation on each request

---

## 🎨 Example Responses Included

Each request has multiple response examples:
- ✅ **Success responses** - What to expect when it works
- ❌ **Error responses** - Common error scenarios
- 🔒 **Auth errors** - Missing/invalid tokens
- ⚠️ **Validation errors** - Invalid input data

**To view examples:**
1. Click on any request
2. Look for **Examples** dropdown (top-right)
3. Select an example to view

---

## 🧪 Automated Tests

Every request includes tests that automatically verify:
- Response status code
- Response structure
- Required fields
- Data types
- Security (no passwords exposed)

**View test results:**
After sending a request, check the **Test Results** tab at the bottom.

Example output:
```
✓ Status code is 200
✓ Response has success, message, and data
✓ Response contains user and token
✓ Password not in response
```

---

## ⚙️ Configuration

### Variables (Already Set)
The collection uses two variables:

| Variable | Value | Auto-Managed |
|----------|-------|--------------|
| `baseUrl` | `http://localhost:3000/api` | ❌ |
| `token` | *(empty initially)* | ✅ |

### Change Base URL
If your API runs on a different port:

1. Click on the collection name
2. Go to **Variables** tab
3. Update `baseUrl` in **Current Value** column
4. Example: `http://localhost:5000/api`

---

## 🎮 Run All Tests at Once

### Collection Runner
Test all endpoints sequentially:

1. Right-click on collection name
2. Select **Run collection**
3. Click **Run Raco AI - User Management API**
4. Watch all requests execute automatically
5. View summary of all test results

---

## 🔄 Sample Request Flow

### Full User Journey:
```bash
1. Health Check          →  ✓ API is running
2. Register User         →  ✓ Account created + Token saved
3. Get My Profile        →  ✓ Profile retrieved
4. Update My Profile     →  ✓ Name updated
5. Get My Orders         →  ✓ Orders listed (may be empty)
6. Get My Payments       →  ✓ Payments listed (may be empty)
```

---

## 🎯 Testing with Seeded Data

If you ran `npm run prisma:seed`, use these accounts:

### Admin User
```json
{
  "email": "admin@raco.ai",
  "password": "admin123"
}
```

### Regular User
```json
{
  "email": "user@raco.ai",
  "password": "user123"
}
```

**To use:**
1. Open **Login User** request
2. Replace email/password in body
3. Send request
4. Token auto-saved ✓

---

## 🐛 Troubleshooting

### Problem: "Could not get any response"
**Solution:**
- Ensure API server is running: `npm run dev`
- Check server console for errors
- Verify `baseUrl` matches your server address

### Problem: "401 Unauthorized"
**Solution:**
- First run **Register** or **Login** request
- Verify token was saved (check Variables tab)
- Token expires after 30 days - login again if old

### Problem: "Connection refused"
**Solution:**
- Check if server is running on port 3000
- Try: `curl http://localhost:3000/api/health`
- If different port, update `baseUrl` variable

### Problem: Token not saving
**Solution:**
- Check request completed successfully (status 201/200)
- Open Postman Console (View → Show Postman Console)
- Look for "Token saved" message
- Manually copy token from response if needed

---

## 📚 Request Details

### 1. Register User
```http
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Auto-executes after success:**
- Saves JWT token to `{{token}}` variable
- Runs 4 automated tests

### 2. Login User
```http
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Rate Limited**: 5 attempts per 15 minutes

### 3. Get My Profile
```http
GET {{baseUrl}}/users/me
Authorization: Bearer {{token}}
```

**Returns**: User data WITHOUT password

### 4. Get My Orders
```http
GET {{baseUrl}}/users/me/orders
Authorization: Bearer {{token}}
```

**Returns**: Orders with:
- Order items
- Product details
- Payment information

### 5. Get My Payments
```http
GET {{baseUrl}}/users/me/payments
Authorization: Bearer {{token}}
```

**Returns**: Payment history with order details

---

## 💡 Pro Tips

### 1. Save Responses
Click **Save Response** to save examples for later reference.

### 2. Organize with Tags
Add tags to requests for better organization:
- Right-click request → **Add tag**
- Examples: `#auth`, `#user`, `#protected`

### 3. Create Environments
Set up different environments for dev/staging/prod:
1. Click **Environments** (left sidebar)
2. Create new environment
3. Add `baseUrl` variable for each stage

### 4. Export & Share
Share collection with team:
- Right-click collection → **Export**
- Choose **Collection v2.1**
- Share the JSON file

### 5. Monitor API
Set up Postman Monitor to run tests periodically:
- Collection → **Monitor**
- Schedule automated runs
- Get alerts if tests fail

---

## 🎉 You're Ready!

Your Postman collection is fully configured with:
- ✅ All API endpoints
- ✅ Automatic authentication
- ✅ Automated tests
- ✅ Example responses
- ✅ Full documentation

**Start testing in 30 seconds:**
1. Import collection
2. Run Health Check
3. Register/Login
4. Test all endpoints!

---

## 📞 Need Help?

- **Setup Issues**: See `SETUP.md`
- **API Documentation**: See `../api/` folder
- **Quick Start**: See `QUICK_START.md`

**Happy Testing! 🚀**








