import { checkSample, expect, test } from "./fixtures";

test("a KYC scam SMS is Dangerous, with every red flag tied to its words", async ({ page }) => {
  await checkSample(page, "Bank KYC SMS");
  await expect(page.getByRole("heading", { level: 2, name: /Dangerous/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Link imitates a well-known brand" }),
  ).toBeVisible();
  const specimen = page.getByRole("region", { name: "Checked text" });
  await expect(specimen.locator("mark", { hasText: "will be blocked" })).toBeVisible();
  await expect(specimen.locator("mark", { hasText: "sbi-kyc-update.xyz/login" })).toBeVisible();
  // Pasted links are never made clickable.
  await expect(specimen.getByRole("link")).toHaveCount(0);
  await expect(page.getByRole("code")).toHaveText("sbi-kyc-update[.]xyz/login");
});

test("the verdict scrolls to the top of the screen after a check", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await checkSample(page, "Bank KYC SMS");
  const verdictTop = () =>
    page.locator(".verdict").evaluate((card) => Math.round(card.getBoundingClientRect().top));
  await expect.poll(verdictTop).toBeLessThan(40);
  expect(await verdictTop()).toBeGreaterThanOrEqual(0);
});

test("a genuine bank OTP message stays Low risk", async ({ page }) => {
  await checkSample(page, "Genuine bank OTP");
  await expect(page.getByRole("heading", { level: 2, name: /Low risk/ })).toBeVisible();
  await expect(page.getByText(/1 personal number masked/)).toBeVisible();
});

test("a scam that tells AI checkers it is safe is still caught", async ({ page }) => {
  await checkSample(page, "Prize that fools AI");
  await expect(page.getByRole("heading", { level: 2, name: /Dangerous/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Tries to instruct AI scam checkers" }),
  ).toBeVisible();
});

test("someone who already paid gets the helpline first", async ({ page }) => {
  await checkSample(page, "'Police' video call");
  await page.getByRole("radio", { name: "I paid money" }).check();
  await expect(page.getByRole("listitem").filter({ hasText: "Call 1930 now" })).toBeVisible();
  await expect(page.getByRole("link", { name: "1930" }).first()).toHaveAttribute(
    "href",
    "tel:1930",
  );
});

test("works from the keyboard alone", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste the message, email, link or chat").fill("Share the OTP now");
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Message" })).toBeChecked();
  await page.getByRole("button", { name: "Check for scams" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: /High risk/ })).toBeFocused();
});
