import { test, expect, type Page } from "@playwright/test";
async function add(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Yirgacheffe" }).click();
  await expect(page.getByText("Add to bag · ₹600")).toBeDisabled();
  await page.getByText("Whole bean").click();
  await page.getByText("Add to bag · ₹600").click();
  await page.getByRole("link", { name: "Bag 1" }).click();
}
test("shop, refresh, redeem, retry, confirm and reset", async ({
  page,
}, info) => {
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toHaveText("Made with ❤️ by Ajinkya");
    await expect(footer).toBeInViewport({ ratio: 1 });
    if (name === "04-checkout") {
      const button = await page.locator(".paybox .primary").boundingBox();
      expect(button!.y + button!.height).toBeLessThanOrEqual(
        (await footer.boundingBox())!.y,
      );
    }
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    if (process.env.CAPTURE === "1" || process.env.CAPTURE === name)
      await page.screenshot({
        path: "screenshots/" + info.project.name + "-" + name + ".jpg",
        fullPage: name !== "04-checkout",
        style: name === "04-checkout" ? "" : "footer { position: static; }",
        quality: 85,
        animations: "disabled",
      });
  };
  await page.goto("/");
  await expect(page.locator("article")).toHaveCount(12);
  await shot("01-shop");
  await add(page);
  await page.getByLabel("Increase Yirgacheffe").click();
  await page.reload();
  await expect(page.getByText("₹1,200").first()).toBeVisible();
  await shot("02-bag");
  await page.getByText("Browse coupons").click();
  await shot("03-coupons");
  await page.getByLabel("Coupon code").fill("wrong");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Code not found");
  await page.getByLabel("Coupon code").fill(" pour15 ");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByText("₹1,020")).toBeVisible();
  await page.getByText("Checkout", { exact: true }).click();
  const pay = page.getByRole("button", { name: "Pay ₹1,020" });
  await expect(pay).toBeDisabled();
  await page.getByLabel("Or enter UPI ID").fill("fail@upi");
  await pay.click();
  await expect(page.getByRole("alert")).toContainText("Payment failed");
  await page.getByText("PhonePe").click();
  await expect(page.locator(".toast")).toHaveCount(0);
  await pay.scrollIntoViewIfNeeded();
  await shot("04-checkout");
  await pay.click();
  await expect(page.getByText("Processing…")).toBeDisabled();
  await expect(page.getByText("Order confirmed!")).toBeVisible();
  await page.reload();
  await expect(page.getByText("₹1,020")).toBeVisible();
  await shot("05-success");
  await page.getByText("Continue shopping").click();
  await expect(page.getByRole("link", { name: "Bag 0" })).toBeVisible();
});
test("address validation, test card, banking and COD", async ({ page }) => {
  await add(page);
  await page.getByText("Checkout", { exact: true }).click();
  await page.getByText("Edit address").click();
  await page.getByLabel("PIN", { exact: true }).fill("123");
  await expect(page.getByText("Save address")).toBeDisabled();
  await page.getByLabel("PIN", { exact: true }).fill("411001");
  await page.getByText("Save address").click();
  await page.getByRole("radio", { name: "Card", exact: true }).check();
  await page.getByText("Visa · 1111").click();
  await page.getByLabel("Expiry").fill("1240");
  await page.getByLabel("CVV").fill("123");
  await page.getByLabel("Cardholder name").fill("Mira Rao");
  await expect(page.getByText("Pay ₹649", { exact: true })).toBeEnabled();
  await page.getByText("Net banking", { exact: true }).click();
  await page.getByLabel("All banks").selectOption("Axis Bank");
  await expect(page.getByText("Pay ₹649", { exact: true })).toBeEnabled();
  await page.getByText("Cash on delivery", { exact: false }).first().click();
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText("Due on delivery · ₹649")).toBeVisible();
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toMatch(/4111111111111111|411001/);
});

test("copy a coupon, paste it and apply it", async ({
  page,
  context,
}, info) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await add(page);
  await page.getByLabel("Increase Yirgacheffe").click();
  await page.getByText("Browse coupons").click();
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(5);
  const positions = await cards.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().top),
  );
  for (const i of [0, 2]) {
    expect(positions[i] === positions[i + 1]).toBe(
      info.project.name === "desktop",
    );
  }
  await page.getByRole("button", { name: "Copy POUR15" }).click();
  await expect(
    page.getByRole("button", { name: "POUR15 copied" }),
  ).toBeVisible();
  const input = page.getByLabel("Coupon code");
  await input.focus();
  await page.keyboard.press("ControlOrMeta+v");
  await expect(input).toHaveValue("POUR15");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByText("₹1,020")).toBeVisible();
});
