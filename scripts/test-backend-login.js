#!/usr/bin/env node

/**
 * Test script to verify backend login API is working
 *
 * Usage:
 *   node scripts/test-backend-login.js your-email@example.com your-password
 */

const apiUrl = process.env.NEXT_PUBLIC_APP_URL || "https://kalaam.docstribe.com/api/v1";

const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.error("❌ Usage: node scripts/test-backend-login.js <email> <password>");
  process.exit(1);
}

console.log("\n🔍 Testing Backend Login API\n");
console.log("📍 API URL:", apiUrl);
console.log("📧 Email:", email);
console.log("🔐 Password:", "***hidden***");
console.log("\n---\n");

const testLogin = async () => {
  try {
    const backendUrl = `${apiUrl}/auth/login`;
    console.log("📡 Calling:", backendUrl);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    console.log("\n📊 Response Status:", response.status, response.statusText);
    console.log("📄 Response Headers:");
    response.headers.forEach((value, key) => {
      console.log(`   ${key}: ${value}`);
    });

    const data = await response.json();

    console.log("\n📦 Response Body:");
    console.log(JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log("\n✅ SUCCESS! Login API is working");
      console.log("\n📋 Permissions received:");
      if (data.data?.permissions) {
        data.data.permissions.forEach(perm => console.log(`   - ${perm}`));
      }

      console.log("\n🔑 Tokens:");
      console.log("   Access Token:", data.data?.token?.access_token ? "✓ Present" : "✗ Missing");
      console.log("   Refresh Token:", data.data?.token?.refresh_token ? "✓ Present" : "✗ Missing");

      return true;
    } else {
      console.log("\n❌ FAILED! Backend returned error");
      console.log("\n🔍 Possible causes:");
      if (response.status === 401) {
        console.log("   - Invalid email or password");
        console.log("   - User account is disabled");
        console.log("   - Backend authentication service issue");
      } else if (response.status === 403) {
        console.log("   - Account is locked or not verified");
        console.log("   - IP address is blocked");
      } else if (response.status === 404) {
        console.log("   - Login endpoint not found");
        console.log("   - Check API URL is correct");
      } else if (response.status >= 500) {
        console.log("   - Backend server error");
        console.log("   - Database connection issue");
        console.log("   - Internal server problem");
      }

      return false;
    }
  } catch (error) {
    console.log("\n💥 ERROR! Failed to connect to backend");
    console.error("\n❌ Error details:", error.message);
    console.log("\n🔍 Possible causes:");
    console.log("   - Network connection issue");
    console.log("   - Backend server is down");
    console.log("   - CORS blocking the request");
    console.log("   - Invalid API URL");
    console.log("   - DNS resolution failure");

    return false;
  }
};

testLogin().then(success => {
  console.log("\n---\n");
  if (success) {
    console.log("✅ Backend login API is working correctly!");
    console.log("   Your frontend should be able to authenticate users.\n");
    process.exit(0);
  } else {
    console.log("❌ Backend login API is not working");
    console.log("   Check the errors above and verify your backend configuration.\n");
    process.exit(1);
  }
});
