// Builds a private, self-contained review copy. Deploy dist/, not this larger file.
const fs=require('node:fs'),text=f=>fs.readFileSync('dist/'+f,'utf8'),data=f=>fs.readFileSync('dist/'+f).toString('base64');
const q=x=>JSON.stringify(x).replace(/<\/script/gi,'<\\/script');
let page=text('index.html').replace(/<meta http-equiv="Content-Security-Policy".*?>/,'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob: \'wasm-unsafe-eval\'; font-src data:; style-src \'unsafe-inline\'; img-src blob: data:; worker-src blob:; connect-src blob:; object-src \'none\'; form-action \'none\'; base-uri \'none\'">');
let css=text('vendor/codemirror.css')+text('style.css').replace(/url\((vendor\/[^)]+woff2)\)/g,(_,path)=>'url(data:font/woff2;base64,'+data(path)+')');
page=page.replace(/<link rel="icon"[\s\S]+?<\/head>/,()=>'<link rel="icon" href="data:image/svg+xml;base64,'+data('favicon.svg')+'"><style>'+css+'</style></head>').replace('src="favicon.svg"','src="data:image/svg+xml;base64,'+data('favicon.svg')+'"');
let js='(async()=>{const obj=(value,type="text/javascript")=>URL.createObjectURL(new Blob([value],{type}));const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)); const res={};\n';
const res={};
for(const file of ['pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']){
 const type=file.endsWith('.wasm')?'application/wasm':file.endsWith('.json')?'application/json':'application/zip';
 res[file]=[data('vendor/'+file),type];
}
res["trace.py"]=[data("trace.py"),"text/plain"];
const shim=`const assets=${JSON.stringify(res)};
self.fetch=async url=>{
 const name=String(url).split('/').pop();
 if(!Object.hasOwn(assets,name))throw new Error('Not bundled: '+name);
 const [s,type]=assets[name],raw=atob(s),bytes=new Uint8Array(raw.length);
 for(let j=0;j<bytes.length;j++)bytes[j]=raw.charCodeAt(j);
 return new Response(bytes,{headers:{'Content-Type':type}});
};
`;
const worker=text('worker.js').replace("new URL('vendor/',self.location.href).href","'https://offline.invalid/vendor/'").replace("importScripts(base+'pyodide.js');","");
js+='const workerURL=obj('+q([shim,text('vendor/pyodide.js'),text('vendor/pyodide.asm.js'),worker].join('\n;\n'))+');\n';
js+='const three=obj('+q(text('vendor/three.js'))+');\n';
js+='const rounded=obj('+q(text('vendor/rounded.js'))+'.replace("./three.js",three));\n';
js+='const scene=obj('+q(text('scene.js'))+'.replace("./vendor/three.js",three).replace("./vendor/rounded.js",rounded));\n';
js+='const engine=obj('+q(text('runtime.js').replace("new URL('worker.js',import.meta.url)","'worker.js'"))+'.replace("worker.js",workerURL));\n';
js+='const course=obj('+q(text('course.js'))+');\n';
const credits=text('credits.html').replace(/href="vendor\/(.*?)-LICENSE.txt"/g,'href="#$1"').replace('</html>',()=>fs.readdirSync('dist/vendor').filter(f=>f.endsWith('-LICENSE.txt')).map(f=>'<details id="'+f.split('-')[0]+'"><summary>'+f+'</summary><pre>'+text('vendor/'+f).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></details>').join('')+'</html>');
js+='const credits=obj('+q(credits)+',"text/html");\n';
js+='await import(obj('+q(text('app.js').replace("new URL('vendor/python-mark.svg',import.meta.url).href","'vendor/python-mark.svg'").replace('new URL("credits.html",import.meta.url).href','"credits.html"').replace('vendor/python-mark.svg','data:image/svg+xml;base64,'+data('vendor/python-mark.svg')))+'.replace("./course.js",course).replace("./scene.js",scene).replace("./runtime.js",engine).replace("credits.html",credits)));})();';
const lib=['codemirror.js','python.js','closebrackets.js','matchbrackets.js','lucide.min.js'].map(f=>'<script>'+text('vendor/'+f).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
page=page.replace('</body>',()=>lib+'<script>'+js+'</script></body>');
fs.writeFileSync('Python-Playground.html',page)

