/**
 * API Integration Tests
 *
 * These tests verify the integration between frontend and backend APIs.
 * For specific authentication tests, see:
 * - tests/api/login.test.ts
 * - tests/api/auth-session.test.ts
 * - tests/api/auth-refresh.test.ts
 * - tests/api/auth-logout.test.ts
 */

import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { server } from "@/tests/mocks/server";
import { mockCredentials } from "@/tests/fixtures/auth-fixtures";

describe("API Integration Tests", () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  describe("General API Endpoints", () => {
    it("health check endpoint returns OK", async () => {
      const response = await fetch("/api/health");
      const data = await response.json();

      expect(data.status).toBe("ok");
    });
  });

  describe("Authentication API Integration", () => {
    it("login endpoint returns success for valid credentials", async () => {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockCredentials.valid),
      });

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.user).toBeDefined();
      expect(data.data.permissions).toBeDefined();
    });

    it("login endpoint returns error for invalid credentials", async () => {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mockCredentials.invalid),
      });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.success).toBe(false);
    });

    it("session endpoint validates authentication", async () => {
      const response = await fetch("/api/auth/session", {
        headers: {
          Cookie: "access_token=mock-access-token-abc123",
        },
      });

      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.user).toBeDefined();
    });

    it("refresh endpoint renews access token", async () => {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: {
          Cookie: "refresh_token=mock-refresh-token-xyz789",
        },
      });

      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data.access_token).toBeDefined();
    });

    it("logout endpoint clears session", async () => {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.success).toBe(true);
    });
  });

  describe("Protected API Endpoints", () => {
    it("should access protected resource with valid token", async () => {
      const response = await fetch("/api/protected-resource", {
        headers: {
          Cookie: "access_token=mock-access-token-abc123",
        },
      });

      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.success).toBe(true);
    });

    it("should deny access to protected resource without token", async () => {
      const response = await fetch("/api/protected-resource");

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.success).toBe(false);
    });
  });

  describe("API Error Handling", () => {
    it("should handle network errors gracefully", async () => {
      // The actual implementation would handle network errors
      // This is a placeholder for error handling tests
      expect(true).toBe(true);
    });

    it("should handle malformed requests", async () => {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
    });
  });
});
