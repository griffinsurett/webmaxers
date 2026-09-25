// Browser integration test: real Zest, Partytown, and published Google scripts.
// Measurement requests are intercepted so the test does not create reporting hits.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const bundle = read('node_modules/@freshjuice/zest/dist/zest.headless.esm.min.js');
const match = bundle.match(/export\{([^}]*)\};?\s*$/);
const assignments = match[1].split(',').map(p=>p.split(' as ').map(x=>x.trim())).filter(p=>p[1]!=='default').map(([local,exp])=>`Zest.${exp??local}=${local};`).join('');
const zest = `var Zest={};${bundle.slice(0,match.index)}${assignments}window.Zest=Zest;Zest.init({mode:'safe',respectDNT:true,dntBehavior:'reject',consentModeGoogle:true});`;
const inline = p => read(p).match(/<script is:inline[^>]*>([\s\S]*?)<\/script>/)[1];
const mainThread = process.env.TEST_TRANSPORT === 'main';
const bridge = mainThread ? execFileSync('git',['show','main:src/integrations/analytics/GoogleTagManager.astro'],{cwd:root,encoding:'utf8'}).match(/<script is:inline[^>]*>([\s\S]*?)<\/script>/)[1] : inline('src/integrations/analytics/GoogleTagManager.astro');
const loader = mainThread ? '' : inline('src/integrations/partytown/PartytownLoader.astro');
const headers = JSON.parse(read('vercel.json')).headers;
const asHeaders = rule => Object.fromEntries(rule.headers.map(h=>[h.key,h.value]));
const html = `<!doctype html><html><head><script>${zest}</script><script>const GTM_ID='GTM-P6HHJC3Z',usePartytown=true;${bridge}</script></head><body><script>const forwardConfig='["dataLayer.push","__webmaxxersForwardGtag"]',debug=${process.env.PT_DEBUG==='1'};${loader}</script></body></html>`;
const server = createServer((req,res)=>{
 const path = new URL(req.url,'http://localhost').pathname;
 if(path.startsWith('/~partytown/')) {
  try { const body=read('node_modules/@qwik.dev/partytown/lib/'+path.slice(12)); res.writeHead(200,{...asHeaders(headers[1]),'Content-Type':path.endsWith('.html')?'text/html':'application/javascript'}); res.end(body); } catch {res.writeHead(404);res.end();}
 } else { res.writeHead(200,{...asHeaders(headers[0]),'Content-Type':'text/html'});res.end(html); }
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const parityFailures=[];
try {
 for(const scenario of (process.env.SCENARIOS?.split(',') || ['reject','marketing','analytics','all','returning','revoke','startup-revoke','fallback'])) {
  const context = await browser.newContext();
  const hits=[], failures=[], errors=[], scripts=[];
  // BrowserContext routing also handles requests issued by dedicated workers.
  await context.route(/https:\/\/.*/, async route=>{
   const url = route.request().url();
   if(/^https:\/\/www.googletagmanager.com\/(gtm.js|gtag\/)/.test(url)) {scripts.push(url);return route.continue();}
   hits.push(url);
   await route.fulfill({status:200,headers:{'access-control-allow-origin':'*'},body:''});
  });
  if(scenario==='fallback') await context.addInitScript(()=>Object.defineProperty(navigator,'serviceWorker',{value:undefined}));
  const page = await context.newPage();
  page.on('console',m=>{if(process.env.PT_DEBUG==='1') console.log(m.type(),m.text());if(m.type()==='error'||m.type()==='warning') {if(!m.text().startsWith('Error with Permissions-Policy header: Unrecognized feature:')) errors.push(m.text());}});
  page.on('requestfailed',r=>failures.push({url:r.url(),error:r.failure()?.errorText}));
  await page.goto(base);
  if(scenario==='returning') {await page.evaluate(()=>Zest.acceptAll());await page.waitForTimeout(100);await page.reload();}
  else await page.evaluate(s=>{
   if(s==='reject')Zest.rejectAll();
   if(s==='marketing')Zest.updateConsent({analytics:false,marketing:true});
   if(s==='analytics')Zest.updateConsent({analytics:true,marketing:false});
   if(['all','revoke','startup-revoke','fallback'].includes(s))Zest.acceptAll();
   if(s==='startup-revoke')Zest.rejectAll();
  },scenario);
  if(['reject','marketing'].includes(scenario)) {
   await page.waitForTimeout(300);
   assert.equal(await page.locator('#gtm-loader').count(),0);
   assert.equal(hits.length,0);
  } else {
   if(!mainThread) await page.waitForFunction(()=>document.querySelector('#gtm-loader')?.type==='text/partytown-x',null,{timeout:25000});
   await page.waitForTimeout(Number(process.env.WAIT_MS || 6000));
   if(scenario==='revoke') {await page.evaluate(()=>Zest.rejectAll());await page.waitForTimeout(500);}
   // Probe the worker's actual data layer and destination registry, not the main-thread copy.
   await page.evaluate(mainThread=>{
    const probe=document.createElement('script');probe.type=mainThread?'text/javascript':'text/partytown';probe.setAttribute('data-zest-allow','');
    probe.textContent=`document.body.setAttribute('data-worker-probe',JSON.stringify({signals:window.dataLayer.map(x=>x.event?{event:x.event}:Array.from(x)),tags:Object.keys(window.google_tag_manager||{}),consent:window.google_tag_data?.ics?.entries}));`;
    document.body.appendChild(probe);document.dispatchEvent(new CustomEvent('ptupdate'));
   },mainThread);
   await page.waitForFunction(()=>document.body.hasAttribute('data-worker-probe'));
   if(process.env.PT_DEBUG==='1') console.log('FRAMES',await page.locator('iframe').evaluateAll(nodes=>nodes.map(n=>({html:n.outerHTML,body:n.contentDocument?.documentElement?.outerHTML}))));
   const result = JSON.parse(await page.getAttribute('body','data-worker-probe'));
   assert.equal(await page.evaluate(()=>!!window.google_tag_manager),mainThread||scenario==='fallback','GTM execution context');
   assert.ok(result.tags.includes('GTM-P6HHJC3Z'));
   if(scenario!=='startup-revoke') {
    assert.ok(result.tags.includes('G-MWPC04E67Q'));
    assert.ok(result.tags.includes('AW-18471438772'));
   }
   assert.equal(result.signals.filter(x=>x.event==='gtm.js').length,1);
   
   const commands=result.signals.filter(x=>Array.isArray(x)&&x[0]==='consent');
   assert.equal(commands[0][0],'consent');
   assert.equal(commands[0][1],'default');
   assert.equal(result.consent.analytics_storage.update,['revoke','startup-revoke'].includes(scenario)?false:true);
   for(const type of ['ad_storage','ad_user_data','ad_personalization']) {
    assert.equal(result.consent[type].update,['analytics','revoke','startup-revoke'].includes(scenario)?false:true);
   }
   if(['all','returning','fallback'].includes(scenario) && !hits.some(url=>url.includes('googleads.g.doubleclick.net/pagead/viewthroughconversion/18471438772/'))) {
    parityFailures.push(`${scenario}: Ads view-through request missing (present on main-thread baseline)`);
   }
   console.log(scenario,JSON.stringify({destinations:result.tags.filter(t=>/^(GTM-|G-|AW-)/.test(t)),consent:result.consent,hits:hits.map(u=>new URL(u).host),scripts,errors}));
  }
  assert.deepEqual(failures.filter(f=>!hits.includes(f.url)),[]);
  assert.deepEqual(errors.filter(e=>!(scenario==='fallback'&&e==='Partytown script fallback')),[]);
  console.log('PASS consent/loading',scenario);
  await context.close();
 }
} finally {await browser.close();server.closeAllConnections();server.close();}
assert.deepEqual(parityFailures,[], 'Google Ads request parity must pass before enabling Partytown');
