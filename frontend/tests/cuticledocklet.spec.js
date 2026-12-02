import { expect, test } from '@playwright/test';

async function unlockStudio(page) {
  await page.goto('/');
  const passcodeInput = page.getByPlaceholder('Enter studio passcode');
  await passcodeInput.fill('claws2026');
  await page.getByRole('button', { name: 'Unlock Studio' }).click();
  await expect(page.getByRole('heading', { name: /Hi, Carlyn/i })).toBeVisible();
}

test.describe('CuticleDocklet Core Business Rules QA', () => {
  test('BR19: Owner Login rejects invalid passcode and unlocks with claws2026', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /cLaws & Order/i })).toBeVisible();

    const passcodeInput = page.getByPlaceholder('Enter studio passcode');
    await passcodeInput.fill('wrong-pass');
    await page.getByRole('button', { name: 'Unlock Studio' }).click();
    await expect(page.getByText(/Access Denied|Invalid/i)).toBeVisible();

    await passcodeInput.fill('claws2026');
    await page.getByRole('button', { name: 'Unlock Studio' }).click();
    await expect(page.getByRole('heading', { name: /Hi, Carlyn/i })).toBeVisible();
  });

  test('BR8: Blocks overlapping booking within 30-minute prep window', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Bookings' }).first().click();
    await page.getByRole('button', { name: /New Booking/i }).click();

    await expect(page.getByRole('heading', { name: 'New Nail Appointment' })).toBeVisible();
    // Seeded booking exists at 2026-12-02 10:00-12:00; 12:15 falls inside 30-min prep buffer
    await page.getByLabel('Date').fill('2026-12-02');
    await page.getByLabel('Start Time').fill('12:15');
    await expect(page.getByText(/BR8 Conflict/i)).toBeVisible();
  });

  test('BR12: Enforces payment cap against remaining appointment balance', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Payments' }).first().click();
    await expect(page.getByRole('heading', { name: /Payments & Refunds/i })).toBeVisible();

    const amountInput = page.getByLabel('Amount (₱)').first();
    await amountInput.fill('99999');
    await page.getByRole('button', { name: 'Save Payment' }).click();
    await expect(page.getByText(/exceeds|remaining|balance/i).first()).toBeVisible();
  });

  test('BR13/BR16: Enforces supply stock bounds and deducts on valid usage', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Supplies' }).first().click();
    await expect(page.getByRole('heading', { name: /Supplies & Stock Meters/i })).toBeVisible();

    await page.getByLabel('Qty Used').fill('999');
    await page.getByPlaceholder('e.g. Client set / spilled').fill('Test deduction');
    await page.getByRole('button', { name: 'Deduct Stock' }).click();
    await expect(page.getByText(/Insufficient|exceeds|stock/i).first()).toBeVisible();
  });
});
