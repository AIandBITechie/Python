// Each worker serves a single run so variables, imports and files never carry over.
const base = new URL('vendor/',self.location.href).href;
const report = (kind,message)=>self.postMessage(JSON.stringify({kind,message}));
let py,run;
async function start(){
  importScripts(base+'pyodide.js');
  const [runtime,source]=await Promise.all([loadPyodide({indexURL:base}),fetch('trace.py').then(r=>{if(!r.ok)throw Error('Missing trace module');return r.text()})]);
  py=runtime;py.runPython(source);run=py.globals.get('exercise');
  report('ready',py.runPython('sys.version.split()[0]'));
}
self.onmessage=({data})=>{
  try{const result=JSON.parse(run(JSON.stringify(data)));self.postMessage(JSON.stringify({...result,kind:'done'}))}
  catch(err){report('fail',String(err).slice(-250))}
};
start().catch(err=>report('fail',String(err).slice(0,230)));

