import type {
  User,
  UserSession,
  LoginResponse,
  AuthToken
} from "@/lib/types/auth.types";

/**
 * Mock user data for testing
 */
export const mockUser: User = {
  id: "test-user-123",
  email: "test@example.com",
  first_name: "Test",
  last_name: "User",
  phone: "+1234567890",
  role: "admin",
  is_active: true,
  profile_image: "https://example.com/avatar.jpg",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  permissions: [
    "analytics_view",
    "patients_view",
    "settings_view",
    "tasks_view",
    "upload_page",
    "users_view",
  ],
};

/**
 * Mock invalid user (for failed login tests)
 */
export const mockInvalidUser = {
  email: "invalid@example.com",
  password: "wrongpassword",
};

/**
 * Mock authentication token
 */
export const mockAuthToken: AuthToken = {
  access_token: "mock-access-token-abc123",
  refresh_token: "mock-refresh-token-xyz789",
  token_type: "Bearer",
  expires_in: 3600, // 1 hour
};

/**
 * Mock expired token
 */
export const mockExpiredToken: AuthToken = {
  access_token: "mock-expired-access-token",
  refresh_token: "mock-refresh-token-xyz789",
  token_type: "Bearer",
  expires_in: 0, // Expired
};

/**
 * Mock permissions list
 */
export const mockPermissions = [
  "analytics_view",
  "patient_create",
  "patient_view",
  "patient_edit",
  "workflow_manage",
];

/**
 * Mock centers list
 */
export const mockCenters = [
  "center-1",
  "center-2",
  "center-3",
];

/**
 * Mock feature flags
 */
export const mockFeatureFlags = [
  "2FA_ENABLED",
  "DARK_MODE",
  "ADVANCED_ANALYTICS",
];

/**
 * Mock user session
 */
export const mockUserSession: UserSession = {
  user: mockUser,
  permissions: mockPermissions,
  client: "test-client-corp",
  centers: mockCenters,
  feature_flags: mockFeatureFlags,
};

/**
 * Mock successful login response
 */
export const mockLoginResponse: LoginResponse = {
  success: true,
  message: "Login successful",
  data: {
    user: mockUser,
    token: mockAuthToken,
    permissions: mockPermissions,
    client: "test-client-corp",
    centers: mockCenters,
    feature_flags: mockFeatureFlags,
    workflows_enabled: [],
    verification_fields: [],
    upload_form_fields: [],
  },
};

/**
 * Mock failed login response
 */
export const mockFailedLoginResponse = {
  success: false,
  message: "Invalid credentials",
  error: "Invalid email or password",
};

/**
 * Mock session response
 */
export const mockSessionResponse = {
  success: true,
  user: mockUserSession,
};

/**
 * Mock refresh token response
 */
export const mockRefreshResponse = {
  success: true,
  data: {
    access_token: "new-mock-access-token",
    expires_in: 3600,
  },
};

/**
 * Mock logout response
 */
export const mockLogoutResponse = {
  success: true,
  message: "Logged out successfully",
};

/**
 * Mock credentials for testing
 */
export const mockCredentials = {
  valid: {
    email: "test@example.com",
    password: "password123",
  },
  invalid: {
    email: "invalid@example.com",
    password: "wrongpassword",
  },
  missingEmail: {
    email: "",
    password: "password123",
  },
  missingPassword: {
    email: "test@example.com",
    password: "",
  },
};

/**
 * Mock API error responses
 */
export const mockApiErrors = {
  unauthorized: {
    success: false,
    error: "Unauthorized",
    message: "Invalid credentials",
  },
  serverError: {
    success: false,
    error: "Internal server error",
    message: "Something went wrong",
  },
  badRequest: {
    success: false,
    error: "Bad request",
    message: "Email and password are required",
  },
  tokenExpired: {
    success: false,
    error: "Token expired",
    message: "Your session has expired. Please login again.",
  },
};
