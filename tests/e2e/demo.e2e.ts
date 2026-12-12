import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('keifu demo page', () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/demo.html');
  });

  test('draws the BOM graph on open', async ({ browser }) => {
    await expect(browser.locator('#bom svg')).toBeVisible();
    await expect(browser.locator('#bom')).toContainText('ENG-000');
    await expect(browser.locator('#bom')).toContainText('Circlip');
  });

  test('draws the lineage timeline on open', async ({ browser }) => {
    await expect(browser.locator('#lin svg')).toBeVisible();
    await expect(browser.locator('#lin')).toContainText('Final');
  });

  test('filter button hides assemblies and keeps parts', async ({ screen, browser }) => {
    await screen.getByRole('button', 'filter(parts only)').tap();

    await expect(browser.locator('#bom').getByText('ENG-000')).toBeHidden();
    await expect(browser.locator('#bom').getByText('Circlip')).toBeVisible();
  });

  test('collapse button hides the engine children', async ({ screen, browser }) => {
    await screen.getByRole('button', 'collapse(ENG-000)').tap();

    await expect(browser.locator('#bom').getByText('PST-201')).toBeHidden();
    await expect(browser.locator('#bom').getByText('ENG-000')).toBeVisible();
  });

  test('mode button cycles the color mode', async ({ screen, browser }) => {
    await screen.getByRole('button', 'mode: system').tap();

    await expect(browser.locator('#modeBtn')).not.toContainText('mode: system');
  });
});
