import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const url = process.env.NIVO_TEST_URL || "http://localhost:3000";
const executablePath = process.env.CHROMIUM_EXECUTABLE || undefined;
let browser;
before(async () => { browser = await chromium.launch({ headless: true, executablePath, args: ["--no-sandbox"] }); });
after(async () => { await browser?.close(); });

async function load(context) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const response = await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200);
  await page.getByRole("heading", { name: "Your money, made clear." }).waitFor();
  return { page, errors };
}

for (const locale of ["pt-PT", "en-US"]) {
  test(`production dashboard hydrates and transfers work (${locale})`, async () => {
    const context = await browser.newContext({ locale, timezoneId: "Europe/Lisbon" });
    try {
      const { page, errors } = await load(context);
      await page.getByRole("button", { name: "Send money", exact: true }).click();
      await page.getByLabel("Recipient name").fill("Test recipient");
      await page.getByLabel("Amount (EUR)").fill("0.10");
      await page.getByRole("button", { name: "Confirm demo transfer" }).click();
      assert.equal(await page.getByText("Demo transfer recorded. No real money was moved.").isVisible(), true);
      await page.reload({ waitUntil: "networkidle" });
      await page.getByRole("button", { name: "View all" }).click();
      assert.equal(await page.getByRole("button", { name: /^View transaction details: Transfer to Test recipient/ }).isVisible(), true);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  });
}

test("existing valid saved data and hidden-balance preference survive startup", async () => {
  const context = await browser.newContext({ locale: "pt-PT" });
  const saved = JSON.stringify({ state: { balance: 123.45, card: { id: "card", holder: "DEMO", lastFour: "2048", expiry: "08/29", frozen: true }, items: [{ id: "old", merchant: "Legacy", category: "Groceries", date: "Yesterday", amount: -1, currency: "EUR", kind: "expense", status: "completed", initials: "L" }], balanceVisible: false }, version: 0 });
  await context.addInitScript(data => localStorage.setItem("nivo-demo-state-v1", data), saved);
  try {
    const { page, errors } = await load(context);
    assert.equal(await page.getByText("Amounts are hidden").isVisible(), true);
    assert.equal(await page.getByText("Legacy").isVisible(), true);
    assert.equal(await page.evaluate(() => localStorage.getItem("nivo-demo-state-v1")), saved);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

for (const [name, saved] of [
  ["invalid JSON", "{"],
  ["invalid transaction list", JSON.stringify({ state: { balance: 100, balanceVisible: true, items: null }, version: 0 })],
  ["future storage version", JSON.stringify({ state: { balance: 123 }, version: 1 })]
]) {
  test(`${name}: starts safely without overwriting saved data`, async () => {
    const context = await browser.newContext({ locale: "pt-PT" });
    await context.addInitScript(data => localStorage.setItem("nivo-demo-state-v1", data), saved);
    try {
      const { page, errors } = await load(context);
      assert.equal(await page.getByText(/Existing data is preserved/).isVisible(), true);
      await page.getByLabel("Hide financial amounts").click();
      assert.equal(await page.evaluate(() => localStorage.getItem("nivo-demo-state-v1")), saved);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  });
}

test("blocked storage does not block the dashboard", async () => {
  const context = await browser.newContext();
  await context.addInitScript(() => { Storage.prototype.getItem = () => { throw new Error("blocked"); }; Storage.prototype.setItem = () => { throw new Error("blocked"); }; });
  try {
    const { page, errors } = await load(context);
    assert.equal(await page.getByText(/Existing data is preserved/).isVisible(), true);
    await page.getByLabel("Hide financial amounts").click();
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test("without JavaScript the loading screen explains how to recover", async () => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(url);
    assert.equal(await page.getByText(/JavaScript is required/).isVisible(), true);
    assert.equal(await page.getByRole("link", { name: "reload the page" }).isVisible(), true);
  } finally { await context.close(); }
});

test("a failed JavaScript bundle leaves a usable reload instruction", async () => {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.route("**/_next/static/chunks/*.js*", route => route.abort());
    await page.goto(url, { waitUntil: "domcontentloaded" });
    assert.equal(await page.getByRole("link", { name: "reload the page" }).isVisible(), true);
    assert.equal(await page.getByText(/Your local demo data will not be deleted/).isVisible(), true);
  } finally { await context.close(); }
});
