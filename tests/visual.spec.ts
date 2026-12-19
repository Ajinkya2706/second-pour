import { test, expect } from "@playwright/test";
test("visual parity", async ({ page }, info) => {
  await page.clock.setFixedTime(new Date("2026-12-19T09:00:00Z"));
  await page.goto("/");
  await page.addStyleTag({
    content:
      "[role=status].toast{visibility:hidden}.receipt>p:first-of-type{visibility:hidden}",
  });
  const shot = async (name: string) => {
    await page.mouse.move(0, 0);
    await page.evaluate(() => window.scrollTo(0,0));
    await page.evaluate(() => document.fonts.ready);
    await expect
      .soft(page)
      .toHaveScreenshot(name + ".png", {
        fullPage: !["picker","address"].includes(name),
        animations: "disabled",
        threshold: ["picker", "address"].includes(name) ? 0.005 : 0,
        maxDiffPixels: 0,
        timeout: 9000,
      });
  };
  await expect(page.locator("article")).toHaveCount(12);
  const original = page.viewportSize()!;
  if (info.project.name === "desktop")
    for (const width of [680, 768, 850, 870, 1024, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      await shot("catalog" + width);
    }
  await page.setViewportSize(original);
  await shot("catalog");
  await page.getByRole("button", { name: "Add Yirgacheffe" }).click();
  await shot("picker");
  await page.getByText("Whole bean").click();
  await page.getByText("Add to bag · ₹600").click();
  await page.getByRole("link", { name: "Bag 1" }).click();
  await page.getByLabel("Increase Yirgacheffe").click();
  await shot("bag");
  await page.getByText("Browse coupons").click();
  await shot("offers");
  await page.getByLabel("Coupon code").fill("POUR15");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await page.getByText("Checkout", { exact: true }).click();
  await shot("checkout");
  await page.getByText("Edit address").click();
  await shot("address");
  await page.keyboard.press("Escape");
  await page.getByRole("radio", { name: "Card", exact: true }).check();
  await shot("card");
  await page.getByText("Net banking", { exact: true }).click();
  await shot("bank");
  await page.getByLabel("All banks").selectOption("Axis Bank");
  await page.getByRole("button", { name: "Pay ₹1,020" }).click();
  await expect(page.getByText("Order confirmed!")).toBeVisible();
  await shot("receipt");
});
