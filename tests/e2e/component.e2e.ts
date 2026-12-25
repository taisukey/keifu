import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('keifu component recipe page', () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/keifu/recipes/component.html');
  });

  test('draws the BOM graph on open', async ({ browser }) => {
    await expect(browser.locator('#bom svg')).toBeVisible();
    await expect(browser.locator('#bom')).toContainText('ENG-000');
    await expect(browser.locator('#bom')).toContainText('Circlip');
  });

  test('day drive moves the lineage through its days', async ({ screen, browser }) => {
    await expect(browser.locator('#drive svg')).toBeVisible();
    await expect(browser.locator('#drive')).toContainText('Release');

    await screen.getByRole('button', 'day 2').tap();
    await expect(browser.locator('#dayMsg')).toContainText('day 2');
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

  test('export DOT writes the graph as DOT text', async ({ screen, browser }) => {
    await screen.getByRole('button', 'export DOT').tap();

    await expect(browser.locator('#dotOut')).toBeVisible();
    await expect(browser.locator('#dotOut')).toContainText('digraph');
  });
});
