const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--disable-webgl']});
 try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 const error=[];p.on('pageerror',e=>error.push(e.message.slice(0,160)));p.setDefaultTimeout(14000);
 const loc=s=>p.locator(s),click=a=>loc('[data-action="'+a+'"]:visible').first().tap();
 await p.goto('http://127.0.0.1:8791/');
 await loc('.runtime.ready').waitFor();await loc('.stage.flat .fallback').waitFor();
 await click('copy');await loc('#notice').filter({hasText:/Code selected|Code copied/}).waitFor();
 await loc('nav a[href="#play"]').tap();
 await loc('.file-help').waitFor();
 for (const [i,expect] of [[17,'7'],[3,'Hello, Austin!'],[4,'7'],[18,'2\n1'],[10,'red'],[20,'8'],[29,'34']]){
   await click('samples');await click('example-'+i);await click('sample-'+i);await click('run');await loc('.status:not(:empty)').waitFor();
   assert.equal((await loc('#output').innerText()).trim(),expect);assert.equal((await loc('.bubble b').innerText()).trim(),expect.split('\n').pop());
 }
 await click('about');const open=p.waitForEvent('popup');await loc('dialog a').tap();const credits=await open;
 await credits.locator('h2').last().waitFor();const urls=await credits.locator('a[href^="vendor/"]').evaluateAll(items=>items.map(x=>x.href));
 assert.equal(urls.length,8);
 for (const path of urls) { const license=await p.request.get(path); assert.ok(license.ok());assert.ok((await license.text()).length>500) }
 await credits.close();await p.keyboard.press('Escape');
 await loc('nav a[href="#learn"]').tap();await loc('h1').filter({hasText:'Hello, Python!'}).waitFor();
 await click('menu');await click('unit-3');await loc('aside a[href="#lesson/18"]').tap();
 await loc('h1').filter({hasText:'Running totals'}).waitFor();await click('previous');
 await loc('h1').filter({hasText:'Counting with range'}).waitFor();await click('menu');await p.keyboard.press('Escape');await loc('#sidebar').waitFor({state:'hidden'});
 assert.deepEqual(error,[]);console.log('PASS touch, WebGL fallback, copy feedback, all 7 examples, 8 license links, chapter menu, previous and Escape');
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,550));process.exitCode=1})
