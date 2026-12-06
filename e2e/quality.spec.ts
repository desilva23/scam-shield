import { axeViolations, checkSample, expect, test } from "./fixtures";

for (const colorScheme of ["light", "dark"] as const) {
  test(`passes every axe rule with the browser set to ${colorScheme}, before and after a check`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    expect(await axeViolations(page)).toEqual([]);
    await checkSample(page, "Courier email");
    await page.getByRole("radio", { name: "I opened the link" }).check();
    expect(await axeViolations(page)).toEqual([]);
  });
}

test("reflows without horizontal scrolling at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await checkSample(page, "Courier email");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the skip link is the first stop and lands on the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to the checker" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("every page gets a fresh nonce, and every script it serves carries it", async ({ page }) => {
  const nonces: string[] = [];
  for (let visit = 0; visit < 2; visit++) {
    const response = await page.goto("/");
    const policy = response?.headers()["content-security-policy"] ?? "";
    expect(policy).toMatch(/script-src 'self' 'nonce-[\w+/=]+' 'strict-dynamic'/);
    const nonce = /'nonce-([\w+/=]+)'/.exec(policy)?.[1] ?? "missing";
    const scripts = (await response?.text())?.match(/<script\b[^>]*>/gi) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    expect(scripts.filter((tag) => !tag.includes(`nonce="${nonce}"`))).toEqual([]);
    nonces.push(nonce);
  }
  expect(nonces[0]).not.toBe(nonces[1]);
});

test("pages and API responses carry the browser security headers", async ({ page, request }) => {
  const expected = {
    "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "cross-origin-opener-policy": "same-origin",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  };
  const pageHeaders = (await page.goto("/"))?.headers();
  const api = await request.post("/api/analyze", { data: { text: "hello", kind: "auto" } });
  for (const headers of [pageHeaders, api.headers()]) expect(headers).toMatchObject(expected);
  expect(pageHeaders).not.toHaveProperty("x-powered-by");
  expect(api.headers()["cache-control"]).toBe("no-store");
});

test("markup injected into the page can't run script", async ({ page, pageErrors }) => {
  await page.goto("/");
  // The usual cross-site scripting payloads, as if untrusted text reached the page as HTML.
  // (Scripts the page itself creates are trusted under 'strict-dynamic', so they aren't a test.)
  await page.evaluate(() => {
    const box = document.createElement("div");
    box.innerHTML = `<img src="data:," onerror="window.injected = 1"><iframe srcdoc="<script>parent.injected = 2</script>"></iframe>`;
    document.body.append(box);
  });
  await expect
    .poll(() =>
      pageErrors.filter((e) => e.startsWith("CSP violation:")).sort((a, b) => a.localeCompare(b)),
    )
    .toEqual([
      "CSP violation: script-src-attr blocked inline",
      "CSP violation: script-src-elem blocked inline",
    ]);
  expect(await page.evaluate(() => "injected" in window)).toBe(false);
  // Those refusals are the errors this test expects the page to log.
  pageErrors.length = 0;
});

test("pasted HTML is shown as text, never rendered", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("Paste the message, email, link or chat")
    .fill('<img src="x" onerror="window.pwned = 1"> share the OTP');
  await page.getByRole("button", { name: "Check for scams" }).click();
  const specimen = page.getByRole("region", { name: "Checked text" });
  await expect(specimen).toContainText('<img src="x" onerror="window.pwned = 1">');
  expect(await page.evaluate(() => "pwned" in window)).toBe(false);
});

test("the API refuses other sites and invalid input with codes only", async ({ request }) => {
  const cross = await request.post("/api/analyze", {
    headers: { origin: "https://evil.example", "content-type": "application/json" },
    data: { text: "hi", kind: "auto" },
  });
  expect(cross.status()).toBe(403);
  expect(await cross.json()).toEqual({ error: "CROSS_SITE" });
  const invalid = await request.post("/api/analyze", { data: { text: "", kind: "auto" } });
  expect(invalid.status()).toBe(400);
  expect(await invalid.json()).toEqual({ error: "INVALID_INPUT" });
  const wrongType = await request.post("/api/analyze", {
    headers: { "content-type": "text/plain" },
    data: "hello",
  });
  expect(wrongType.status()).toBe(415);
});
