import { test, expect } from "@playwright/test";

test.describe("Public routes load", () => {
  test("homepage shows Novadrop", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Novadrop/i);
  });

  test("login page renders form", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.locator("input[type='email']")).toBeVisible();
  });

  test("sign-up page renders form", async ({ page }) => {
    await page.goto("/auth/sign-up");
    await expect(page.locator("input[type='email']")).toBeVisible();
  });

  test("venue screen loads", async ({ page }) => {
    await page.goto("/venue");
    await expect(page.locator("text=NOVADROP")).toBeVisible({ timeout: 10_000 });
  });

  test("design system page loads", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.locator("text=Design System")).toBeVisible({ timeout: 10_000 });
  });

  test("onboarding page loads", async ({ page }) => {
    await page.goto("/onboarding");
    await expect(page).toHaveTitle(/Novadrop/i);
  });
});

test.describe("Navigation", () => {
  test("feed page loads (may redirect to login)", async ({ page }) => {
    const response = await page.goto("/feed");
    expect(response?.status()).toBeLessThan(500);
  });

  test("partner dashboard loads (may redirect to login)", async ({ page }) => {
    const response = await page.goto("/p");
    expect(response?.status()).toBeLessThan(500);
  });

  test("map page loads (may redirect to login)", async ({ page }) => {
    const response = await page.goto("/map");
    expect(response?.status()).toBeLessThan(500);
  });
});
