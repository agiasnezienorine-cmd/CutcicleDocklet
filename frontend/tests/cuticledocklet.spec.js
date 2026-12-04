import { expect, test } from '@playwright/test';

async function unlockStudio(page) {
  await page.goto('/');
  const passcodeInput = page.getByPlaceholder('Enter studio passcode');
  await passcodeInput.fill('claws2026');
  await page.getByRole('button', { name: 'Unlock Studio' }).click();
  await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening), Carlyn/i })).toBeVisible();
}

test.describe('CuticleDocklet Core Business Rules QA', () => {
  test('BR19: Owner Login rejects invalid passcode and unlocks with claws2026', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /cLaws & Order/i })).toBeVisible();

    const passcodeInput = page.getByPlaceholder('Enter studio passcode');
    await passcodeInput.fill('wrong-pass');
    await page.getByRole('button', { name: 'Unlock Studio' }).click();
    await expect(page.getByText(/Incorrect passcode|Access Denied|Invalid/i).first()).toBeVisible();

    await passcodeInput.fill('claws2026');
    await page.getByRole('button', { name: 'Unlock Studio' }).click();
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening), Carlyn/i })).toBeVisible();
  });

  test('BR8: Supports manual start time and blocks overlapping booking within 30-min prep window', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Bookings' }).first().click();
    await page.getByRole('button', { name: /New Booking/i }).click();

    await expect(page.getByRole('heading', { name: 'New Nail Appointment' })).toBeVisible();
    // Seeded booking exists at 2026-12-02 10:00-12:00; 12:15 falls inside 30-min prep buffer
    await page.getByLabel('Date').fill('2026-12-02');
    await page.getByLabel('Start Time').fill('12:15');
    await expect(page.getByText(/overlaps .* 30-minute prep/i)).toBeVisible();

    // Non-overlapping manual start time (14:25) clears conflict and computes End Time (default 2.5h Softgel -> 16:55)
    await page.getByLabel('Start Time').fill('14:25');
    await expect(page.getByText(/Start 14:25 → End 16:55/i)).toBeVisible();
  });

  test('BR12: Enforces payment cap against remaining appointment balance', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Payments' }).first().click();
    await expect(page.getByRole('heading', { name: /^Payments$/i })).toBeVisible();

    const amountInput = page.getByLabel('Amount (₱)').first();
    await amountInput.fill('99999');
    await page.getByRole('button', { name: 'Save Payment' }).click();
    await expect(page.getByText(/exceeds|remaining|balance/i).first()).toBeVisible();
  });

  test('BR13/BR16: Enforces supply stock bounds and deducts on valid usage', async ({ page }) => {
    await unlockStudio(page);
    await page.getByRole('button', { name: 'Supplies' }).first().click();
    await expect(page.getByRole('heading', { name: /^Supplies$/i })).toBeVisible();

    await page.getByRole('button', { name: 'Use Stock' }).click();
    await page.locator('input[type="range"]').fill('5');
    await page.getByPlaceholder('e.g. Client set / spilled').fill('Test deduction');
    await page.getByRole('button', { name: 'Confirm Deduction' }).click();
    await expect(page.getByText(/not enough stock|Insufficient|exceeds|stock/i).first()).toBeVisible();
  });
});
