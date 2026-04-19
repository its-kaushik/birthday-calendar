import { test, expect } from "@playwright/test";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import ExcelJS from "exceljs";

const PASSWORD = process.env.APP_PASSWORD ?? "test-password-123";
const FIXTURE_XLSX = path.join(os.tmpdir(), "bc-smoke-upload.xlsx");

test.beforeAll(async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Sheet1");
  // Two valid rows that place birthdays far from today so "today"/"upcoming"
  // don't interfere. One row intentionally rejected (missing name).
  ws.addRow(["S1001", "Smoke User One", "smoke1@example.com", "08/15/1990"]);
  ws.addRow(["S1002", "Smoke User Two", "smoke2@example.com", "08/16/1991"]);
  ws.addRow(["S1003", "", "bad@example.com", "08/17/1990"]);
  await wb.xlsx.writeFile(FIXTURE_XLSX);
});

test.afterAll(async () => {
  await fs.rm(FIXTURE_XLSX, { force: true });
});

test("golden path: login, tabs, upload, confirm, sign out", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL("http://localhost:3000/");
  await expect(
    page.getByRole("link", { name: "Birthday Calendar" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Today" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(
    page.getByText(/birthday today|celebrating today|quiet day/i).first(),
  ).toBeVisible();

  await page.getByRole("link", { name: "Upcoming" }).click();
  await expect(page).toHaveURL(/\/upcoming$/);
  await expect(
    page.getByRole("heading", { name: /Next 7 days/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Admin", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.getByRole("link", { name: /Upload Excel/ }).click();
  await expect(page).toHaveURL(/\/admin\/upload$/);

  await page.getByLabel(/Excel file/).setInputFiles(FIXTURE_XLSX);
  await page.getByRole("radio", { name: /Replace/ }).check();

  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByText("2 to import")).toBeVisible();
  await expect(page.getByText("1 skipped")).toBeVisible();
  await expect(page.getByText("Smoke User One")).toBeVisible();

  await page.getByRole("button", { name: /Confirm replace/ }).click();
  await expect(page.getByText(/Applied\. 2 rows? accepted/)).toBeVisible();

  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(page).toHaveURL("http://localhost:3000/");

  // Navigate to August where the uploaded birthdays live.
  const currentMonthHeading = page.getByRole("heading", { level: 1 });
  let guard = 0;
  while (!(await currentMonthHeading.textContent())?.includes("August")) {
    await page.getByRole("button", { name: "Next month" }).click();
    if (++guard > 24) throw new Error("Could not reach August");
  }

  const day15Cell = page.getByRole("button", { name: /August.+15.+1 birthday/ });
  await day15Cell.click();
  await expect(page.getByText("Smoke User One")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});
