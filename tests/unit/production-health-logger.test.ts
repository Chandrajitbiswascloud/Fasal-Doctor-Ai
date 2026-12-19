import { describe, it, expect, vi } from "vitest";
import { logger } from "@/lib/logger";
import { GET as healthHandler } from "@/app/api/health/route";

describe("Production Readiness: Health Check & Structured Logger Tests", () => {
  describe("Structured Production Logger", () => {
    it("redacts sensitive fields like passwords, tokens, and api keys from logs", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      
      logger.info("Farmer sign-in attempted", {
        userId: "farmer-123",
        token: "secret-bearer-token-here",
        password: "super-secret-password",
        apiKey: "AIzaSy...",
      });

      expect(consoleSpy).toHaveBeenCalled();
      const loggedOutput = consoleSpy.mock.calls[0][0];
      
      expect(loggedOutput).toContain("Farmer sign-in attempted");
      expect(loggedOutput).not.toContain("secret-bearer-token-here");
      expect(loggedOutput).not.toContain("super-secret-password");
      expect(loggedOutput).not.toContain("AIzaSy...");
      expect(loggedOutput).toContain("[REDACTED]");

      consoleSpy.mockRestore();
    });

    it("truncates massive base64 image strings to prevent log overflow", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      
      const hugeBase64 = "data:image/jpeg;base64," + "A".repeat(2000);
      logger.info("Image received for analysis", {
        imagePayload: hugeBase64,
      });

      expect(consoleSpy).toHaveBeenCalled();
      const loggedOutput = consoleSpy.mock.calls[0][0];
      
      expect(loggedOutput).not.toContain("A".repeat(2000));
      expect(loggedOutput).toContain("BASE64_IMAGE_TRUNCATED");

      consoleSpy.mockRestore();
    });
  });

  describe("Production Health Check API (/api/health)", () => {
    it("returns structured health status with application metadata and checks", async () => {
      const response = await healthHandler(new Request("http://localhost/api/health"));
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data).toHaveProperty("status");
      expect(["healthy", "degraded"]).toContain(data.status);
      expect(data).toHaveProperty("app", "Fasal Doctor");
      expect(data).toHaveProperty("uptimeSeconds");
      expect(data).toHaveProperty("timestamp");
      expect(data).toHaveProperty("checks");

      // Verify individual subsystem checks
      expect(data.checks).toHaveProperty("ai_engine");
      expect(data.checks).toHaveProperty("database");
      expect(data.checks).toHaveProperty("market_provider");
    });
  });
});

