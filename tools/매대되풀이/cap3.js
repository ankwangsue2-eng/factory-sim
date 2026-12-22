const fs=require('fs');const [,,dir,out,key,...fl]=process.argv;
const idx=fs.readFileSync(dir+'/index.html','utf8').split('\n');
const tl=idx.find(l=>l.startsWith('!function(t,e){"object"==typeof exports'))||idx.find(l=>l.includes('.THREE={}'));
const mod={exports:{}};new Function('module','exports',tl.replace(/<\/?script[^>]*>/g,''))(mod,mod.exports);const THREE=mod.exports;
function stub(name='s'){const f=function(){};const p=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k in t&&k!=='name'&&k!=='length')return t[k];if(k==='length')return 0;if(k==='slice'||k==='filter'||k==='map'||k==='concat')return()=>[];if(k==='find')return()=>undefined;if(k==='forEach')return()=>{};return t[k]=stub(String(k))},set(t,k,v){t[k]=v;return true},apply(){return stub()},construct(){return stub()}});return p}


const {execSync}=require('child_process');
global.Image=function(){return {width:600,height:300,naturalWidth:600,naturalHeight:300,complete:true,decode:async()=>{}}};
const mkc=()=>{const ctx=new Proxy({},{get(t,k){if(k in t)return t[k];if(k==='getImageData'||k==='createImageData')return (x,y,w,h)=>({data:new Uint8ClampedArray(4*(w*h||1)),width:w,height:h});if(k==='measureText')return()=>({width:10});if(/^create/.test(String(k)))return()=>({addColorStop(){}});return()=>{}},set(t,k,v){t[k]=v;return true}});const c={width:1,height:1,getContext:()=>ctx,style:{}};ctx.canvas=c;return c};
const file=key==='1F'?'floor-1F':'market';
let s=fs.readFileSync(dir+`/packs/${file}.js`,'utf8');
const a=s.indexOf('const SURF="'),b=s.indexOf('const deck={"key":"');const A=Math.min(...[a,b].filter(x=>x>=0));
let body=s.slice(A);
const e=body.indexOf(' const api={');
const cut=body.slice(0,e)+`window.__out({goodsList:typeof goodsList!=='undefined'?goodsList:null,objects:typeof objects!=='undefined'?objects:null,emit,slots});throw Error('__cap')}\n;window.__run=fitOut;window.__deck=deck`;
const win={cinemaAssets18:new Proxy({},{get:()=>''}),sectionFloors12:[{plan197:{frontage:[]}}],THREE,addEventListener(){},innerWidth:390,innerHeight:844,devicePixelRatio:2};win.window=win;
let got=null;win.__out=g=>got=g;
const doc={createElement:()=>mkc(),addEventListener(){}};
const fetch=async u=>({json:async()=>JSON.parse(fs.readFileSync(dir+'/'+decodeURI(u)))});
new Function('window','globalThis','THREE','document','Image','fetch','R','performance','day','C','building','dirty',cut)(win,win,THREE,doc,global.Image,fetch,stub('R'),{now:()=>0},0,stub('C'),stub('b'),false);
win.__run(THREE,win.__deck,new THREE.Group(),stub('ex'),{},key==='B1'?{labels:{},anchors:{},tex:[]}:null).catch(e=>{if(e.message!=='__cap')console.log('ERR',e.stack.split('\n').slice(0,5).join('|').slice(0,600))}).then(()=>{
 if(!got){console.log('no');return}
 const sl=Object.entries(got.slots);
 const list=[],R={};
 for(const o of got.goodsList||[]){const v=o.v;if(!v?.상품)continue;const [x,y,fx,fy,w,d]=v.basis;
  const ps=[];for(const l of [3]){const z=got.emit(o,l);z.parts.forEach((p,ch)=>{if(!p||ch===2)return;
   for(let i=0;i<p.I.length;i+=6){const vs=new Set(p.I.slice(i,i+6));let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],ul=[9,9],uh=[-9,-9],m=0,c;
    for(const k of vs){const X=p.V[k*9],Z=p.V[k*9+1],Y=-p.V[k*9+2];const dx=X-x,dy=Y-y;const P=[-fy*dx+fx*dy,fx*dx+fy*dy,Z];for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],P[j]);hi[j]=Math.max(hi[j],P[j])}for(let j=0;j<2;j++){ul[j]=Math.min(ul[j],p.V[k*9+3+j]);uh[j]=Math.max(uh[j],p.V[k*9+3+j])}m=p.V[k*9+8];c=[p.V[k*9+5],p.V[k*9+6],p.V[k*9+7]]}
    let t=0;if(m===18||m===17){const U=(ul[0]+uh[0])*1024,W=(ul[1]+uh[1])*1024;t=(sl.find(([k,q])=>U>=q[0]&&U<=q[0]+q[2]&&W>=q[1]&&W<=q[1]+q[3])||['?'])[0]}
    if((hi[0]-lo[0]+1e-4)*(hi[2]-lo[2]+1e-4)+(hi[0]-lo[0]+1e-4)*(hi[1]-lo[1]+1e-4)>.0011)ps.push({b:0,e:0,sm:0,p:[0,1,2].map(j=>+((lo[j]+hi[j])/2).toFixed(4)),s:[0,1,2].map(j=>+(hi[j]-lo[j]).toFixed(4)),t,c:c.map(q=>Math.round(q*255))})}})}
  list.push({i:v.id,room:v.room,kind:v.kind,label:v.label,h:v.h,goods:v.상품,F:{x,y,c:-fy,s:fx,w,d}});R[v.id]=ps}
 fs.writeFileSync(out+`/f${key}.json`,JSON.stringify({list,R}));console.log(key,'진열',list.length,'조각',Object.values(R).reduce((a,b)=>a+b.length,0));process.exit()});
