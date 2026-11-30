import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const records=JSON.parse(readFileSync(new URL('./fixtures/census-recorded-2026-11-22.json',import.meta.url),'utf8'));
const widths=[320,360,375,390,393,412,430,440,480,600,768,820,1024,1280,1440,1920];
test.beforeEach(async({page})=>{
  await page.route('**/api/demographics?*',route=>{const zip=new URL(route.request().url()).searchParams.get('zip')||'33558';return route.fulfill({json:records[zip]||records['33558']});});
  await page.route('https://api.zippopotam.us/**',route=>route.fulfill({status:503,body:'Fixture: place service unavailable; use labeled seed'}));
  await page.route('https://api.open-meteo.com/**',route=>route.fulfill({status:503,body:'Fixture: weather service unavailable'}));
  await page.route('**/api/real-estate-records?*',route=>route.fulfill({status:503,json:{ok:false,message:'Fixture: property service unavailable'}}));
});
async function ready(page:import('@playwright/test').Page){await expect(page.locator('.stat-card').first()).toBeVisible();await expect(page.getByRole('button',{name:'Analyze ZIP',exact:true})).toBeEnabled();}

test('both interfaces fit every requested width and retain search state on rotation',async({page},info)=>{
  test.setTimeout(180_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await ready(page);
  for(const view of ['Modern','Classic']){
    await page.getByRole('button',{name:view,exact:true}).click();
    for(const width of widths){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth),{message:`${view} ${width}px`,timeout:3000}).toBeLessThanOrEqual(width+1);if([390,1440].includes(width))await page.screenshot({path:info.outputPath(`zip-${view}-${width}.png`)});}
  }
  await page.setViewportSize({width:844,height:390});await expect(page.getByRole('textbox',{name:'ZIP code',exact:true})).toHaveValue('33558');
  expect(errors).toEqual([]);
});

test('features reach every dashboard section, Sources and chart data',async({page})=>{
  await page.goto('/');await ready(page);
  await page.locator('.mobile-action-bar').getByRole('button',{name:'Features',exact:true}).click();
  await expect(page.locator('#zip-features')).toHaveAttribute('open','');
  const destinations=await page.locator('#zip-features a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
  for(const href of destinations){if(href?.startsWith('#'))await expect(page.locator(href)).toHaveCount(1);}
  await page.locator('#zip-features a[href="#sources"]').click();await expect(page.locator('#sources')).toBeVisible();
  await page.locator('.chart-values').first().locator('summary').click();await expect(page.locator('.chart-values').first().locator('dd').first()).not.toBeEmpty();
  await expect(page.locator('.compare-button').first()).toBeDisabled();
  await expect(page.getByText('static, illustrative reference set',{exact:false}).first()).toBeVisible();
});

test('corrupted preferences and blocked storage do not crash either interface',async({page})=>{
  await page.addInitScript(()=>{localStorage.setItem('zipscope-pinned-tiles','{broken');Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(){throw new DOMException('Blocked','QuotaExceededError');}});});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await ready(page);
  await expect(page.getByText('Browser storage is unavailable.',{exact:false})).toBeVisible();
  for(const view of ['Modern','Classic'])await page.getByRole('button',{name:view,exact:true}).click();
  await page.getByRole('button',{name:'Toggle daytime and night mode'}).click();
  await page.locator('.stat-pin').first().click();expect(errors).toEqual([]);
});

test('ZIP search, pins, active view and theme persist after reload',async({page})=>{
  await page.goto('/');await ready(page);
  await page.getByRole('textbox',{name:'ZIP code',exact:true}).fill('27030');await page.getByRole('button',{name:'Analyze ZIP',exact:true}).click();await ready(page);
  await expect(page.locator('.demographic-heading')).toContainText('27030');
  await page.getByRole('button',{name:'Modern',exact:true}).click();await page.getByRole('button',{name:'Toggle daytime and night mode'}).click();
  const pin=page.locator('.stat-pin').first();await pin.click();const pinLabel=await pin.getAttribute('aria-label');
  await page.reload();await ready(page);await expect(page.getByRole('button',{name:'Modern',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.app-shell')).toHaveClass(/dark-theme/);await expect(page.locator('.stat-pin').first()).toHaveAttribute('aria-label',pinLabel||'');
});

test('clipboard rejection is reported without a copied success message',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new DOMException('Denied','NotAllowedError');}}}));
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await ready(page);
  await page.getByRole('button',{name:'Quick summary',exact:true}).click();
  await expect(page.getByText('Copy unavailable.',{exact:false})).toBeVisible();await expect(page.getByRole('button',{name:'Copied',exact:true})).toHaveCount(0);expect(errors).toEqual([]);
});

test('failed Census response has a clear alert and working return navigation',async({page})=>{
  await page.route('**/api/demographics?*',route=>route.fulfill({status:503,json:{ok:false,code:'census_api_failure',message:'Census unavailable during this test'}}));
  await page.goto('/');await expect(page.getByRole('alert')).toContainText('Census unavailable during this test');
  await expect(page.locator('.stat-card')).toHaveCount(0);await expect(page.getByRole('button',{name:'Analyze ZIP',exact:true})).toBeEnabled();
  await expect(page.locator('.scope-nav a').first()).toHaveAttribute('href','https://golfscope.vercel.app/apps/');
});

test('both presentations have no critical or serious automated accessibility findings',async({page},info)=>{
  await page.goto('/');await ready(page);
  for(const view of ['Modern','Classic']){
    await page.getByRole('button',{name:view,exact:true}).click();
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    await info.attach(`accessibility-${view}`,{body:JSON.stringify(result.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))),contentType:'application/json'});
    expect(result.violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>({id:v.id,count:v.nodes.length}))).toEqual([]);
  }
});
