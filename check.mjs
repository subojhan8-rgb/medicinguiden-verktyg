import { chromium } from "playwright";
import assert from "node:assert/strict";
import { tools } from "./src/tools.ts";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({
  permissions: ["clipboard-read", "clipboard-write"],
});
p.setDefaultTimeout(12000);
p.on("pageerror", console.error);
const url = process.env.TEST_URL || "http://localhost:3000/";
await p.goto(url);
await p.waitForSelector("article");
for (const width of [1366, 768, 375, 320]) {
  await p.setViewportSize({ width, height: 900 });
  await p.screenshot({ path: "/tmp/" + width + ".png" });
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
}
const input = p.locator("#search");
await input.fill("pneumona");
assert.equal(await p.locator("article").count(), 2);
await input.fill("BMI");
await p.locator("article .star").first().click();
await p.locator('article a[href="#bmi"]').click();
await p.reload();
await p.locator("#f0").fill("80,5");
assert.equal(await p.getByText("Kopiera till journal").count(), 0);
await p.locator("#f1").fill("180");
await p.locator(".entry select").selectOption("1");
assert.equal(await p.locator("#f1").inputValue(), "1,8");
await p.getByText("Kopiera till journal").click();
assert(
  (await p.evaluate(() => navigator.clipboard.readText())).includes("80,5"),
);
await p.getByText("Kopiera länk").click();
assert.equal(
  await p.evaluate(() => navigator.clipboard.readText()),
  url + "#bmi",
);
assert(
  !(await p.evaluate(() => JSON.stringify(localStorage))).includes("80,5"),
);
await p.getByText("Återställ").click();
assert.equal(await p.locator("#f0").inputValue(), "");
await p.getByLabel("Växla färgläge").click();
await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
await p.context().setOffline(true);
await p.reload();
await p.waitForSelector("#f0");
await p.context().setOffline(false);
for (const t of tools) {
  await p.goto(url + "#" + t.id);
  await p.waitForFunction(
    (name) => document.querySelector("h1")?.textContent === name,
    t.name,
  );
  assert.equal(await p.locator(".field").count(), t.fields.length);
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth), t.id);
  for (const [i, f] of t.fields.entries()) {
    if (f.choices?.length === 2)
      await p.locator(".field").nth(i).locator("button").first().click();
    else if (f.choices) await p.locator("#f" + i).selectOption("0");
    else await p.locator("#f" + i).fill(String(f.min));
  }
  await p.getByText("Kopiera resultat").click();
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth), t.id);
  await p.getByText("Återställ").click();
  assert.equal(await p.getByText("Kopiera resultat").count(), 0);
}
console.log("OK", tools.length);
await b.close();
