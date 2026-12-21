const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const standalone=process.argv.includes('--offline');
const root=standalone?require('node:url').pathToFileURL(require('node:path').resolve('Python-Playground.html')).href:'http://127.0.0.1:8791/',results=[],errors=[],consoleIssues=[];
const record=(ok,label)=>{results.push([!!ok,label]);if(!ok){console.error('FAIL:',label);errors.push(label)}};
const expected=['Hello, Python!','River','12','Hello, Austin!','7','False','Sold out','Cool','False','Missing','red','[3, 5]','2','2','pen','pear\nlime','1\n2\n3','7','2\n1','1\n3\n4\n5','8','Hi, friend!','2\n10','[1, 4, 9, 16]',"['apple', 'fig', 'lime']",'5.0','0','id,status,amount','8','34'];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1390,height:910},reducedMotion:'reduce'});
 const {lessons,challenges,quiz}=await import('../dist/course.js');
 p.setDefaultTimeout(13000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))});p.on('console',m=>{if(m.type()==='error')consoleIssues.push(m.text().slice(0,190))});
 const loc=s=>p.locator(s),act=a=>loc('[data-action="'+a+'"]'),click=async a=>act(a).click(),txt=s=>loc(s).innerText(),page=async id=>{await p.goto(root+'#'+id);await p.waitForURL(root+'#'+id)},ready=async()=>{await loc('.runtime.ready').waitFor()},settled=async()=>{await loc('.status:not(:empty)').waitFor({timeout:26500});return (await loc('#output').textContent()).trimEnd()},go=async()=>{await click('run');return await settled()};
 const type=async code=>{await loc('.CodeMirror').click();await p.keyboard.press('ControlOrMeta+a');await p.keyboard.insertText(code)};
 const show=async name=>{await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:(standalone?'offline-':'')+name+'.png',fullPage:true})};
 try{
 if(standalone)await p.context().setOffline(true);
 await p.goto(root);await ready();record(await loc('canvas').count()===1,'WebGL scene initialized');
 for(const x of [...lessons,...challenges]){
   if(!p.url().endsWith('#'+x.id))await page(x.id);await p.getByRole('heading',{name:x.name,exact:true}).first().waitFor();
   const sample=await go();
   record(sample===(x.fn?'None':expected[x.index]),x.id+' sample → '+sample.slice(0,45));
   record(await loc('#feedback .failure').count()>=1,x.id+' starter not yet solved');
   record((await txt('.counter'))!=='0 / 0'&&await loc('.active-line').count()>=1,x.id+' execution trace');
   await click('hint');record(await loc('.hint').isVisible(),x.id+' hint');await click('hint');
   await click('solution');record((await txt('dialog pre')).trim()===x.answer.trim(),x.id+' solution');
   await click('load');const ans=await go();
   record((await txt('#check-status'))==='Completed',x.id+' checks passed → '+ans.slice(0,60));
   record((await loc('#feedback .check-row .success').count())===(x.fn?3:2),x.id+' all validators');
   if(!x.fn)record(ans===x.goal,x.id+' expected output');
   if(x.index===17&&!x.fn){await show('loop');await click('back');await click('inspect');record((await txt('dialog')).includes('total'),'inspect values');await click('close');await click('forward');await click('left');await click('right');await click('home');await click('expand-view');record(await loc('#visual.full').isVisible(),'enlarge visualization');await p.keyboard.press('Escape');record(!await loc('.full').count(),'exit enlarged visualization');await click('expand-code');record(await loc('#codePanel.full').isVisible(),'enlarge editor');await click('expand-code')}
   if(x.index===29&&!x.fn)await show('report');
   console.log(x.id,results.length,errors.length);
   await p.locator('.task-actions .next').click();
 }
 await p.locator('.quiz').waitFor();await loc('button[type="submit"]').click();record(!(await txt('#summary')),'quiz requires all answers');
 for(const [i,q] of quiz.entries())await loc('input[name=q'+i+'][value="'+q[2]+'"]').check();
 await loc('button[type=submit]').click();record((await txt('#summary')).includes('12 / 12'),'full quiz score');
 await loc('input[name=q0][value="0"]').check();await loc('button[type=submit]').click();record((await txt('#summary')).includes('11 / 12'),'one wrong answer');await click('clear-quiz');record(!await loc('.quiz input:checked').count(),'clear quiz');
 await page('progress');await loc('.stats').waitFor();await p.reload();await loc('.stats').waitFor();record((await txt('.stats')).includes('30 / 30')&&(await txt('.stats')).includes('8 / 8')&&(await txt('.stats')).includes('12 / 12'),'persistent checkpoints & best quiz score');
 const dl=async(a,name)=>{const request=p.waitForEvent('download');await click(a);const file=await request;record(file.suggestedFilename()===name&&fs.statSync(await file.path()).size>0,'download '+name)};
 await dl('export','python-progress.json');await page('guide');await loc('#guide').fill('zzxyz');record((await txt('.guide-grid')).includes('No matches'),'guide empty');await loc('#guide').fill('def ');record(await loc('.guide-grid .card').count()>=3,'guide search');await loc('.guide-grid a').first().click();await ready();
 await loc('#lesson-search').fill('nothingmatching');record((await txt('#path')).includes('No lessons'),'lesson search empty');await loc('#lesson-search').fill('while');await loc('#path a[href="#lesson/19"]').click();record(await p.url().endsWith('lesson/19'),'search navigation');
 await page('play');await ready();await click('samples');await loc('dialog [data-action="example-4"]').click();await click('sample-4');await loc('#stdin').fill('19');record((await go())==='20','custom stdin');await dl('download','main.py');await loc('.file-help [data-action=csv]').click();await dl('savecsv','orders.csv');await click('close');
 await type('print(21 * 2)');await p.keyboard.press('Control+Enter');record((await settled())==='42','keyboard shortcut');await click('clear');record((await txt('#output')).includes('Run your'),'output cleared');
 await click('reset');await loc('dialog button.btn').first().click();record(await go()==='42','cancel reset');
 await click('reset');await click('do-reset');record(await go()==='7','confirm reset');
 for(const [code,pattern] of [['print(1/0)','ZeroDivisionError'],['print("broken"','SyntaxError'],['print(unknown_name)','NameError'],['print(input())','EOFError'],['print("<img src=x>")','<img src=x>'],['print("x"*12500)','Limit'],['while True: pass','limit'],['print(3+4)','7']]){
  await type(code);const output=await go();record(output.toLowerCase().includes(pattern.toLowerCase()),'play check '+pattern+' → '+output.slice(0,40))
 }
 await type('while True:\n    pass');await click('run');await click('run');record((await txt('#output')).includes('Stopped'),'stop execution');
 await type('print("new run")');record(await go()==='new run','fresh worker after stop');
 await click('blank');await click('do-blank');await click('run');record((await txt('#output')).includes('Write some'),'empty editor');
 await page('progress');await click('wipe-drafts');await click('do-wipe');record((await txt('main')).includes('0 saved drafts'),'clear drafts');await click('wipe-progress');await loc('dialog button.icon').click();record((await txt('.stats')).includes('30 / 30'),'keep progress');await click('wipe-progress');await click('do-progress');record((await txt('.stats')).includes('0 / 30'),'clear progress');
 await page('lesson/1');await ready();await p.locator('#theme').click();await p.reload();await ready();record((await loc('html').getAttribute('data-theme'))==='dark','dark theme saved');await show('dark');await p.locator('#theme').click();
 for(const width of [320,390,768,1024,1280,1680]){
   await p.setViewportSize({width,height:875});
   for(const key of ['lesson/1','lesson/30','play','challenge/8','quiz','guide','progress']){
     await page(key);await loc('h1').waitFor();await p.waitForFunction(id=>{const s=document.querySelector('h1')?.innerText;return s===id},({'lesson/1':lessons[0].name,'lesson/30':lessons[29].name,play:'Playground','challenge/8':challenges[7].name,quiz:'Python quiz',guide:'Python reference',progress:'My progress'})[key]);
     const layout=await p.evaluate(()=>({overshoot:document.documentElement.scrollWidth-innerWidth,clipped:[...document.querySelectorAll('.panelbar,.task-actions,nav,.play-controls,.console-top,header,.runbar')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>x.className||x.tagName)}));
     record(layout.overshoot<=0&&!layout.clipped.length,key+' @'+width+' '+JSON.stringify(layout))
   }
 }
 await p.setViewportSize({width:390,height:844});await page('lesson/1');await click('menu');await loc('#path a[href="#lesson/2"]').click();await p.locator('#sidebar').waitFor({state:'hidden'});record(p.url().endsWith('lesson/2'),'phone lesson navigation');
 record(!consoleIssues.length,'console errors '+consoleIssues.join(' '));
 }catch(e){errors.push(String(e));console.error(String(e).slice(0,570));await show('failure').catch(()=>{})}
 finally{await b.close();fs.writeFileSync(standalone?'qa-offline.json':'qa.json',JSON.stringify({checks:results.length,results,errors,consoleIssues},null,2));console.log('TOTAL',results.length,'ERRORS',errors.length);if(errors.length)process.exitCode=1}
})()
