import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('keifu playground page', () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/keifu/playground.html');
  });

  test('draws a graph for the starting data', async ({ browser }) => {
    await expect(browser.locator('#view svg')).toBeVisible();
  });

  test('Engine BOM preset draws the engine graph', async ({ screen, browser }) => {
    await screen.getByRole('button', 'Engine BOM (JSON)').tap();

    await expect(browser.locator('#view')).toContainText('ENG-000');
    await expect(browser.locator('#view')).toContainText('Circlip');
    await expect(browser.locator('#view .kf-counts')).toContainText('nodes');
  });

  test('mode button cycles the color mode', async ({ screen, browser }) => {
    await screen.getByRole('button', 'mode: system').tap();

    await expect(browser.locator('#modeBtn')).not.toContainText('mode: system');
  });
});
