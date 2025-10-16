# Troubleshooting 401 Login Error

## Common Causes of 401 Error

### 1. Backend API is Rejecting Credentials
**Most Common Cause**
- Invalid email/password
- Backend authentication service is down
- Backend changed authentication endpoint

**How to Check:**
```bash
# Test the backend API directly
curl -X POST https://kalaam.docstribe.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com","password":"your-password"}'
```

### 2. CORS Issues
**Symptoms:**
- 401 error in browser console
- CORS error messages
- Preflight request failures

**Solution:**
Backend needs to allow requests from your frontend domain.

### 3. API URL Misconfiguration
**Check:**
- `.env.local` has correct `NEXT_PUBLIC_APP_URL`
- URL should be: `https://kalaam.docstribe.com/api/v1`
- Endpoint becomes: `${apiUrl}/auth/login`

### 4. Request Body Format
**Backend might expect different format:**
- Some APIs use `username` instead of `email`
- Some APIs require additional fields (e.g., `client_id`)

## 🔍 Debug Steps

### Step 1: Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login
4. Click on the `/api/login` request
5. Check:
   - **Request URL** - Should be `/api/login`
   - **Request Payload** - Should have `email` and `password`
   - **Response** - What error message?

### Step 2: Check Server Logs
Run your Next.js app and watch the console:
```bash
npm run dev
```

Look for the error message logged at line 113 of the login route.

### Step 3: Test Backend Directly
```bash
# Replace with your actual credentials
curl -X POST https://kalaam.docstribe.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "yourpassword"
  }' \
  -v
```

If this returns 401, the backend is rejecting the credentials.

## 🛠️ Quick Fixes

### Fix 1: Add Better Error Logging

I'll create an enhanced version of the login API with better logging.

### Fix 2: Check if Backend Expects Different Fields

Some backends expect:
```json
{
  "username": "email@example.com",  // Instead of "email"
  "password": "password"
}
```

Or:
```json
{
  "email": "email@example.com",
  "password": "password",
  "client": "care"  // Additional field
}
```

## 📊 Response Details

When you get the 401 error, check what the backend is returning:

**Expected successful response:**
```json
{
  "success": true,
  "data": {
    "user": {...},
    "token": {
      "access_token": "...",
      "refresh_token": "...",
      "expires_in": 3600
    },
    "permissions": [...],
    "config_data": {...}
  }
}
```

**Typical 401 error response:**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

## 🔧 Testing

### Test 1: Check Environment Variable
```bash
# In your project directory
echo $NEXT_PUBLIC_APP_URL
# Should output: https://kalaam.docstribe.com/api/v1
```

### Test 2: Check API Endpoint
Your login API calls: `https://kalaam.docstribe.com/api/v1/auth/login`

Make sure this endpoint exists and is working.

### Test 3: Check Request Format
The frontend sends:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Make sure your backend expects this exact format.

## 💡 Next Steps

1. **Check the browser console** - What's the exact error message?
2. **Check the Network tab** - What's the response body?
3. **Check backend logs** - Is the request reaching the backend?
4. **Try direct API call** - Does curl work?

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Wrong credentials | Try with correct username/password |
| Backend expects `username` | Modify login API to send `username` instead of `email` |
| Backend requires `client` field | Add client to request body |
| CORS error | Backend needs to allow your domain |
| Backend is down | Check if `https://kalaam.docstribe.com` is accessible |
| Wrong API URL | Update `.env.local` with correct URL |

## 🚨 Quick Diagnostic

Run this in your browser console (on the login page):
```javascript
fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'your-email@example.com',
    password: 'your-password'
  })
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

This will show you the exact error response.
