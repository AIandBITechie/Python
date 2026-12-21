let worker, pending, timer, ready=false, callbacks, last='', warmTimer;
export function init(cb){callbacks=cb;warm()}
function dispose(){clearTimeout(timer);clearTimeout(warmTimer);worker?.terminate();worker=null;ready=false}
function finish(result){pending=null;dispose();callbacks.result(result);warmTimer=setTimeout(warm,200)}
function failed(message){dispose();if(pending){pending=null;callbacks.result({error:{type:'Runtime',message},frames:[],out:'',checks:[]})}callbacks.status('offline',message)}
function warm(){
  if(worker)return;
  callbacks.status('loading','Loading Python');
  const w=worker=new Worker(new URL('worker.js',import.meta.url));
  timer=setTimeout(()=>failed('Python did not start. Check the local server or reload this page.'),30000);
  w.onerror=e=>{if(w===worker)failed(e.message||'Could not load Python.')};
  w.onmessage=e=>{
    if(w!==worker||typeof e.data!=='string')return;
    let d;try{d=JSON.parse(e.data)}catch{return}
    if(d.kind==='ready'){clearTimeout(timer);ready=true;last=d.message;callbacks.status('ready',last);if(pending)send()}
    if(d.kind==='trace'&&pending)callbacks.trace(d.frame);
    if(d.kind==='done'&&pending)finish(d);
    if(d.kind==='fail')failed('Python could not load. '+d.message);
  }
}
function send(){timer=setTimeout(()=>finish({error:{type:'Time limit',message:'Stopped after 5 seconds. Check the loop or try a smaller task.'},frames:[],out:'',checks:[]}),5000);worker.postMessage(pending)}
export function start(config){if(pending)return;pending=config;warm();if(ready)send()}
export function cancel(){if(pending){pending=null;dispose();warm()}}

