import { expect, test } from "@playwright/test";

test("sign-in and sign-up pages render without an auth session", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Email address" })).toBeVisible();

  await page.goto("/signup");
  await expect(
    page.getByRole("heading", { name: "Create your workspace account" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Field Tech/ })).toBeVisible();
});
