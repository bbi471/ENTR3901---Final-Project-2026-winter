import { expect, test } from "@playwright/test";

const authPath = (path: string) => (url: URL) =>
  url.hostname === "test.supabase.co" &&
  url.pathname === `/auth/v1/${path}`;

test("email sign-up shows inbox confirmation and starts a resend cooldown", async ({
  page,
}) => {
  await page.route(authPath("signup"), async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          id: "fixture-user",
          aud: "authenticated",
          role: "authenticated",
          email: "studio@example.test",
          app_metadata: {},
          user_metadata: {},
          identities: [],
          created_at: "2026-01-01T00:00:00Z",
        },
        session: null,
      }),
    });
  });

  await page.goto("/sign-up");
  await page.getByLabel("Email address").fill("studio@example.test");
  await page.getByLabel("Password").fill("a-strong-fixture-password");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(
    page.getByText(/If this address can receive email, a verification link/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Resend available in/ }),
  ).toBeDisabled();
});

test("duplicate sign-up response uses privacy-safe account copy", async ({
  page,
}) => {
  await page.route(authPath("signup"), async (route) => {
    await route.fulfill({
      status: 422,
      headers: {
        "content-type": "application/json",
        "x-supabase-api-version": "2024-01-01",
      },
      body: JSON.stringify({
        code: "email_exists",
        error_code: "email_exists",
        message: "User already registered",
      }),
    });
  });

  await page.goto("/sign-up");
  await page.getByLabel("Email address").fill("studio@example.test");
  await page.getByLabel("Password").fill("a-strong-fixture-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByText(/If you already have an account, sign in or reset your password/),
  ).toBeVisible();
});

test("unconfirmed sign-in offers verification resend", async ({ page }) => {
  await page.route(authPath("token"), async (route) => {
    await route.fulfill({
      status: 400,
      headers: {
        "content-type": "application/json",
        "x-supabase-api-version": "2024-01-01",
      },
      body: JSON.stringify({
        code: "email_not_confirmed",
        error_code: "email_not_confirmed",
        message: "Email not confirmed",
      }),
    });
  });

  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill("studio@example.test");
  await page.getByLabel("Password").fill("a-strong-fixture-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByText(/Please confirm your email before signing in/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Resend verification email" }),
  ).toBeVisible();
});

test("password reset confirmation does not disclose account existence", async ({
  page,
}) => {
  await page.route(authPath("recover"), async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });

  await page.goto("/password-reset");
  await page.getByLabel("Email address").fill("unknown@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(
    page.getByText(/If an account matches that email, a password-reset link is on its way/),
  ).toBeVisible();
});

test("game filters combine and show an explicit empty state", async ({ page }) => {
  await page.goto("/games");
  await page.getByLabel("farming/life sim").check();
  await page.getByLabel("PC", { exact: true }).check();
  await page.getByLabel("co-op", { exact: true }).check();
  await page.getByLabel("standard").check();
  await page.getByLabel("E", { exact: true }).check();
  await page.getByLabel("Release year from").fill("2024");
  await page.getByLabel("Release year to").fill("2024");
  await page.getByLabel("English").check();
  await expect(page.getByRole("heading", { name: "Mosslight Harbor" })).toBeVisible();

  await page.getByLabel("Release year from").fill("2035");
  await page.getByLabel("Release year to").fill("2035");
  await expect(page.getByRole("status")).toContainText(
    "No fixture games match those filters.",
  );
});
