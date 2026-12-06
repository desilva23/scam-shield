import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

/** Collects console errors, uncaught exceptions and Content-Security-Policy violations. */
async function watchForErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.error(`CSP violation: ${event.effectiveDirective} blocked ${event.blockedURI}`);
    });
  });
  return errors;
}

/** Every test fails if its page logged an error. */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors = await watchForErrors(page);
      await use(errors);
      expect(errors, "errors logged by the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Loads the page and runs the check for one of the built-in examples. */
export async function checkSample(page: Page, label: string): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: label }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: /risk|Suspicious|Dangerous/ }),
  ).toBeFocused();
}

/** Every axe rule, including colour contrast and landmarks, which jsdom can't check. */
export async function axeViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  );
}
