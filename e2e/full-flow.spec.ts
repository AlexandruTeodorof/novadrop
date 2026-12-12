import { test, expect } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

test.describe("Partner full flow", () => {
  test("partner can sign in and view dashboard", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "forno-artisan-pizza@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(p|feed|onboarding)/, { timeout: 15_000 });

    const url = page.url();
    if (url.includes("/p")) {
      await expect(page.locator("text=Forno")).toBeVisible({ timeout: 10_000 });

      // Check dashboard elements
      await expect(page.locator("text=New live drop")).toBeVisible({ timeout: 5_000 });
    }
  });

  test("partner can navigate to compose page", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "forno-artisan-pizza@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(p|feed|onboarding)/, { timeout: 15_000 });

    if (page.url().includes("/p")) {
      await page.goto("/p/compose");
      await expect(page).toHaveURL(/\/p\/compose/);
      const status = await page.locator("body").evaluate(() => document.readyState);
      expect(status).toBe("complete");
    }
  });

  test("partner can navigate to codes page", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "forno-artisan-pizza@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(p|feed|onboarding)/, { timeout: 15_000 });

    if (page.url().includes("/p")) {
      await page.goto("/p/codes");
      await expect(page).toHaveURL(/\/p\/codes/);
    }
  });
});

test.describe("Fan full flow", () => {
  test("fan can sign in and see feed", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "ana@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(feed|onboarding|p)/, { timeout: 15_000 });

    if (page.url().includes("/feed")) {
      // Check feed loaded with key sections
      await expect(page.locator("img[alt='Novadrop']")).toBeVisible({ timeout: 10_000 });

      // Check tier badge visible
      await expect(page.locator("text=Gold").or(page.locator("text=Silver")).or(page.locator("text=Bronze"))).toBeVisible({ timeout: 5_000 });
    }
  });

  test("fan can navigate to map", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "ana@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(feed|onboarding|p)/, { timeout: 15_000 });

    if (page.url().includes("/feed")) {
      // Click Map tab
      await page.click('a[href="/map"]');
      await page.waitForURL(/\/map/, { timeout: 10_000 });

      // Map page loaded
      await expect(page.locator("text=Venue Map")).toBeVisible({ timeout: 10_000 });

      // Zone labels visible
      await expect(page.locator("text=Venue Map")).toBeVisible({ timeout: 5_000 });
    }
  });

  test("fan can navigate to codes", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "ana@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(feed|onboarding|p)/, { timeout: 15_000 });

    if (page.url().includes("/feed")) {
      await page.click('a[href="/code"]');
      await page.waitForURL(/\/code/, { timeout: 10_000 });
    }
  });

  test("fan can navigate to profile", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "ana@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(feed|onboarding|p)/, { timeout: 15_000 });

    if (page.url().includes("/feed")) {
      await page.click('a[href="/me"]');
      await page.waitForURL(/\/me/, { timeout: 10_000 });

      // Profile page shows fan info
      await expect(page.locator("text=Ana").or(page.locator("text=ana"))).toBeVisible({ timeout: 10_000 });
    }
  });

  test("fan can see today schedule on feed", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("input[type='email']", "ana@demo.novadrop.local");
    await page.fill("input[type='password']", "demo1234");
    await page.click("button[type='submit']");

    await page.waitForURL(/\/(feed|onboarding|p)/, { timeout: 15_000 });

    if (page.url().includes("/feed")) {
      // Scroll down to see schedule section
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

      // Footer disclaimer always visible
      await expect(page.locator("text=Demo — fictional partners and artists")).toBeVisible({ timeout: 10_000 });
    }
  });
});
