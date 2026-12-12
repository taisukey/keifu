import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('keifu demo page agent flow', () => {
  test('agent exports the BOM as DOT text', async ({ app, agent, browser }) => {
    await app.open('/demo.html');
    await agent.act('click the "export DOT" button');

    await expect(browser.locator('#dotOut')).toBeVisible();
    await expect(browser.locator('#dotOut')).toContainText('digraph');
  });
});
