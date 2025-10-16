# Debugging 401 Login Error - Step by Step

## 🎯 Quick Diagnosis

### Step 1: Check What Error You're Getting

Open your browser console (F12) and try to login. You should see one of these:

#### A. Frontend shows error message
```
Login failed: Invalid credentials
```
→ **Backend is rejecting the credentials**

#### B. Network tab shows 401
```
POST /api/login → 401 Unauthorized
```
→ **Backend authentication failed**

#### C. CORS error
```
CORS policy: No 'Access-Control-Allow-Origin' header
```
→ **Backend CORS issue**

## 🔧 Debugging Steps

### Step 1: Test Backend Directly

Run this command to test if your backend is working:

```bash
# Windows (PowerShell)
Invoke-RestMethod -Uri "https://kalaam.docstribe.com/api/v1/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"your-email@example.com","password":"your-password"}' | ConvertTo-Json

# Or use the test script (Node.js)
node scripts/test-backend-login.js your-email@example.com your-password
```

**Expected Result:**
- ✅ Status 200 with token and permissions
- ❌ Status 401 → Backend is rejecting credentials

### Step 2: Check Server Logs

I've added enhanced logging to the login API. Run your dev server and watch for these logs:

```bash
npm run dev
```

When you try to login, you should see:
```
[Login API] Received login request for: user@example.com
[Login API] Calling backend: https://kalaam.docstribe.com/api/v1/auth/login
[Login API] Backend response status: 401
[Login API] Backend returned error: {
  status: 401,
  message: "Invalid credentials",
  data: {...}
}
```

### Step 3: Check Environment Variables

```bash
# Check if API URL is set correctly
cat .env.local
```

Should show:
```
NEXT_PUBLIC_APP_URL=https://kalaam.docstribe.com/api/v1
NEXT_PUBLIC_CLIENT=care
```

### Step 4: Test in Browser Console

On the login page, open browser console and run:

```javascript
// Test the login API
fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'your-email@example.com',
    password: 'your-password'
  })
})
.then(async r => {
  console.log('Status:', r.status);
  const data = await r.json();
  console.log('Response:', data);
  return data;
})
.catch(console.error)
```

## 🔍 Common Causes & Solutions

### Cause 1: Invalid Credentials ⭐ Most Common
**Symptom:**
- Backend returns 401
- Error message: "Invalid credentials" or "Unauthorized"

**Solution:**
- Verify email and password are correct
- Check if user exists in the database
- Try with a known working account

### Cause 2: Backend Expects Different Request Format
**Symptom:**
- Backend returns 400 or 401
- Error: "Missing required fields"

**Check if backend expects:**
```json
// Option 1: username instead of email
{
  "username": "user@example.com",  // ← Not "email"
  "password": "password"
}

// Option 2: Additional client field
{
  "email": "user@example.com",
  "password": "password",
  "client": "care"  // ← Additional field
}

// Option 3: Different field names
{
  "identifier": "user@example.com",  // ← Custom field name
  "pass": "password"
}
```

**Fix:** Update the login API request body in [app/api/login/route.ts](../app/api/login/route.ts#L44-L47)

### Cause 3: Backend URL is Wrong
**Symptom:**
- 404 Not Found
- Or connection timeout

**Check:**
1. API URL in `.env.local`: `https://kalaam.docstribe.com/api/v1`
2. Full endpoint: `https://kalaam.docstribe.com/api/v1/auth/login`
3. Try accessing the URL directly in browser

**Fix:** Update `NEXT_PUBLIC_APP_URL` in `.env.local`

### Cause 4: CORS Issues
**Symptom:**
- Browser console shows CORS error
- Backend returns 401 but browser blocks the response

**Solution:**
Backend needs to allow your frontend domain:
```javascript
// Backend needs these CORS headers
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Content-Type
```

**Temporary workaround:** Use the Next.js API route (which you're already doing)

### Cause 5: Token/Session Expired
**Symptom:**
- Can't login even with correct credentials
- Backend says "session expired" or "token invalid"

**Solution:**
- Clear browser cookies and localStorage
- Try in incognito/private mode
- Clear backend sessions

### Cause 6: Backend Service is Down
**Symptom:**
- Connection timeout
- 502/503 errors
- Can't reach backend

**Check:**
```bash
# Test if backend is accessible
curl -I https://kalaam.docstribe.com/api/v1/health
```

## 🛠️ Fixes to Try

### Fix 1: Update Request Body (if backend expects different format)

Edit [app/api/login/route.ts](../app/api/login/route.ts):

```typescript
// Current format
body: JSON.stringify({
  email,
  password,
}),

// Try this if backend expects username
body: JSON.stringify({
  username: email,  // ← Changed
  password,
}),

// Or try this if backend needs client
body: JSON.stringify({
  email,
  password,
  client: process.env.NEXT_PUBLIC_CLIENT,  // ← Added
}),
```

### Fix 2: Add More Error Details

The login API now logs detailed errors. Check your terminal for:
- What URL is being called
- What status code is returned
- What error message backend sends

### Fix 3: Test with Known Working Credentials

Ask your backend team for test credentials that definitely work, then try logging in with those.

## 📊 What to Check in Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Try to login
4. Find the request to `/api/login`
5. Click on it and check:

**Request:**
- URL: Should be `/api/login`
- Method: POST
- Request Headers: `Content-Type: application/json`
- Request Payload: Should have `email` and `password`

**Response:**
- Status Code: 401 (this is the problem)
- Response Headers: Check for any CORS headers
- Response Body: What's the exact error message?

## 🎯 Next Steps

1. **Run the test script** to verify backend is accessible:
   ```bash
   node scripts/test-backend-login.js your-email@example.com your-password
   ```

2. **Check server logs** with enhanced logging (already added)

3. **Try in browser console** to see exact error

4. **Contact backend team** with:
   - The exact error message
   - Status code (401)
   - Request body you're sending
   - Expected request format

## ✅ Working Example

This is what a **successful** login looks like:

**Request:**
```json
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "correctpassword"
}
```

**Response:**
```json
Status: 200 OK

{
  "success": true,
  "data": {
    "user": {...},
    "permissions": ["analytics_view", "patients_view", ...],
    "client": "care",
    ...
  }
}
```

## 📞 Need Help?

Include this information when asking for help:

1. **Server logs** - Console output showing the error
2. **Network tab** - Screenshot of the request/response
3. **Error message** - Exact text of the error
4. **Test script result** - Output from `test-backend-login.js`
5. **Backend status** - Can you access `https://kalaam.docstribe.com`?

---

**Most likely cause:** Invalid credentials or backend expects a different request format.

**Quickest fix:** Verify credentials are correct and test with the script above.
