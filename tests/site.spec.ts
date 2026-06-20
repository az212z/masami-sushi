import { test, expect } from "@playwright/test";

test.describe("مسامي سوشي — Masami Sushi site", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html");
  });

  test("has RTL Arabic document + correct title", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page).toHaveTitle(/مسامي سوشي/);
  });

  test("preloader is hidden after load", async ({ page }) => {
    await page.waitForTimeout(1600);
    const pre = page.locator("#preloader");
    await expect(pre).toHaveCSS("display", "none");
  });

  test("hero renders headline + 2 CTAs", async ({ page }) => {
    await expect(page.locator(".hero h1")).toBeVisible();
    await expect(page.locator(".hero-cta a")).toHaveCount(2);
  });

  test("Google rating 4.6 is cited", async ({ page }) => {
    await expect(page.getByText(/تقييم على خرائط قوقل/)).toBeVisible();
    await expect(page.getByText(/١٬٤٢٥ مراجعة/)).toBeVisible();
  });

  test("call FAB points to 920 unified line and there is NO WhatsApp FAB", async ({ page }) => {
    const callFab = page.locator(".fab.call");
    await expect(callFab).toHaveAttribute("href", "tel:920004464");
    await expect(page.locator('.fab[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('.fab[href*="whatsapp"]')).toHaveCount(0);
  });

  test("maps FAB + link present", async ({ page }) => {
    await expect(page.locator('.fab.maps[href*="google.com/maps"]')).toBeVisible();
  });

  test("full-screen mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.locator("#burger").click();
    const menu = page.locator("#mobileMenu");
    await expect(menu).toHaveClass(/open/);
    const box = await menu.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(380);
    await page.locator("#mmClose").click();
    await expect(menu).not.toHaveClass(/open/);
  });

  test("no invented prices — copy uses 'حسب القائمة'", async ({ page }) => {
    await expect(page.getByText(/الأسعار حسب القائمة/)).toBeVisible();
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/ريال|﷼|SAR/);
  });

  test("gender-neutral copy: no احجزي / لكِ", async ({ page }) => {
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/احجزي|اطلبي|لكِ/);
    await expect(page.getByRole("link", { name: /احجز طاولة/ }).first()).toBeVisible();
  });

  test("reservation form validates and shows success", async ({ page }) => {
    await page.locator("#reserve").scrollIntoViewIfNeeded();
    await page.locator("#reserveForm button[type=submit]").click();
    await expect(page.locator(".field.invalid").first()).toBeVisible();

    await page.fill("#name", "عبدالله");
    await page.fill("#phone", "0505989304");
    await page.selectOption("#guests", { index: 2 });
    await page.fill("#date", "2026-07-01");
    await page.fill("#time", "20:30");
    await page.locator("#reserveForm button[type=submit]").click();
    await expect(page.locator("#toast")).toHaveClass(/show/);
    await expect(page.locator("#summary")).toHaveClass(/show/);
  });

  test("JSON-LD Restaurant with rating 4.6 + Japanese cuisine", async ({ page }) => {
    const ld = await page.locator('script[type="application/ld+json"]').innerText();
    const data = JSON.parse(ld);
    expect(data["@type"]).toBe("Restaurant");
    expect(data.servesCuisine).toBe("Japanese");
    expect(data.aggregateRating.ratingValue).toBe("4.6");
    expect(data.aggregateRating.reviewCount).toBe("1425");
  });

  test("every img references an existing curated file", async ({ page }) => {
    // scroll through so lazy images load, then wait for all to finish
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState("networkidle");
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((im) => im.id !== "lbImg") // lightbox img is empty until a gallery item is opened
        .filter((im) => !im.complete || im.naturalWidth === 0)
        .map((im) => im.currentSrc || im.src)
    );
    expect(broken).toEqual([]);
  });

  test("no horizontal scroll at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
