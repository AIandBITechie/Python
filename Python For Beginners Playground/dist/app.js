import {lessons,units,challenges,examples,quiz,lab} from './course.js';
import * as scene from './scene.js';
import * as engine from './runtime.js';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],main=$('main'),sidebar=$('aside'),modal=$('#modal');
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const rich=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>');
const ico=n=>'<i data-lucide="'+n+'" aria-hidden="true"></i>', icon=(action,name,label,attrs='')=>'<button class="icon" data-action="'+action+'" title="'+label+'" aria-label="'+label+'" '+attrs+'>'+ico(name)+'</button>';
const btn=(a,n,t,cl='')=>'<button class="btn '+cl+'" data-action="'+a+'">'+ico(n)+t+'</button>';
const link=(url,n,t,cl='')=>'<a class="btn '+cl+'" href="#'+url+'">'+ico(n)+t+'</a>';
const icons=()=>lucide.createIcons({attrs:{'aria-hidden':'true'}});
const pad=n=>String(n).padStart(2,'0');
let state={},storage=true;try{state=JSON.parse(localStorage.getItem('pyhub-v1')||'{}')||{}}catch{storage=false}
state={done:[],drafts:{},inputs:{},last:1,best:null,theme:'light',...state};
function save(){try{localStorage.setItem('pyhub-v1',JSON.stringify(state))}catch{if(storage)toast('Storage unavailable. Download your code before leaving.');storage=false}}
let timer,editor,item,route,steps=[],at=0,playTimer,busy=false,marked,dirty=false,loading='loading',version='',mode='output',lastResult=null,expanded=new Set(),lastFocus,changeLock=false;
const done=id=>state.done.includes(id),count=items=>items.filter(x=>done(x.id)).length;
function toast(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',3100)}
function theme(){document.documentElement.dataset.theme=state.theme;$('#theme').innerHTML=ico(state.theme==='dark'?'sun':'moon');$('#theme').title=state.theme==='dark'?'Use light theme':'Use dark theme';icons()}
$('#theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';save();theme()};
function dialog(title,body){
 pause();modal.innerHTML='<div class="row"><h2 id="dialogTitle">'+title+'</h2>'+icon('close','x','Close')+'</div>'+body;icons();if(!modal.open)modal.showModal()
}
const confirmAction=(title,txt,a,label)=>dialog(title,'<p>'+txt+'</p><div class="inline">'+btn('close','x','Cancel')+btn(a,'check',label,'primary')+'</div>');
function download(name,txt,type='text/plain'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([txt],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const searchBox=(id,label)=>'<label class="search">'+ico('search')+'<input type="search" id="'+id+'" aria-label="'+label+'" placeholder="'+label+'"></label>';
function outline(q=''){
 const query=q.trim().toLowerCase(),path=$('#path');
 const rows=units.map((unit,i)=>{
 const items=lessons.filter(x=>x.unit===i&&[unit,x.name,x.topic,x.intro].join(' ').toLowerCase().includes(query));
 if(!items.length)return '';
 const open=query||expanded.has(i);
 return '<section class="unit '+(open?'unfold':'')+'"><button data-action="unit-'+i+'" aria-expanded="'+!!open+'"><span class="badge">'+pad(i+1)+'</span>'+unit+ico(open?'chevron-up':'chevron-down')+'</button>'+(open?'<div class="unit-links">'+items.map(sideLink).join('')+'</div>':'')+'</section>'
 }).join('');
 path.innerHTML=rows||'<p class="quiet">No lessons found. Try “list” or “print”.</p>';icons()
}
function sideLink(x){const active=item?.id===x.id;
 return '<a href="#'+x.id+'" class="side-link '+(done(x.id)?'passed ':'')+(active?'active':'')+'" '+(active?'aria-current="page"':'')+'>'+ico(done(x.id)?'circle-check':active?'circle-dot':'circle')+(done(x.id)?'<span hidden>Completed </span>':'')+esc(x.name)+'</a>'}
function side(){
 const isChallenge=route==='challenge'||route==='quiz',group=isChallenge?challenges:lessons,total=count(group),pct=Math.round(100*total/group.length);
 const title=isChallenge?'Skill checks':route==='play'?'Try an example':'Learning path';
 sidebar.innerHTML='<div class="sidebar-heading"><h2>'+title+'</h2>'+icon('close-menu','x','Close menu','style="position:absolute;right:10px;top:22px"')+
 (route==='play'?'<p class="small space">Load these examples in the editor and change the values.</p>':'<div class="row progress-text"><span>'+total+' of '+group.length+(isChallenge?' challenges':' lessons')+'</span><b>'+pct+'%</b></div><div class="bar"><span style="width:'+pct+'%"></span></div>'+(isChallenge?'':searchBox('lesson-search','Search lessons')))+
 '</div><div id="path"></div><div class="byline"><div class="brand-dot">MR</div><div><b>Mohith Reddy</b><span>Data Analytics Hub</span></div></div>';
 $('[data-action="close-menu"]').classList.add('mobile-close');
 if(isChallenge)$('#path').innerHTML=challenges.map(sideLink).join('')+'<a class="side-link feature" href="#quiz">'+ico('brain')+'Python quiz</a>';
 else if(route==='play')$('#path').innerHTML=examples.map(([name,i])=>'<a class="side-link" href="#play" data-action="example-'+i+'">'+ico('file-code-2')+name+'</a>').join('')+'<button class="side-link feature" data-action="csv">'+ico('table-2')+'View orders.csv</button>';
 else{outline();$('#lesson-search').oninput=e=>outline(e.target.value)}
}
const footer=()=>'<footer><span>Built by Mohith Reddy · Data Analytics Hub</span><div class="inline"><a href="https://www.linkedin.com/newsletters/data-analytics-hub-7390678492868292609/" target="_blank" rel="noopener noreferrer">Newsletter ↗</a><a href="https://aiandbitechie.github.io/" target="_blank" rel="noopener noreferrer">Portfolio ↗</a><button data-action="about">How it works</button></div></footer>';
function heading(title,intro,crumb,actions=''){
 return '<div class="row"><div class="breadcrumb">'+icon('menu','panel-left','Open lesson menu')+'<span class="crumb-first">Python Playground</span><svg class="crumb-first" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 5 5-5 5" stroke="currentColor" fill="none"/></svg>'+esc(crumb)+'</div>'+actions+'</div><div class="intro"><h1>'+esc(title)+'</h1><p>'+rich(intro)+'</p></div>'
}
function codePanel(){return `<section class="panel" id="codePanel" aria-label="Python editor and output">
<div class="codearea"><div class="panelbar"><div class="filetab"><img src="${new URL('vendor/python-mark.svg',import.meta.url).href}" alt="">main.py</div><div class="bar-right">
${icon('reset','rotate-ccw','Reset code')}${icon('copy','copy','Copy code')}${icon('download','download','Download Python file')}${icon('expand-code','maximize-2','Expand editor')}</div></div>
<textarea id="code" aria-label="Python code"></textarea>
<div class="runbar"><span class="runtime"><i class="dot"></i>Loading Python</span><div class="inline"><span class="kbd"><kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'}</kbd><kbd>Enter</kbd></span>${btn('run','play','Run code','primary')}</div></div></div>
<div class="console"><div class="console-top"><div class="tabs"><button data-action="output" class="active">${ico('terminal')}Output</button><button data-action="input">Input</button></div>
<div class="inline"><span class="status"></span>${icon('clear','trash-2','Clear output')}</div></div>
<pre id="output" class="empty" aria-live="polite">Run your code to see the output here.</pre><textarea id="stdin" aria-label="Python input" hidden placeholder="One line per input() call"></textarea></div></section>`}
function visualPanel(){return `<section id="visual" class="panel" aria-label="Execution visualizer">
<div class="panelbar"><div class="scene-title">${ico('box')}3D visualizer <span id="live" class="tag live"><i class="dot"></i>Live</span></div><div class="bar-right">
${icon('left','rotate-ccw','Rotate left')}${icon('right','rotate-cw','Rotate right')}${icon('home','scan','Reset view')}${icon('expand-view','maximize-2','Expand 3D view')}</div></div>
<div class="stage" aria-label="Drag horizontally to turn the 3D model">
<span class="spark one">✦</span><span class="spark two">✦</span><span class="spark three">✦</span>
<div class="fallback"><svg viewBox="0 0 160 190" style="width:100%;height:100%" aria-hidden="true"><ellipse cx="78" cy="165" rx="74" ry="23" fill="#7c52ed"/><ellipse cx="78" cy="160" rx="74" ry="21" fill="#baa8ff"/><path d="M80 40V16" stroke="#6446e7" stroke-width="6"/><circle cx="80" cy="13" r="8" fill="#ffb63a"/><rect x="36" y="112" width="88" height="49" rx="19" fill="#8565f5"/><rect x="45" y="88" width="70" height="57" rx="21" fill="white"/><rect x="10" y="52" width="140" height="39" rx="16" fill="#7050e7"/><rect x="18" y="29" width="124" height="91" rx="30" fill="#dacfff"/><rect x="18" y="24" width="124" height="89" rx="30" fill="white"/><rect x="29" y="36" width="102" height="65" rx="22" fill="#211b49"/><path d="M58 59v12m44-12v12M73 78q7 8 14 0" fill="none" stroke="#80f5de" stroke-width="6" stroke-linecap="round"/></svg></div>
<div class="bubble"><b>Ready!</b></div></div>
<div class="player"><div class="play-controls">${icon('back','step-back','Previous step')}${icon('play','play','Play trace')}${icon('forward','step-forward','Next step')}<input aria-label="Execution step" type="range" min="0" max="0" value="0"><span class="counter">0 / 0</span><select aria-label="Playback speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
<div class="trace-note"><button class="tag" data-action="inspect">Preview</button><span>Run to follow each line.</span></div></div></section>`}
function nextDest(){
 const group=route==='challenge'?challenges:lessons;
 if(item.index+1<group.length)return [group[item.index+1].id,route==='lesson'?'Next lesson':'Next challenge'];
 return route==='lesson'?['challenge/1','Try challenges']:['quiz','Take the quiz']
}
function taskPanel(){
 const after=nextDest();
 return `<section class="task ${done(item.id)?'solved':''}"><div class="target">${ico('target')}</div><div class="task-content"><div class="task-head"><h2>Your turn</h2><span class="tag" id="check-status">${done(item.id)?'Completed':route==='lesson'?'Practice':'3 test cases'}</span></div><p>${rich(item.task)}</p>
 ${route==='challenge'?'<pre class="sample">'+esc(item.fn+'('+item.tests[0][0].map(x=>JSON.stringify(x)).join(', ')+') → '+JSON.stringify(item.tests[0][1]))+'</pre>':'<details><summary>Expected output</summary><pre>'+esc(item.goal)+'</pre></details>'}
 <div id="feedback" aria-live="polite"></div><div class="hint" hidden>${rich(item.hint)}</div>
 <div class="task-actions">${btn('hint','lightbulb','Hint','plain')}${btn('solution','code-xml','Solution','plain')}<a href="#${after[0]}" class="btn next">${after[1]}${ico('arrow-right')}</a></div></div></section>
 <details class="learnmore"><summary>${route==='lesson'?'How it works':'How checks work'}</summary><p>${rich(item.tip)}</p></details>`
}
function studio(){
 const group=route==='lesson'?lessons:challenges;
 const pager=route==='play'?btn('csv','table','orders.csv'):'<div class="pager"><span>'+(route==='lesson'?'Lesson ':'Challenge ')+pad(item.index+1)+' / '+group.length+'</span>'+icon('previous','chevron-left','Previous page',item.index?'':'disabled')+icon('next','chevron-right','Next page')+'</div>';
 main.innerHTML=heading(item.name,item.intro,route==='play'?'Free practice':route==='challenge'?'Challenges':units[item.unit],pager)+
 '<div class="studio">'+codePanel()+visualPanel()+'</div>'+(route==='play'?'<div class="file-help">'+btn('blank','file-plus','New script')+btn('samples','braces','Examples')+btn('csv','file-spreadsheet','Sample data')+'</div>':taskPanel())+footer();
 $('#stdin').value=state.inputs[item.id]??item.input??'';
 $('#stdin').oninput=()=>{state.inputs[item.id]=$('#stdin').value;save();stale()};
 const startText=state.drafts[item.id]??item.starter;
 $('#code').value=startText;
 editor=CodeMirror.fromTextArea($('#code'),{mode:'python',lineNumbers:true,indentUnit:4,tabSize:4,indentWithTabs:false,lineWrapping:true,autoCloseBrackets:true,matchBrackets:true,screenReaderLabel:'Python code',extraKeys:{'Ctrl-Enter':run,'Cmd-Enter':run,Tab:cm=>cm.somethingSelected()?cm.indentSelection('add'):cm.replaceSelection('    '),'Shift-Tab':cm=>cm.indentSelection('subtract'),Esc:()=>{if(!$('.full'))$('[data-action="run"]').focus()}}});
 editor.on('changes',()=>{if(changeLock)return;state.drafts[item.id]=editor.getValue();save();stale()});
 scene.attach($('.stage'));scene.show({output:item===lessons[0]&&startText===item.starter?'Hello, Python!':'Ready!',vars:[]},true);
 updateStatus();mode='output';setTab('output');controls();stepNote('Preview','Run code, then step through each line.');
 $('.play-controls input').oninput=e=>{pause();showStep(+e.target.value)};
 $('.play-controls select').onchange=()=>{if(playTimer)play()};
 if(item.input)setTab('input');
 if(route==='challenge')$('.task-actions').insertAdjacentHTML('beforeend',link('quiz','brain','Quiz','plain'));
 requestAnimationFrame(()=>editor?.refresh());
}
function updateStatus(){
 const el=$('.runtime');if(!el)return;el.className='runtime '+loading;
 el.innerHTML='<i class="dot"></i>'+esc(busy?'Running…':loading==='ready'?'Python '+version:loading==='offline'?'Run to retry':version?'Python '+version:'Loading Python');
 el.title=loading==='offline'?'Run again to retry loading Python.':'Python runs on this device.'
}
function setTab(t){mode=t;$('#output').hidden=t!=='output';$('#stdin').hidden=t!=='input';for(const b of all('.tabs button')){const selected=b.dataset.action===t;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',selected)}}
function mark(n,cl='active-line'){
 if(!editor)return;
 if(marked!=null){editor.removeLineClass(marked,'background','active-line');editor.removeLineClass(marked,'background','error-line');marked=null}
 if(n>0&&n<=editor.lineCount()){marked=n-1;editor.addLineClass(marked,'background',cl);editor.scrollIntoView({line:marked,ch:0},12)}
}
function pause(){clearInterval(playTimer);playTimer=null;const b=$('[data-action="play"]');if(b&&b.title!=='Play trace'){b.innerHTML=ico('play');b.title='Play trace';b.setAttribute('aria-label',b.title);icons()}scene.rest()}
function controls(){
 const r=$('.play-controls input');if(!r)return;
 const n=steps.length;r.disabled=n<2;r.max=Math.max(0,n-1);r.value=at;
 $('.counter').textContent=(n?at+1:0)+' / '+n;
 $('[data-action="back"]').disabled=!n||at===0;$('[data-action="forward"]').disabled=!n||at===n-1;
 $('[data-action="play"]').disabled=!n;$('[data-action="play"]').classList.add('play');
}
function stepNote(title,txt){const b=$('.trace-note button');b.textContent=title;b.disabled=!steps.length;b.title=steps.length?'Inspect this step':'';b.nextElementSibling.textContent=txt;b.nextElementSibling.title=txt}
function showStep(i){
 if(!steps[i])return;at=i;const f=steps[i];scene.show(f);mark(f.line,f.kind==='error'?'error-line':'active-line');
 const vars=f.vars||[],prev=steps[i-1],v=vars.findLast(x=>!prev?.vars.some(y=>y[0]===x[0]&&y[1]===x[1]));
 const printed=f.output&&f.output!==prev?.output;
 const msg=f.kind==='error'?f.type:(f.scope!=='main'?(f.scope+' · '):'')+(printed?'Printed '+f.output.trimEnd().split('\n').at(-1):v?v[0]+' = '+v[1]:editor.getLine(f.line-1)?.trim()||'Step');
 stepNote('Line '+f.line,(f.kind==='start'?'Before the first line':msg)+(lastResult?.truncated&&at===steps.length-1?' · final snapshot':''));
 controls();
}
function play(){
 if(!steps.length)return;pause();if(at>=steps.length-1)showStep(0);
 if(steps.length===1){scene.show(steps[0]);return}
 const b=$('[data-action="play"]');b.innerHTML=ico('pause');b.title='Pause trace';b.setAttribute('aria-label',b.title);icons();
 playTimer=setInterval(()=>{if(at+1<steps.length)showStep(at+1);if(at>=steps.length-1)pause()},680/Number($('.play-controls select').value))
}
function setRunning(b){
 busy=b;const key=$('[data-action="run"]');key.innerHTML=b?ico('square')+'Stop':ico('play')+'Run code';key.classList.toggle('stop',b);
 editor.setOption('readOnly',b);$('#stdin').disabled=b;updateStatus();icons()
}
function clearResult(){
 pause();mark();lastResult=null;steps=[];at=0;controls();$('#output').textContent='Run your code to see the output here.';$('#output').className='empty';$('.status').innerHTML='';if($('#feedback'))$('#feedback').innerHTML='';
 stepNote('Preview','Run to follow each line.');scene.show({output:'Ready!',vars:[]},true)
}
function stale(){if(lastResult||steps.length||!dirty){clearResult();dirty=true}}
function run(){
 if(busy){engine.cancel();setRunning(false);clearResult();setTab('output');$('#output').textContent='Stopped. Edit your code and run again.';return}
 if(!editor)return;
 const code=editor.getValue();
 clearResult();setTab('output');dirty=false;
 if(!code.trim()||code.length>30000){$('#output').textContent=!code.trim()?'Write some Python code first.':'Keep scripts under 30,000 characters.';return}
 setRunning(true);$('#output').textContent='Running your code…';stepNote('Running','Watching the Python interpreter…');
 engine.start({code,input:$('#stdin').value,goal:item.tests?undefined:item.goal,rule:item.rule,fn:item.fn,tests:item.tests})
}
const tips={SyntaxError:'Check the punctuation, quotes and colons.',NameError:'Check spelling and assign the name before using it.',IndentationError:'Indent the lines inside the block by four spaces.',TypeError:'Check the types of the values you combined.',ZeroDivisionError:'Check that the divisor is not zero.',IndexError:'The first index is 0. Check the length of the sequence.',KeyError:'Check the available dictionary keys.',ModuleNotFoundError:'This playground includes core Python and its bundled standard library.'};
function result(d){
 if(!busy||!editor)return;
 setRunning(false);setTab('output');lastResult=d;steps=d.frames;const error=d.error;
 const out=$('#output');out.className=error?'failure':d.out?'':'empty';
 out.textContent=(d.out||'')+(error?((d.out?'\n':'')+error.type+(error.line?' on line '+error.line:'')+' · '+error.message+'\n'+(tips[error.type]||'')):d.out?'':'Finished without output. Try print() to show a value.');
 if(error)steps.push({line:error.line||1,kind:'error',type:error.type,vars:steps.at(-1)?.vars||[],scope:'main'});
 $('.status').innerHTML=error?'<span class="failure">Needs a fix</span>':ico('circle-check')+'Ran successfully';
 if(steps.length===1&&!error)steps.unshift({line:steps[0].line,scope:'main',vars:[],output:'',kind:'start'});
 if(steps.length){
 showStep(error||matchMedia('(prefers-reduced-motion: reduce)').matches||steps.length>20?steps.length-1:0);
 if(!error&&at===0&&steps.length>1)play()
 }else{controls();stepNote('Done','No executable lines.')}
 if(!error&&d.checks.length&&$('#feedback')){
 const passed=d.checks.every(c=>c[0]);
 const block=$('#feedback');
 block.innerHTML=d.checks.map(([ok,label,target,got])=>'<div class="check-row"><span class="'+(ok?'success':'failure')+'">'+ico(ok?'circle-check':'circle-x')+'</span><span>'+esc(label)+(target!==undefined?' · expected '+esc(target)+' · got '+esc(got):'')+'</span></div>').join('')+(passed?'<b class="success">Nicely done. Checkpoint complete!</b>':'<p class="small">Compare your result with the task or open a hint.</p>');
 if(passed){if(!done(item.id)){state.done.push(item.id);save();const pos=sidebar.scrollTop;side();sidebar.scrollTop=pos}$('.task').classList.add('solved');$('#check-status').textContent='Completed';$('.next').classList.add('primary')}
 }
 if(d.diagnostic)out.textContent+='\n'+d.diagnostic;
 if(d.truncated)toast('Long trace • Showing the first 75 steps and the final snapshot.');
 icons()
}

function guide(){
 main.innerHTML=heading('Python reference','Search for a concept, read the example and open its lesson to run it.','Reference')+searchBox('guide','Search the reference')+'<section class="guide-grid"></section>'+footer();
 const fill=q=>{$('.guide-grid').innerHTML=lessons.filter(x=>[x.name,x.topic,x.intro,x.starter].join(' ').toLowerCase().includes(q.toLowerCase())).map(x=>'<article class="card"><span class="tag">'+esc(x.topic)+'</span><h3>'+esc(x.name)+'</h3><p>'+rich(x.intro)+'</p><pre>'+esc(x.starter)+'</pre>'+link(x.id,'arrow-up-right','Open lesson')+'</article>').join('')||'<p>No matches. Try “loop” or “input”.</p>';icons()};
 fill('');$('#guide').oninput=e=>fill(e.target.value)
}
function progress(){
 const next=lessons.find(x=>!done(x.id))||challenges.find(x=>!done(x.id));
 main.innerHTML=heading('My progress','Completed work and draft code are stored in this browser on this device.','Progress')+
 '<div class="stats">'+[[count(lessons)+' / 30','Lessons'],[count(challenges)+' / 8','Challenges'],[state.best===null?'—':state.best+' / 12','Best quiz score']].map(([a,b])=>'<div class="card"><b class="stat">'+a+'</b><p>'+b+'</p></div>').join('')+'</div><div class="card"><h2>Keep learning</h2>'+
 units.map((u,i)=>{const n=count(lessons.filter(l=>l.unit===i));return '<div style="width:100%"><div class="row"><a href="#lesson/'+(i*5+1)+'">'+u+'</a><b>'+n+'/5</b></div><div class="bar"><span style="width:'+20*n+'%"></span></div></div>'}).join('')+
 '<div class="inline">'+link(next?.id||'quiz','arrow-right',next?'Continue learning':'Try the quiz','primary')+link('quiz','brain','Quiz')+'</div></div>'+
 '<div class="card"><h2>On this device</h2><p>'+Object.keys(state.drafts).length+' saved drafts. '+(storage?'These stay here until you clear them or your browser data.':'Storage is blocked. Your work is temporary.')+'</p><div class="inline">'+btn('export','download','Export progress')+btn('wipe-drafts','file-x','Clear drafts')+btn('wipe-progress','rotate-ccw','Reset progress')+'</div></div>'+footer()
}
function quizPage(){
 main.innerHTML=heading('Python quiz','Answer all 12 questions to see your score and an explanation for each answer.','Challenges')+
 '<section class="card quiz"><div class="row"><h2>Knowledge check</h2><span class="tag" id="score">Best '+(state.best??'—')+' / 12</span></div><form>'+quiz.map(([q,answers],i)=>'<fieldset><legend>'+(i+1)+'. '+esc(q)+'</legend><div class="choices">'+answers.map((a,k)=>'<label><input type="radio" name="q'+i+'" value="'+k+'" required>'+esc(a)+'</label>').join('')+'</div><div class="feedback"></div></fieldset>').join('')+
 '<div class="row"><button class="btn primary" type="submit">Check answers</button><button type="button" data-action="clear-quiz">Clear answers</button></div><h3 id="summary" class="space" role="status"></h3></form></section>'+footer();
 const form=$('.quiz form');form.onchange=()=>{$('#summary').textContent='';all('.feedback').forEach(el=>el.innerHTML='')};
 form.onsubmit=e=>{e.preventDefault();const data=new FormData(form);let n=0;
 quiz.forEach((q,i)=>{const correct=String(q[2])===data.get('q'+i);if(correct)n++;all('.feedback')[i].innerHTML='<span class="'+(correct?'success':'failure')+'">'+(correct?'Correct. ':'Answer · '+esc(q[1][q[2]])+'. ')+esc(q[3])+'</span>'});
 state.best=Math.max(state.best??0,n);save();$('#score').textContent='Best '+state.best+' / 12';$('#summary').textContent=n+' / 12 correct. '+(n===12?'Excellent work!':'Review the explanations above and try again.');$('#summary').scrollIntoView({block:'nearest'})
 }
}
function closeMenu(){document.body.classList.remove('menu');$('#shade').hidden=true;if(lastFocus?.isConnected)lastFocus.focus();lastFocus=null}
function render(){
 if(editor){engine.cancel();busy=false;pause();scene.detach();editor.toTextArea();editor=null}
 closeMenu();modal.close();dirty=false;steps=[];lastResult=null;marked=null;at=0;
 let key=location.hash.slice(1)||'lesson/1';
 if(key==='learn')key='lesson/'+state.last;
 item=[...lessons,...challenges,lab].find(x=>x.id===key);
 if(!item&&!['progress','guide','quiz'].includes(key)){key='lesson/1';item=lessons[0]}
 route=key.split('/')[0];if(route==='lesson'){state.last=item.index+1;save()}
 expanded=new Set([item?.unit??Math.floor((state.last-1)/5)]);
 all('[data-route]').forEach(a=>{const active=a.dataset.route===(route==='quiz'?'challenge':route);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 side();if(item)studio();else if(route==='guide')guide();else if(route==='progress')progress();else quizPage();
 $('[data-action="menu"]').classList.add('mobile-menu');
 document.title=(item?.name||$('h1').textContent)+' · Python Playground';icons();window.scrollTo(0,0);sidebar.scrollTop=0;
 const active=sidebar.querySelector('.active');if(active&&active.offsetTop>sidebar.clientHeight-120)sidebar.scrollTop=Math.max(0,active.offsetTop-185);
 if(!storage)toast('Your browser has disabled local storage. Code is temporary.')
}
function replaceCode(code,input){
 if(busy)run();editor.setValue(code);editor.clearHistory();$('#stdin').value=input||'';state.inputs[item.id]=input||'';save();clearResult();setTab(input?'input':'output');closeMenu();editor.focus()
}
function toggleFull(panel){
 const node=$(panel),on=node.classList.toggle('full'),b=node.querySelector('[data-action^="expand"]');b.innerHTML=ico(on?'minimize-2':'maximize-2');b.title=on?'Exit enlarged view':panel==='#codePanel'?'Expand editor':'Expand 3D view';b.setAttribute('aria-label',b.title);icons();editor?.refresh()
}
const csv='id,status,amount\n1,paid,12\n2,pending,7\n3,paid,15\n';
const actions={
 'menu':()=>{lastFocus=document.activeElement;document.body.classList.add('menu');$('#shade').hidden=false;sidebar.querySelector('button').focus()},
 'close-menu':closeMenu,close:()=>modal.close(),run,
 output:()=>setTab('output'),input:()=>{setTab('input');$('#stdin').focus()},clear:()=>{if(!busy){clearResult();setTab('output')}},
 copy:async()=>{try{await navigator.clipboard.writeText(editor.getValue());toast('Code copied')}catch{editor.focus();editor.execCommand('selectAll');toast('Code selected. Use your copy shortcut.')}},download:()=>download('main.py',editor.getValue(),'text/x-python'),
 reset:()=>confirmAction('Reset this code?','Replace this draft and input with the starter example. Your completed checkpoints will stay saved.','do-reset','Reset code'),
 'do-reset':()=>{modal.close();replaceCode(item.starter,item.input);delete state.drafts[item.id];delete state.inputs[item.id];save()},
 'expand-code':()=>toggleFull('#codePanel'),'expand-view':()=>toggleFull('#visual'),left:()=>scene.turn(-1),right:()=>scene.turn(1),home:()=>scene.turn(0),
 back:()=>{pause();showStep(at-1)},forward:()=>{pause();showStep(at+1)},play:()=>playTimer?pause():play(),
 inspect:()=>{const f=steps[at];if(f)dialog('Step '+(at+1)+' · '+esc(f.scope),'<p>Line '+f.line+'</p><pre>'+esc(editor.getLine(f.line-1))+'</pre><h3>Values in this scope</h3><div class="vars space">'+f.vars.map(([k,v,t])=>'<b>'+esc(k)+'</b><div>'+esc(v)+' <span>'+esc(t)+'</span></div>').join('')+'</div><h3>Recent output</h3><pre>'+esc(f.output||'No output yet')+'</pre><p class="small">Up to 10 variables. Long values and output are shortened.</p>')},
 previous:()=>{if(item.index)location.hash=route+'/'+item.index},next:()=>location.hash=nextDest()[0],
 hint:()=>{const h=$('.hint');h.hidden=!h.hidden;$('[data-action="hint"]').innerHTML=ico('lightbulb')+(h.hidden?'Hint':'Hide hint');icons()},
 solution:()=>dialog('One possible solution','<p>Compare it with your code. Loading the example replaces this draft.</p><pre>'+esc(item.answer)+'</pre>'+btn('load','code','Load solution','primary')),
 load:()=>{modal.close();replaceCode(item.answer,item.input)},
 csv:()=>dialog('orders.csv','<p>Three fictional orders are included in each new run. Read them with <code>open("orders.csv")</code>.</p><pre>'+csv+'</pre>'+btn('savecsv','download','Download sample CSV','primary')),
 savecsv:()=>download('orders.csv',csv,'text/csv'),blank:()=>confirmAction('Start a fresh script?','This replaces your playground draft and input. Download your code first if you want to keep it.','do-blank','Start fresh'),
 'do-blank':()=>{modal.close();replaceCode('','')},
 samples:()=>dialog('Try an example','<div class="inline">'+examples.map(([n,i])=>btn('example-'+i,'code',n)).join('')+'</div>'),
 export:()=>download('python-progress.json',JSON.stringify({completed:state.done,bestQuiz:state.best,lastLesson:state.last},null,2),'application/json'),
 'wipe-drafts':()=>confirmAction('Clear all your drafts?','This clears locally saved code and input for all exercises. Your progress stays saved.','do-wipe','Clear drafts'),
 'do-wipe':()=>{state.drafts={};state.inputs={};save();render()},
 'wipe-progress':()=>confirmAction('Reset your progress?','Clear completed lessons, challenges and quiz score on this device. Drafts stay saved.','do-progress','Reset progress'),
 'do-progress':()=>{state.done=[];state.last=1;state.best=null;save();render()},
 'clear-quiz':()=>{$('.quiz form').reset();$('.quiz form').onchange();$('.quiz input').focus()},
 about:()=>dialog('About Python Playground','<p>Learn Python from scratch with Mohith Reddy and Data Analytics Hub. No account is needed.</p><p>Run code to see the robot speak your latest output. Up to three recent names appear on blocks. Select the line label for more values, or use the playback controls to follow the program. A line can run more than once. Long traces keep the first 75 steps and the final snapshot.</p><p>Python runs locally via Pyodide in a fresh worker for each run. This is a learning tool, not an isolation boundary. Only run code you understand. Do not enter secrets. Browser storage holds your progress, drafts and inputs. Use My progress to clear them.</p><p>Use Tab to indent inside the editor and Escape to move to Run. Ctrl or Command + Enter runs your script. A run stops after five seconds. Standard library support varies. No package installer or persistent files are provided.</p><a href="'+new URL("credits.html",import.meta.url).href+'" target="_blank" rel="noopener">Open-source credits ↗</a>')
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el){if(e.target.closest('aside a'))closeMenu();return}
 const a=el.dataset.action;e.preventDefault();
 if(a.startsWith('unit-')){const i=+a.split('-')[1];if($('#lesson-search').value)$('#lesson-search').value='';expanded.has(i)?expanded.delete(i):expanded.add(i);outline();sidebar.querySelector('[data-action="'+a+'"]').focus({preventScroll:true});return}
 if(a.startsWith('example-')){const i=+a.split('-')[1];confirmAction('Load this example?','This will replace the current practice script and its input.','sample-'+i,'Load example');return}
 if(a.startsWith('sample-')){modal.close();const x=lessons[+a.split('-')[1]];replaceCode(x.starter,x.input);return}
 actions[a]?.()
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){if($('.full'))toggleFull('#'+$('.full').id);else if(document.body.classList.contains('menu'))closeMenu()}
 if(e.key==='Tab'&&document.body.classList.contains('menu')){
 const nodes=[...sidebar.querySelectorAll('button,input,a')].filter(n=>n.offsetWidth);
 if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
 }
});
$('#shade').onclick=closeMenu;$('.skip').onclick=e=>{e.preventDefault();main.focus()};
window.addEventListener('hashchange',render);window.addEventListener('resize',()=>{if(innerWidth>1050&&document.body.classList.contains('menu'))closeMenu()});
theme();render();
engine.init({status(s,msg){loading=s;if(s==='ready')version=msg;updateStatus();if(s==='offline')toast('Python could not start. Run to retry.')},trace(f){if(busy&&item){scene.show(f);mark(f.line);stepNote('Line '+f.line,'Running…')}},result});

