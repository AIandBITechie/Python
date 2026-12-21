const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--enable-unsafe-swiftshader']});
try {const p=await b.newPage({viewport:{width:1390,height:940}}); const errors=[],remote=[];
p.on('pageerror',e=>errors.push(e.message.slice(0,210)));p.on("console",m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
p.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url().slice(0,120))});
p.setDefaultTimeout(12000);
const loc=s=>p.locator(s),act=a=>loc('[data-action="'+a+'"]').first(),click=a=>act(a).click(),value=()=>loc('.play-controls input').inputValue(),run=async()=>{await click('run');await loc('.status:not(:empty)').waitFor();return (await loc('#output').innerText()).trim()};
try{
await p.context().setOffline(true);
await p.goto(pathToFileURL(path.resolve("Python-Playground.html")).href);
await loc('.runtime.ready,.runtime.offline').first().waitFor();
console.log(await loc('.runtime').innerText(),await loc('.runtime').getAttribute("title"));
assert.equal(await loc('canvas').count(),1);
assert.equal(await run(),'Hello, Python!');
await loc('.counter').filter({hasText:'2 / 2'}).waitFor();
assert.equal(await loc('.bubble b').innerText(),'Hello, Python!');
await loc('.CodeMirror').click();await p.keyboard.press("ControlOrMeta+a");await p.keyboard.insertText('total = 0\nfor price in [6, 10, 2]:\n    total += price\n    print(total)');
await loc('.play-controls select').selectOption('.5');
assert.equal(await run(),'6\n16\n18');
await p.getByRole('button',{name:'Pause trace'}).click();
const paused=Number(await value());
await p.waitForTimeout(1500);assert.equal(Number(await value()),paused);
await click('forward');assert.equal(Number(await value()),paused+1);
await click('back');assert.equal(Number(await value()),paused);
await loc('.play-controls input').fill('2');
assert.match(await loc('.trace-note').innerText(),/total = 6/);
await click('inspect');assert.match(await loc('dialog').innerText(),/price/);await p.keyboard.press('Escape');
await loc('.play-controls select').selectOption('2');await click('play');
await p.getByRole('button',{name:'Play trace'}).waitFor();
assert.equal(await loc('.bubble b').innerText(),'18');
await p.reload();await loc('.runtime.ready').waitFor();
assert.equal(await run(),'6\n16\n18');
assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);console.log('PASS offline, WebGL, Python, loop values, pause, step, rewind, scrub, inspect, speed, final output, reload, no network');
}finally{console.log(errors.slice(0,3),remote.slice(0,3));console.log((await loc('body').innerText()).slice(-620))}
}finally{await b.close()}})().catch(e=>{console.error(String(e.stack).slice(0,510));process.exitCode=1})
