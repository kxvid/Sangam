import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const url = new URL('../public/dev/partner-lab.html', import.meta.url).href;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
try {
  for (const width of [1280, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 860 }, offline: true });
    const page = await context.newPage();
    const errors = [], network = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', req => { if (/^https?:/.test(req.url())) network.push(req.url()); });
    await page.goto(url);
    const button = name => page.getByRole('button', { name, exact: true });
    await page.getByText('Fictional data', { exact: true }).waitFor();
    await page.getByRole('button', {name: /Foothill cottage/}).click();
    assert.equal(await button('Shortlist lead').isDisabled(), true);
    await button('Score 8+').click();
    for (const action of ['Shortlist lead', 'Simulate offer', 'Simulate signed contract', 'Review buyer fits']) await button(action).click();
    await page.getByText('Full fit', {exact:true}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.reload();
    await page.getByText('Full fit', {exact:true}).waitFor();
    await button('Partner worksheet').click();
    await page.getByLabel('Example share').selectOption('20');
    await page.getByText('$3,000', { exact: true }).waitFor();
    const downloadEvent = page.waitForEvent('download');
    await button('Download test summary').click();
    const file = await downloadEvent;
    const summary = await readFile(await file.path(), 'utf8');
    assert.match(summary, /IE-101.*Buyer review/);
    assert.match(summary, /\$15,000 example gross assignment fee × 20% = \$3,000/);
    assert.match(summary, /Full fit across all four criteria/);
    await button('Data sources').click();
    assert.ok(await page.getByRole('link', { name: 'Riverside parcel lookup' }).isVisible());
    await button('Reset practice').click();
    await button('Reset').click();
    await button('Shortlist lead').waitFor();
    await button('Shortlisted').click();
    await page.getByText('Your shortlist is empty').waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
    await context.close();
  }
  console.log('Desktop and mobile offline pilot flows passed, including matching, reload, worksheet, download and reset.');
} finally { await browser.close(); }
