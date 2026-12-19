import { test, expect } from "@playwright/test";

test.describe("Fasal Doctor End-to-End User Flows", () => {
  test("loads landing page and validates branding, hero, and navigation", async ({ page }) => {
    await page.goto("/");

    // 1. Verify brand title & hero heading
    await expect(page.locator("text=ফসল ডাক্তার").first()).toBeVisible();
    await expect(page.locator("h1").first()).toBeVisible();

    // 2. Verify CTA button
    const scanButton = page.locator("a[href='/diagnose']").first();
    await expect(scanButton).toBeVisible();

    // 3. Navigate to Diagnose screen
    await scanButton.click();
    await expect(page).toHaveURL(/.*diagnose/);
  });

  test("loads mandi market rate screen and verifies district search interface", async ({ page }) => {
    await page.goto("/mandi");

    // Verify Mandi Page Header
    await expect(page.locator("text=পশ্চিমবঙ্গের পাইকারি মান্ডি দর").first()).toBeVisible();

    // Verify commodity or district search field
    const searchInput = page.locator("input[type='text']").first();
    await expect(searchInput).toBeVisible();
  });

  test("loads AI agricultural assistant screen and displays quick suggestions", async ({ page }) => {
    await page.goto("/assistant");

    // Verify Krishi Sathi Header
    await expect(page.locator("text=কৃষি সাথী").first()).toBeVisible();

    // Verify chat input
    const chatInput = page.locator("input[type='text']").first();
    await expect(chatInput).toBeVisible();
  });

  test("loads saved crops manager screen", async ({ page }) => {
    await page.goto("/my-crops");

    // Verify My Crops Header
    await expect(page.locator("text=আমার সংরক্ষিত ফসল").first()).toBeVisible();
  });
});
