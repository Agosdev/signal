import { test, expect } from "@playwright/test";
import type { AxeResults } from "axe-core";
declare global {
  interface Window {
    axe: { run: () => Promise<AxeResults> };
  }
}
test("from signal to saved recommendation", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type()))
      errors.push(message.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const click = (name: string | RegExp) =>
    page.getByRole("button", { name }).first().click();
  const capture = async (name: string) => {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    // Measure the settled view after the native dialog and controls finish moving.
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
    });
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
    );
    expect.soft(violations, name).toEqual([]);
    await page.screenshot({
      path: process.env.CI ? info.outputPath(name + ".png") : "docs/screenshots/after/" + info.project.name + "-" + name + ".png",
      fullPage: true,
      animations: "disabled",
    });
  };
  await page.goto("./");
  await expect(page.locator(".recharts-line-curve").first()).toBeVisible();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await capture("overview");
  await click(/Identity verification/);
  await expect(page.getByText("42 comments")).toBeVisible();
  await expect(page.getByLabel("Topic", { exact: true })).toHaveValue(
    "Identity verification",
  );
  await expect(page.getByLabel("Sentiment")).toHaveValue("Negative");
  await capture("research");
  await page.locator("tbody button").first().click();
  await click("Select evidence");
  await page.getByRole("checkbox").nth(1).check();
  await click("Compare in market");
  await expect(page.getByText(/2 customer comments/)).toBeVisible();
  await page.getByLabel("KiteLedger").check();
  await expect(page.getByLabel("NaroLoop")).toBeDisabled();
  await click(/Shows a rejection/);
  await click("Select evidence");
  await capture("market");
  await click("Create opportunity");
  await page.getByLabel("Title").fill("Explain ID retries");
  await page
    .getByLabel("Finding")
    .fill("Customers report unexplained rejections.");
  await page
    .getByLabel("Recommendation")
    .fill("Test a specific reason and a retake guide.");
  await page.getByLabel("Priority").selectOption("High");
  await expect(page.getByText("Customer evidence (2)")).toBeVisible();
  await expect(page.getByText("Market evidence (1)")).toBeVisible();
  await capture("opportunity");
  await click("Save opportunity");
  await expect(page.getByRole("status")).toContainText("saved");
  await click(/Explain ID retries/);
  await page.getByLabel("Title").fill("Guide ID retries");
  await click("Save opportunity");
  await expect(page.getByRole("status")).toContainText("updated");
  await page.reload();
  await click(/Guide ID retries/);
  await expect(page.getByLabel("Priority")).toHaveValue("High");
  await expect(page.getByText("Market evidence (1)")).toBeVisible();
  expect(errors).toEqual([]);
});
test("keyboard opens detail and Escape restores focus", async ({ page }) => {
  await page.goto("./");
  await page.locator(".recharts-line-curve").first().waitFor();
  await page.locator("summary").first().focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".bar").first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toBeFocused();
  const trigger = page.locator("tbody button").first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
test("baseline, pagination and empty search", async ({ page }) => {
  await page.goto("./");
  await page.locator(".recharts-line-curve").first().waitFor();
  await page.getByLabel("Period").selectOption("1");
  await page.locator(".bar").first().click();
  await expect(page.getByText("30 comments")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await page.getByLabel("Search feedback").fill("nonexistent-query");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.getByText("Clear filters").click();
  await expect(page.getByText("250 comments")).toBeVisible();
});
test("Back and direct links retain the research context", async ({ page }) => {
  await page.goto(
    "./#research?topic=Identity+verification&tone=Negative&page=2&order=asc",
  );
  await expect(page.getByText("Page 2 of 5")).toBeVisible();
  await page.getByRole("checkbox").first().check();
  await page.getByText("Compare in market").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Market Intelligence",
  );
  const market = page.url();
  await page.goBack();
  await expect(page.getByText("Page 2 of 5")).toBeVisible();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await expect(page.locator("[aria-sort]")).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await page.reload();
  await expect(page.getByText("Page 2 of 5")).toBeVisible();
  await page.goto(market);
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Market Intelligence");
});
test("invalid storage is reported and preserved", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("signal:v1", "[{"));
  await page.goto("./");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Cannot read",
  );
  await expect(page.locator(".bar").first()).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("signal:v1"))).toBe(
    "[{",
  );
});
test("keyboard only through creation with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const key = (name: string) => page.keyboard.press(name);
  async function tabTo(selector: string) {
    const el = page.locator(selector).first();
    await el.waitFor();
    for (let i = 0; i < 45; i++) {
      if (await el.evaluate((n) => n === document.activeElement)) {
        expect(
          await el.evaluate((n) => getComputedStyle(n).outlineStyle),
        ).not.toBe("none");
        return;
      }
      await key("Tab");
    }
    throw Error("Tab failed to reach " + selector);
  }
  await tabTo(".bar");
  await key("Enter");
  await tabTo("tbody input");
  await key("Space");
  await key("Shift+Tab");
  await key("Shift+Tab");
  await expect(page.locator(".tools .primary")).toBeFocused();
  await key("Enter");
  await tabTo(".matrix button");
  await key("Enter");
  await tabTo("dialog .primary");
  expect(
    await page
      .locator("dialog")
      .evaluate((n) => getComputedStyle(n).animationName),
  ).toBe("none");
  await key("Enter");
  await tabTo(".title .primary");
  await key("Enter");
  await tabTo("form input");
  await page.keyboard.type("Keyboard review");
  await key("Tab");
  await page.keyboard.type("Rejected ID");
  await key("Tab");
  await page.keyboard.type("Explain retries");
  await tabTo(".save .primary");
  await key("Enter");
  await expect(
    page.getByText("Keyboard review", { exact: false }),
  ).toBeVisible();
});
