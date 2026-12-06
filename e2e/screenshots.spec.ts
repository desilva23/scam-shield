import type { Page } from "@playwright/test";
import { checkSample, expect, test } from "./fixtures";

// Regenerates the README screenshots from the production build, with AI off:
// `SCREENSHOTS=1 npx playwright test screenshots`. Off by default, so a test run never
// replaces the committed images, which were taken on the live site with Gemini on.
const SHOTS = "docs/screenshots";

test.use({ viewport: { width: 1280, height: 860 } });

/** Waits for the score marker to finish travelling, so screenshots show where it settles. */
async function markerSettled(page: Page): Promise<void> {
  await page
    .locator(".scale-marker")
    .evaluate((marker) => Promise.all(marker.getAnimations().map((motion) => motion.finished)));
}

test("screenshots for the README", async ({ page }) => {
  await page.goto("/");
  await page.screenshot({ path: `${SHOTS}/checker.jpg`, quality: 70 });

  await checkSample(page, "Bank KYC SMS");
  await markerSettled(page);
  await page.locator(".analysis").screenshot({ path: `${SHOTS}/verdict.jpg`, quality: 40 });

  await page.setViewportSize({ width: 390, height: 844 });
  await checkSample(page, "Prize that fools AI");
  await markerSettled(page);
  await expect(page.getByRole("heading", { level: 2, name: /Dangerous/ })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/mobile.jpg`, quality: 70 });
});
