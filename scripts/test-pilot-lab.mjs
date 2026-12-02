import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import axe from 'axe-core';

const url = new URL('../public/dev/partner-lab.html', import.meta.url).href;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
const fitNames = ['Citrus House Co.', 'Foothill Renovations', 'Valley Duplex Group'];
const views = ['Opportunity desk', 'Data sources', 'Partner worksheet', 'Product guide'];
const buttons = (page, name) => page.getByRole('button', { name, exact: true });
const links = (page, name) => page.getByRole('link', { name, exact: true });
async function openView(page, name) {
  await links(page, name).click();
  await page.waitForFunction(label => Array.from(document.querySelectorAll('nav a[aria-current="page"]')).some(a => a.textContent === label), name);
}
async function inspectLayout(page) {
  assert.equal(await page.getByRole('heading', {level:1}).count(), 1);
  const issues = await page.evaluate(() => {
    const visible = [...document.querySelectorAll('a,button,select,summary')]
      .filter(e => e.offsetWidth && e.offsetHeight && e.getClientRects().length && getComputedStyle(e).clipPath === 'none');
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: visible.filter(e => e.getBoundingClientRect().height < 43.9 || e.getBoundingClientRect().width < 43.9).map(e=>e.innerText),
    };
  });
  assert.deepEqual(issues, { overflow:false, small:[] });
}
async function compareBuyers(page) {
  const reports = page.locator('details').filter({has:page.getByRole('table',{includeHidden:true})});
  assert.deepEqual(await reports.locator('summary strong').allTextContents(), fitNames);
  for (let i=0; i<fitNames.length; i++) {
    const report = reports.nth(i);
    const summary = report.locator('summary');
    const before = await report.getAttribute('open');
    await summary.focus();
    await summary.press('Enter');
    assert.notEqual(await report.getAttribute('open'), before);
    if (await report.getAttribute('open') === null) await summary.press('Space');
    const rows = await report.locator('tbody tr').allTextContents();
    assert.equal(rows.length,4);
    assert.equal(rows.filter(t=>t.endsWith('Outside')).length,[0,1,3][i]);
  }
}
try {
  for (const width of [1440, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, offline: true, reducedMotion:'reduce' });
    const page = await context.newPage();
    const errors = [], network = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if(msg.type()==='error') errors.push(msg.text()); });
    page.on('request', req => { if (/^https?:/.test(req.url())) network.push(req.url()); });
    await page.goto(url);
    await page.getByText('Fictional data', {exact:true}).waitFor();
    await inspectLayout(page);
    assert.ok(await page.locator('img').evaluate(img=>img.complete && img.naturalWidth>0 && !!img.alt));
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(),'Skip to workspace');
    await page.keyboard.press('Enter');
    await links(page,'Review the sample leads').click();
    const selectLead = name => page.getByRole('button', {name:new RegExp(name)}).click();
    for(const [name, score] of [['Valley View duplex',8],['Foothill cottage',7],['Citrus Court house',3],['Orange Grove bungalow',9]]) {
      await selectLead(name);
      const file = page.getByRole('region',{name:'Selected lead'});
      const signals = (await file.locator('details ul li b').allTextContents()).map(Number);
      assert.equal(signals.reduce((sum,n)=>sum+n,0),score,name);
      assert.equal(await buttons(page,'Shortlist lead').isDisabled(),score<8);
    }
    await buttons(page,'Shortlisted').click();
    await buttons(page,'View qualified leads').click();
    assert.equal(await page.getByRole('button',{name:/Foothill cottage/}).count(),0);
    await buttons(page,'All').click();
    await openView(page, 'Product guide');
    await inspectLayout(page);
    assert.equal(new URL(page.url()).hash,'#product-guide');
    await page.reload();
    await page.getByRole('heading',{name:'Product guide',exact:true}).waitFor();
    await links(page,'Open bungalow file').click();
    await page.getByRole('heading',{name:'Orange Grove bungalow',exact:true}).waitFor();
    await selectLead('Valley View duplex');
    await page.getByRole('heading',{name:'Valley View duplex',exact:true}).waitFor();
    assert.equal(new URL(page.url()).hash, '');
    await page.reload();
    await page.getByRole('heading',{name:'Valley View duplex',exact:true}).waitFor();
    await page.goBack();
    await page.getByRole('heading',{name:'Product guide',exact:true}).waitFor();
    await links(page,'Open bungalow file').click();
    await page.getByRole('heading',{name:'Orange Grove bungalow',exact:true}).waitFor();
    const evidence=page.locator('summary').filter({hasText:'Scoring evidence'});await evidence.click();await evidence.click();
    await buttons(page,'Score 8+').click();
    for (const action of ['Shortlist lead', 'Simulate offer', 'Simulate signed contract', 'Review buyer fits']) await buttons(page,action).click();
    await page.getByText('Full fit',{exact:true}).waitFor();
    await compareBuyers(page);await inspectLayout(page);
    await page.reload();await page.getByText('Full fit',{exact:true}).waitFor();
    const back=links(page,'Back to lead comparison');if(await back.isVisible()) await back.click();
    await openView(page,'Partner worksheet');await inspectLayout(page);
    for(const fee of [10000,15000,20000,30000]) {
      await page.getByLabel('Example assignment fee').selectOption(String(fee));
      for(const share of [5,10,15,20]) {
        await page.getByLabel('Example share').selectOption(String(share));
        assert.equal(await page.locator('figure > strong').textContent(),new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(fee*share/100));
      }
    }
    await page.getByLabel('Example assignment fee').selectOption('15000');
    const downloadEvent=page.waitForEvent('download');await buttons(page,'Download test summary').click();
    const download=await downloadEvent;const text=await readFile(await download.path(),'utf8');
    assert.match(text,/IE-101.*Buyer review/);assert.match(text,/\$15,000 example gross assignment fee × 20% = \$3,000/);assert.match(text,/Full fit across all four criteria/);
    assert.match(text, /What would a month of access be worth to you\?/);
    await openView(page,'Data sources');await inspectLayout(page);
    const official=page.locator('main a[target="_blank"]');assert.equal(await official.count(),3);
    for (const link of await official.all()) {
      assert.ok((await link.getAttribute('href')).startsWith('https://'));
      assert.ok((await link.getAttribute('rel')).includes('noopener'));
    }
    await page.goBack();await page.getByRole('heading',{name:'Partner worksheet',exact:true}).waitFor();
    await page.goForward();await page.getByRole('heading',{name:'Data sources',exact:true}).waitFor();
    await buttons(page,'Reset practice').click();await buttons(page,'Cancel').click();
    await buttons(page,'Reset practice').click();await buttons(page,'Reset').click();
    await buttons(page,'Shortlisted').click();await page.getByText('Your shortlist is empty').waitFor();
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);await context.close();
  }
  const context=await browser.newContext({offline:true,viewport:{width:768,height:1024}});const page=await context.newPage();
  await page.goto(url);await page.evaluate(axe.source);
  for(const view of views) {
    await openView(page, view);await inspectLayout(page);
    const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
    assert.deepEqual(violations,[],view);
  }
  await page.setViewportSize({width:844,height:390});for(const view of views){await openView(page,view);await inspectLayout(page);}
  await page.setViewportSize({width:375,height:830});
  await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
  for(const view of views){await openView(page,view);await inspectLayout(page);}
  await page.evaluate(()=>localStorage.setItem('sangam:dev:friend-pilot:v1','{'));await page.reload();
  await page.getByRole('status').filter({hasText:'could not be opened'}).waitFor();
  await context.close();
  console.log('Pilot verified: two full offline workflows, score sums, buyer exclusions, 16 fee scenarios, evidence, download, reset, storage recovery, mobile targets, four view accessibility scans and landscape layout.');
} finally { await browser.close(); }
