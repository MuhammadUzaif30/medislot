import { expect, test } from '@playwright/test';
import { listDoctors } from '../helpers.js';

test('UI-03 filtering doctors by speciality shows only that speciality', async ({
  page,
  request,
}) => {
  const all = await listDoctors(request);
  const dermatologists = all.filter((d) => d.speciality === 'Dermatologist');

  await page.goto('/doctors');
  await expect(page.locator('[data-testid^="doctor-card-"]')).toHaveCount(all.length);

  await page.getByTestId('doctors-filter-dermatologist').click();
  await expect(page).toHaveURL(/speciality=Dermatologist/);
  const cards = page.locator('[data-testid^="doctor-card-"]');
  await expect(cards).toHaveCount(dermatologists.length);
  for (const doctor of dermatologists) {
    await expect(page.getByTestId(`doctor-card-${doctor._id}`)).toBeVisible();
  }
  await expect(cards.filter({ hasText: 'General Physician' })).toHaveCount(0);
});
