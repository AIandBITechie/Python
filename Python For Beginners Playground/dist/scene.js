import * as T from './vendor/three.js';
import {RoundedBoxGeometry} from './vendor/rounded.js';
let renderer,world,camera,robot,arm,head,blocks,view,canvas,pivot,labels,time0=0,frame,angle=0,zoom=1,moveId,drag,live=false,paused=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
function mesh(p,geo,color,x,y,z,props={}){
 const mat=new T.MeshStandardMaterial({color,roughness:.36,...props});
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m;
}
const box=(p,w,h,d,r,col,x,y,z,props)=>mesh(p,new RoundedBoxGeometry(w,h,d,4,r),col,x,y,z,props);
const ball=(p,r,col,x,y,z,props)=>mesh(p,new T.SphereGeometry(r,32,24),col,x,y,z,props);
const drum=(p,r,h,col,x,y,z,props)=>mesh(p,new T.CylinderGeometry(r,r,h,72),col,x,y,z,props);
const white=0xfafaff, grape=0x7543fa, violet=0x5131d3, night=0x141438,cyan=0x63fce9;
function shadow(p,x,y,z,w,h,opacity=.33){
 const c=document.createElement('canvas'); c.width=c.height=128;
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,'rgba(46,20,120,1)');gradient.addColorStop(1,'rgba(67,36,141,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,opacity,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);p.add(m);
}
function build(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});canvas=renderer.domElement;
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));world=new T.Scene();camera=new T.OrthographicCamera(-5,5,3,-3,.01,80);
 camera.position.set(0,4.5,16);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 world.add(new T.HemisphereLight(0xfffaff,0xad93fa,1.93));
 for(const [x,y,z,power,col] of [[-5,8,5,2.1,0xffffff],[4,3,-4,2.4,0xd3cdff],[3,0,4,.45,0xffeeee]]){
 const l=new T.DirectionalLight(col,power);l.position.set(x,y,z);world.add(l)}
 pivot=group(world,-1.58,-1.55,0);
 shadow(pivot,.1,-.32,0,5.3,4.2,.45);
 drum(pivot,1.65,.22,0x6a4ce2,0,-.1,0);drum(pivot,1.66,.13,0xb1a1ff,0,.06,0);
 drum(pivot,1.52,.09,0xd9cfff,0,.15,0);drum(pivot,1.34,.028,0x9483ee,0,.2,0);
 drum(pivot,1.29,.03,0xebe6ff,0,.218,0);
 shadow(pivot,0,.25,.1,2.8,2.1,.63);
 robot=group(pivot,0,.24,0);
 for(const s of [-1,1]){
  box(robot,.53,.35,.78,.16,violet,s*.385,.21,.05);
  box(robot,.54,.31,.77,.15,white,s*.385,.3,.09)
  drum(robot,.143,.33,night,s*.38,.53,0)
 }
 box(robot,1.25,1.13,.97,.37,white,0,1,0);
 box(robot,.77,.43,.11,.09,violet,0,1.03,.475);
 // Small code chevrons on the robot's chest
 for(const d of [-1,1])for(const s of [-1,1]){let strip=box(robot,.16,.048,.035,.018,white,d*.16,1.03+s*.057,.541);strip.rotation.z=-s*d*.76}
 drum(robot,.29,.4,night,0,1.52,0);
 for(const s of [-1,1]){
  const a=group(robot,s*.64,1.2,0);a.rotation.z=s*(s===1?1.05:.35);if(s===1)arm=a;
  ball(a,.208,violet,0,0,0);
  box(a,.34,.57,.36,.165,white,0,-.32,0);
  const fore=group(a,0,-.57,0);fore.rotation.z=s*(s===1?1.27:.2);
  ball(fore,.158,night,0,0,0);box(fore,.32,.425,.35,.15,grape,0,-.21,0);
  ball(fore,.19,white,0,-.46,0);ball(fore,.091,white,-s*.153,-.45,.105)
 }
 head=group(robot,0,2.24,0);
 box(head,2.14,1.58,1.55,.55,white,0,0,0);
 box(head,1.9,1.25,.6,.3,0x9f92f0,0,.02,.514);
 box(head,1.83,1.18,.61,.30,night,0,.023,.55,{roughness:.2,metalness:.3});
 for(const s of [-1,1]){
  let ear=drum(head,.395,.24,grape,s*1.065,-.05,0);ear.rotation.z=Math.PI/2;
  let cap=drum(head,.245,.25,0xb5a7ff,s*1.09,-.05,0);cap.rotation.z=Math.PI/2;
  box(head,.15,.33,.075,.07,cyan,s*.37,.1,.866,{emissive:0x2ac6ab,emissiveIntensity:.72});
  box(head,.19,.045,.032,.015,0xae88ff,s*.565,-.126,.842)
 }
 let smile=mesh(head,new T.TorusGeometry(.16,.026,12,30,Math.PI*.8),cyan,0,-.066,.863,{emissive:0x22caba});smile.rotation.z=Math.PI*1.1;
 drum(head,.044,.37,violet,0,.935,0);ball(head,.153,0xffb62f,0,1.14,0,{emissive:0xf29221,emissiveIntensity:.23});
 blocks=group(world,1.77,-.89,.05);
 [0x6e48ee,0x129c91,0xea8a41].forEach((color,i)=>{
  const p=group(blocks,(i-1)*1.34,0);box(p,1.21,.99,.94,.15,color,0,0,0);
  shadow(p,0,-.68,0,2,1.4,.49);box(p,1.12,.9,.055,.08,0xffffff,0,0,.46);
 });
}
function size(){
 if(!view?.isConnected||!renderer)return;
 const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);
 const viewport=Math.max(5,8.25*h/w);
 camera.left= -viewport*w/h/2;camera.right=-camera.left;camera.top=viewport/2;camera.bottom=-camera.top;camera.zoom=zoom;camera.updateProjectionMatrix();
 draw();
}
function draw(){
 if(!renderer||!view?.isConnected)return;
 pivot.rotation.y=angle+.29;
 blocks.rotation.y=angle*.4;
 renderer.render(world,camera);
 labels.forEach(({object,el})=>{const v=object.localToWorld(new T.Vector3(0,0,.52)).project(camera);el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%'});
}
function animate(t){
 if(!view?.isConnected||paused||reduced.matches||!renderer)return;
 const n=(t-time0)/1000;
 head.rotation.z=.038*Math.sin(n*1.8)-.062;head.rotation.y=.12+.14*Math.sin(n*1.15);
 arm.rotation.z=1.25+.18*Math.sin(n*4.9);
 robot.position.y=.25+.042*Math.sin(n*2.9);
 head.position.y=2.26+Math.max(0,1-n*1.7)*Math.sin(n*13)*.16;
 blocks.children.forEach((b,i)=>b.position.y=.075*Math.sin(n*2.7+i));
 draw();
 if(n<3.3)moveId=requestAnimationFrame(animate)
}
let observer;
export function attach(element){
 observer?.disconnect();view=element;angle=0;zoom=1;labels=[];paused=false;
 if(!renderer&&!live){live=true;try{build()}catch(e){renderer=null}}
 if(renderer){
   view.prepend(canvas);observer=new ResizeObserver(size);observer.observe(view);size()
 }else view.classList.add('flat');
 view.onpointerdown=e=>{if(e.target.closest('button'))return;drag={x:e.clientX,a:angle};view.setPointerCapture(e.pointerId)};
 view.onpointermove=e=>{if(drag)rotate(drag.a+(e.clientX-drag.x)/75)};
 view.onpointerup=view.onpointercancel=()=>drag=null;
}
export function rotate(a){angle=Math.max(-1.1,Math.min(1.1,a));if(renderer)draw();else view.style.setProperty('--spin',angle*32+'deg')}
export function turn(dir){if(!dir){angle=0;zoom=1;size()}rotate(angle+dir*.32)}
export function rest(){paused=true;cancelAnimationFrame(moveId)}
export function show(f,preview=false){
 if(!view?.isConnected)return;
 frame=f;view.querySelectorAll('.value-tag').forEach(n=>n.remove());labels=[];
 const vs=f?.vars||[], lines=f?.output?.trimEnd().split('\n')||[];
 const value=lines.at(-1)||'', last=vs.at(-1);
 const bubble=view.querySelector('.bubble'),txt=bubble.querySelector('b');
 let content=value||(last?last[0]+' = '+last[1]:preview?'Ready!':f?'Running…':'Ready!');
 if(f?.kind==='error')content=f.type;
 txt.textContent=content.length>48?content.slice(0,46)+'…':content;
 bubble.title=content; bubble.classList.toggle('compact',content.length>15);bubble.classList.toggle('tiny',content.length>24);
 const data=vs.slice(-3);
 view.classList.toggle('with-vars',Boolean(data.length));
 if(renderer)blocks.children.forEach(b=>b.visible=false);
 data.forEach(([name,v,type],i)=>{
  const el=document.createElement('div');el.className='value-tag';const title=document.createElement('strong'),text=document.createElement('span');
  title.textContent=name;text.textContent=v;el.title=name+' ('+type+') = '+v;el.append(title,text);view.append(el);
  if(renderer){const object=blocks.children[i];object.position.x=(i-(data.length-1)/2)*1.34;object.visible=true;labels.push({object,el})}
  else{el.style.left=(70+(i-(data.length-1)/2)*16)+'%';el.style.top='72%'}
 });
 if(renderer){cancelAnimationFrame(moveId);paused=false;time0=performance.now();draw();moveId=requestAnimationFrame(animate)}
}
export function detach(){observer?.disconnect();rest();view=null;labels=[]}

