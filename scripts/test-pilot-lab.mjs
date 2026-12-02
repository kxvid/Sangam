import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import axe from 'axe-core';

const url = new URL('../public/dev/partner-lab.html', import.meta.url).href;
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
const fitNames = ['Citrus House Co.', 'Foothill Renovations', 'Valley Duplex Group'];
const views = ['Opportunity desk', 'Deal test', 'Data sources', 'Partner worksheet', 'Product guide'];
const buttons = (page, name) => page.getByRole('button', { name, exact: true });
const links = (page, name) => page.getByRole('link', { name, exact: true });
async function openView(page, name) {
  await links(page, name).click();
  await page.waitForFunction(label => Array.from(document.querySelectorAll('nav a[aria-current="page"]')).some(a => a.textContent === label), name);
}
async function inspectLayout(page) {
  assert.equal(await page.getByRole('heading', {level:1}).count(), 1);
  const issues = await page.evaluate(() => {
    const visible = [...document.querySelectorAll('a,button,select,summary,input')]
      .filter(e => e.offsetWidth && e.offsetHeight && e.getClientRects().length && getComputedStyle(e).clipPath === 'none');
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: visible.filter(e => e.getBoundingClientRect().height < 43.9 || e.getBoundingClientRect().width < 43.9).map(e=>e.innerText),
    };
  });
  if (issues.overflow) {
    const overflow = await page.locator('body *').evaluateAll(nodes => nodes
      .filter(node => node.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 8).map(node => [node.tagName, node.textContent?.trim().slice(0, 35)]));
    assert.fail('Horizontal overflow on ' + page.url() + ': ' + JSON.stringify(overflow));
  }
  assert.deepEqual(issues.small, [], page.url());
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
async function exerciseDealTest(page) {
  await links(page, 'Try the bungalow deal test').click();
  assert.equal(new URL(page.url()).hash, '#deal-test/ie-101');
  const check = page.getByRole('region', { name: 'Buyer price check' });
  const buyer = name => check.locator('summary').filter({ hasText: name });
  assert.match(await buyer('Citrus House Co.').textContent(), /Fits/);
  await buttons(page, 'Try $55,000 in repairs').click();
  assert.match(await buyer('Citrus House Co.').textContent(), /\$5,000 over/);
  assert.match(await buyer('Foothill Renovations').textContent(), /\$10,000 over/);
  await page.getByLabel('Seller contract price').fill('390000');
  assert.match(await buyer('Foothill Renovations').textContent(), /Fits/);
  const downloading = page.waitForEvent('download');
  await buttons(page, 'Download decision brief').click();
  const brief = await readFile(await (await downloading).path(), 'utf8');
  for (const term of ['Fictional DEV scenario', 'Orange Grove bungalow', '$390,000', '$55,000', '$410,000', 'Foothill Renovations', '$415,000']) {
    assert.ok(brief.includes(term), term);
  }
  await page.getByLabel('Practice property').selectOption('IE-102');
  await page.waitForURL(url => url.hash === '#deal-test/ie-102');
  assert.equal(await page.getByLabel('Estimated repairs').inputValue(), '30000');
  assert.equal(await page.getByLabel('Seller contract price').inputValue(), '370000');
  await page.getByLabel('Estimated repairs').fill('45000');
  assert.match(await buyer('Valley Duplex Group').textContent(), /\$5,000 over/);
  await page.getByLabel('Operator costs').fill('');
  assert.match(await check.textContent(), /Unknown/);
  await inspectLayout(page);
  await openView(page, 'Product guide');
}
async function exerciseScorecard(page) {
  const section = page.locator('details').filter({ has: page.getByRole('button', { name: 'Download trial scorecard', includeHidden:true }) }).first();
  await section.locator('summary').first().click();
  assert.match(await section.getByRole('status').textContent(), /0\/4/);
  for (const [name, usual, sangam] of [['Orange Grove bungalow','100','90'], ['Valley View duplex','80','75']]) {
    const group = section.getByRole('group', { name, exact:true });
    await group.getByLabel('Usual workflow seconds').fill(usual);
    await group.getByLabel('Sangam seconds').fill(sangam);
    for (const method of ['Usual workflow','Sangam']) await group.getByLabel(method + ' verdict').selectOption('correct');
  }
  const result = section.getByRole('status');
  assert.match(await result.textContent(), /15 seconds less/);
  const duplex = section.getByRole('group', { name:'Valley View duplex' });
  await duplex.getByLabel('Sangam seconds').fill('90');
  assert.match(await result.textContent(), /same time/);
  await duplex.getByLabel('Sangam seconds').fill('91');
  assert.match(await result.textContent(), /1 second more/);
  await duplex.getByLabel('Sangam verdict').selectOption('unsupported');
  assert.match(await result.textContent(), /unverified/);
  await section.getByLabel('Monthly price you would pay (USD)').fill('0');
  const downloading = page.waitForEvent('download');
  await buttons(page, 'Download trial scorecard').click();
  const feedback = await readFile(await (await downloading).path(), 'utf8');
  assert.match(feedback, /unverified/);
  assert.match(feedback, /\$0\.00/);
  await inspectLayout(page);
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
    await page.getByRole('heading',{name:'Which buyer still fits?',exact:true}).waitFor();
    await exerciseDealTest(page);
    await links(page,'Open bungalow file').click();
    await page.getByRole('heading',{name:'Orange Grove bungalow',exact:true}).waitFor();
    await selectLead('Valley View duplex');
    await page.getByRole('heading',{name:'Valley View duplex',exact:true}).waitFor();
    assert.equal(new URL(page.url()).hash, '');
    await page.reload();
    await page.getByRole('heading',{name:'Valley View duplex',exact:true}).waitFor();
    await page.goBack();
    await page.getByRole('heading',{name:'Which buyer still fits?',exact:true}).waitFor();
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
    await exerciseScorecard(page);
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
  console.log('Pilot verified: desktop and mobile offline workflows, deal repricing, recorded offer comparison, decision brief, trial scorecard, 16 fee scenarios, recovery and five accessible views.');
} finally { await browser.close(); }
