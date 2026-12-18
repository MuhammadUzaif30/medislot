import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { PANEL_URL } from '../env.js';
import { uiLoginPanel, uniqueEmail } from '../helpers.js';

test('UI-08 admin adds a doctor who then appears on the website', async ({ page }) => {
  const png = await sharp({
    create: { width: 400, height: 500, channels: 3, background: '#2f6f6a' },
  })
    .png()
    .toBuffer();
  const name = `Zara Test ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;

  await uiLoginPanel(page, 'admin');
  await page.goto(`${PANEL_URL}/admin/doctors/new`);
  await page
    .getByTestId('add-doctor-image')
    .setInputFiles({ name: 'doctor.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByTestId('add-doctor-image-preview')).toBeVisible();
  await page.getByTestId('add-doctor-name').fill(name);
  await page.getByTestId('add-doctor-email').fill(uniqueEmail('doctor'));
  await page.getByTestId('add-doctor-password').fill('Doctor@1234');
  await page.getByTestId('add-doctor-speciality').selectOption('Neurologist');
  await page.getByTestId('add-doctor-degree').fill('MBBS, FCPS (Neurology)');
  await page.getByTestId('add-doctor-experience').fill('7');
  await page.getByTestId('add-doctor-fees').fill('3000');
  await page.getByTestId('add-doctor-address-line1').fill('Room 12, City Hospital');
  await page
    .getByTestId('add-doctor-about')
    .fill('Sees adults with headaches, epilepsy and nerve pain.');
  await page.getByTestId('add-doctor-submit').click();

  await expect(page).toHaveURL(/\/admin\/doctors$/);
  await expect(page.getByTestId('doctors-list')).toContainText(name);

  await page.goto('/doctors?speciality=Neurologist');
  await expect(
    page.locator('[data-testid^="doctor-card-"]').filter({ hasText: name }),
  ).toBeVisible();
});
