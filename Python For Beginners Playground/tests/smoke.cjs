const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1440,height:940}});p.on('pageerror',e=>console.log('error',e.message.slice(0,300)));p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,250))});
await p.goto("http://127.0.0.1:8791/");p.setDefaultTimeout(8000);
await p.locator('.ready,.offline').first().waitFor().catch(()=>{});
console.log((await p.locator('body').innerText()).slice(-780));await p.screenshot({path:'desktop.png'});
await p.getByText("Run code",{exact:true}).click();await p.locator('.status').filter({hasText:/Ran|fix/}).waitFor();console.log('run: ',await p.locator('#output').innerText());await p.getByText('Next lesson',{exact:true}).click();await p.locator('[data-action="run"]').click();await p.locator('.status').filter({hasText:/Ran|fix/}).waitFor();await p.locator('.counter').filter({hasText:'2 / 2'}).waitFor({timeout:3500}).catch(()=>{});await p.screenshot({path:'second.png'});console.log('output: ',await p.locator('#output').innerText());await p.setViewportSize({width:390,height:840});await p.screenshot({path:'mobile.png',fullPage:true})
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
