import { test, expect } from "@playwright/test";

test.describe("Public routes load", () => {
  test("homepage shows Novadrop", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Novadrop/i);
  });

  test("login page renders email and password fields", async ({ page }) => {
    await page.goto("/auth/login");
    await expect(page.locator("input[type='email']")).toBeVisible();
    await expect(page.locator("input[type='password']")).toBeVisible();
  });

  test("sign-up page renders email and password fields", async ({ page }) => {
    await page.goto("/auth/sign-up");
    await expect(page.locator("input[type='email']")).toBeVisible();
    await expect(page.locator("input[type='password']")).toBeVisible();
  });

  test("forgot-password page renders email field", async ({ page }) => {
    await page.goto("/auth/forgot-password");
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

  test("onboarding page returns no server error", async ({ page }) => {
    const response = await page.goto("/onboarding");
    expect(response?.status()).toBeLessThan(500);
  });
});

test.describe("Auth pages structure", () => {
  test("login has sign-up link", async ({ page }) => {
    await page.goto("/auth/login");
    const signUpLink = page.locator('a[href*="sign-up"]');
    await expect(signUpLink).toBeVisible({ timeout: 10_000 });
  });

  test("sign-up has login link", async ({ page }) => {
    await page.goto("/auth/sign-up");
    const loginLink = page.locator('a[href*="login"]').first();
    await expect(loginLink).toBeVisible({ timeout: 10_000 });
  });

  test("sign-up success page loads", async ({ page }) => {
    const response = await page.goto("/auth/sign-up-success");
    expect(response?.status()).toBeLessThan(500);
  });

  test("update-password page loads", async ({ page }) => {
    const response = await page.goto("/auth/update-password");
    expect(response?.status()).toBeLessThan(500);
  });

  test("auth error page loads", async ({ page }) => {
    const response = await page.goto("/auth/error");
    expect(response?.status()).toBeLessThan(500);
  });
});

test.describe("Fan navigation (may redirect to login)", () => {
  test("feed page loads", async ({ page }) => {
    const response = await page.goto("/feed");
    expect(response?.status()).toBeLessThan(500);
  });

  test("map page loads", async ({ page }) => {
    const response = await page.goto("/map");
    expect(response?.status()).toBeLessThan(500);
  });

  test("code page loads", async ({ page }) => {
    const response = await page.goto("/code");
    expect(response?.status()).toBeLessThan(500);
  });

  test("profile page loads", async ({ page }) => {
    const response = await page.goto("/me");
    expect(response?.status()).toBeLessThan(500);
  });

  test("AI settings page loads", async ({ page }) => {
    const response = await page.goto("/me/ai-settings");
    expect(response?.status()).toBeLessThan(500);
  });
});

test.describe("Partner navigation (may redirect to login)", () => {
  test("partner dashboard loads", async ({ page }) => {
    const response = await page.goto("/p");
    expect(response?.status()).toBeLessThan(500);
  });

  test("partner compose page loads", async ({ page }) => {
    const response = await page.goto("/p/compose");
    expect(response?.status()).toBeLessThan(500);
  });

  test("partner codes page loads", async ({ page }) => {
    const response = await page.goto("/p/codes");
    expect(response?.status()).toBeLessThan(500);
  });
});

test.describe("Design system sections", () => {
  test("design system has colors section", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.locator("text=Colors")).toBeVisible({ timeout: 10_000 });
  });

  test("design system has buttons section", async ({ page }) => {
    await page.goto("/design-system");
    await expect(page.locator("text=04 — Buttons")).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("Venue screen content", () => {
  test("venue shows Novadrop branding", async ({ page }) => {
    await page.goto("/venue");
    await expect(page.locator("text=NOVADROP")).toBeVisible({ timeout: 10_000 });
  });

  test("venue has demo disclaimer", async ({ page }) => {
    await page.goto("/venue");
    await expect(page.locator("text=Demo")).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("No server errors on any route", () => {
  const routes = [
    "/", "/auth/login", "/auth/sign-up", "/auth/forgot-password",
    "/auth/sign-up-success", "/auth/update-password", "/auth/error",
    "/venue", "/design-system", "/onboarding",
    "/feed", "/map", "/code", "/me", "/me/ai-settings",
    "/p", "/p/compose", "/p/codes",
  ];

  for (const route of routes) {
    test(`${route} returns no 5xx`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(500);
    });
  }
});
