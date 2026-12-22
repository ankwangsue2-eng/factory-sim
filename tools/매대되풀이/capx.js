const fs=require('fs');const [,,dir,out,...fl]=process.argv;
const idx=fs.readFileSync(dir+'/index.html','utf8').split('\n');
const tl=idx.find(l=>l.startsWith('!function(t,e){"object"==typeof exports'))||idx.find(l=>l.includes('.THREE={}'));
const mod={exports:{}};new Function('module','exports',tl.replace(/<\/?script[^>]*>/g,''))(mod,mod.exports);const THREE=mod.exports;
function stub(name='s'){const f=function(){};const p=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k in t&&k!=='name'&&k!=='length')return t[k];if(k==='length')return 0;if(k==='slice'||k==='filter'||k==='map'||k==='concat')return()=>[];if(k==='find')return()=>undefined;if(k==='forEach')return()=>{};return t[k]=stub(String(k))},set(t,k,v){t[k]=v;return true},apply(){return stub()},construct(){return stub()}});return p}
global.Image=function(){return {decode:()=>new Promise(()=>{}),complete:false}};
const doc=stub('document');global.document=doc;
for(const n of (fl.length?fl:[2,3,4,5,6,7,8,9,10,11,12,13]).map(Number)){
 let s=fs.readFileSync(dir+`/packs/floor-${n}F.js`,'utf8');
 const win={sectionFloors12:[],THREE,ANS8ProductArt:{},ANS9ProductArt:{},addEventListener(){},innerWidth:390,innerHeight:844,devicePixelRatio:2};win.window=win;
 const cap=`{window.__cap({solid,sets,items:p.items,bounds:U.bounds,tiles:typeof tiles!=='undefined'?tiles:null});throw Error('__cap')}`;
 if(s.includes('shop10=displayShop();')){s=s.replace('shop10=displayShop();',m=>m+cap).replace('U.artbox={catalog',m=>'window.__art=records;'+m)}else if(s.includes('const custom=makeContents();'))s=s.replace('const custom=makeContents();',m=>m+cap);
 else s=s.replace('function finalize(){',m=>m+cap);

 s=s.replace(/(?<!function )\b(recess\w*|hardware|wc8|wc9|familyBays|shell|finishRooms|lifeSafety|openings|galleryDoors|plates|rails|floorDetails|finishShell|galleries|details|entryLeaves|sectionView)\(\)/g,'void 0');
 s=s.replace(/ function build\(C,\{/,m=>' window.__build=build;'+m);
 let got=null;win.__cap=g=>got=g;
 win.Lounge24=function(){return {}};
 try{
  new Function('window','self','globalThis','THREE','document','Image','navigator','location','addEventListener',s)(win,win,win,THREE,doc,global.Image,{userAgent:''},{search:''},()=>{});
  const data=win.sectionFloors12[n-1];
  const C=stub('C');C.scene=new THREE.Group();C.groups=stub('g');C.scene.parent=null;C.retailReady20=Promise.resolve();C['unit'+n]=undefined;
  Object.defineProperty(C,'x',{value:1});
  const C2=new Proxy({groups:{slice:{children:[]},sliceLid:{children:[]}},scene:C.scene,retailReady20:Promise.resolve(),media20:[],doors:[],packed:[]},{get(t,k){if(k in t)return t[k];if(k==='unit'+n)return undefined;return C[k]},set(t,k,v){t[k]=v;return true}});
  win.__build(C2,{data,h:data.h,f:n,box(){},cyl(){},headroom:3});
 }catch(e){if(e.message!=='__cap')console.log(n,'ERR',e.stack.split('\n').slice(0,4).join('|').slice(0,500))}
 if(!got){console.log(n,'no cap');continue}

 for(const g of Object.values(got.sets))for(const k of ['pos','nor','col','map','idx'])if(!Array.isArray(g[k])&&g[k].slice){const a=g[k],n=a.length;const o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=a.at(i);g[k]=o}
 const items=new Map(got.items.map((e,i)=>Array.isArray(e)?e:[i,e]));
 const side={N:Math.PI,S:0,E:Math.PI/2,W:-Math.PI/2},F={};
 for(const [i,r] of items){const q=got.bounds[i];let x,y,a,w,d;
  if(q&&!Array.isArray(q)&&q.angle!=null)({x,y,angle:a,w,d}=q);
  else if(r.a!=null&&r.x!=null)({x,y,a,w,d}=r);
  else if(r.box){x=(r.box[0]+r.box[2])/2;y=(r.box[1]+r.box[3])/2;a=side[r.face||'S'];w=r.box[2]-r.box[0];d=r.box[3]-r.box[1];if(Math.abs(Math.sin(a))>.5)[w,d]=[d,w]}
  F[i]={x,y,c:Math.cos(a),s:Math.sin(a),w,d,a}}
 const T=Object.entries(got.tiles||{}).map(([k,v])=>[k,v]);
 const tileOf=(u,v,w,h)=>{const page=Math.floor(u/2)*2;const X=(u-page+w/2)*2048,Y=(1-v-h/2)*2048;const c=T.filter(([k,q])=>Array.isArray(q)&&X>=q[0]&&X<=q[0]+q[2]&&Y>=q[1]&&Y<=q[1]+q[3]);if(!c.length)return 'uv'+Math.round(u*50)+'_'+Math.round(v*50);return c.map(k=>k[0]).join('|')+(w*h*2048*2048<.55*c[0][1][2]*c[0][1][3]?'#'+[u,v,w,h].map(z=>z.toFixed(2)).join(','):'')};
 const R={};const row=i=>R[i]??=[];
 const loc=(i,X,Y)=>{const f=F[i],dx=X-f.x,dy=Y-f.y;return [dx*f.c+dy*f.s,dx*f.s-dy*f.c]};
 const V3=new THREE.Vector3();
 for(const o of got.solid){if(o.row==null||o.row<0||!items.has(o.row))continue;
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let k=0;k<8;k++){V3.set(k&1?.5:-.5,k&2?.5:-.5,k&4?.5:-.5).applyMatrix4(o.m);const q=[...loc(o.row,V3.x,-V3.z),V3.y];for(let m=0;m<3;m++){lo[m]=Math.min(lo[m],q[m]);hi[m]=Math.max(hi[m],q[m])}}
  row(o.row).push({b:o.band||0,e:o.edition||0,l:o.limit||0,sm:o.scaleMode||0,p:[0,1,2].map(m=>+((lo[m]+hi[m])/2).toFixed(4)),s:[0,1,2].map(m=>+(hi[m]-lo[m]).toFixed(4)),t:o.uv&&o.uv[2]?tileOf(...o.uv):0,c:o.rgba.slice(0,3).map(v=>Math.round(v*255))})}
 for(const [key,g] of Object.entries(got.sets))for(const q of g.parts){if(q.row==null||q.row<0||!items.has(q.row)||q.tile)continue;
  const step=q.len>120?Math.max(60,Math.ceil(q.len/900)*3):q.len;
  for(let a=q.start;a<q.start+q.len;a+=step){let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],ul=[9,9],uh=[-9,-9];
   for(let j=a;j<Math.min(a+step,q.start+q.len);j++){const v=g.idx[j];const P=[...loc(q.row,g.pos[v*3],-g.pos[v*3+2]),g.pos[v*3+1]];for(let m=0;m<3;m++){lo[m]=Math.min(lo[m],P[m]);hi[m]=Math.max(hi[m],P[m])}
    for(let m=0;m<2;m++){ul[m]=Math.min(ul[m],g.map[v*2+m]);uh[m]=Math.max(uh[m],g.map[v*2+m])}}
   const fx=g.col[g.idx[a]*4+3],tex=uh[0]-ul[0]>.0005&&!(fx>=5&&fx<=8)&&fx!==10;const vv=g.idx[a];
   row(q.row).push({b:q.band||0,e:q.edition||0,l:q.limit||0,sm:q.scaleMode||0,key,p:[0,1,2].map(m=>+((lo[m]+hi[m])/2).toFixed(4)),s:[0,1,2].map(m=>+(hi[m]-lo[m]).toFixed(4)),t:tex?tileOf(ul[0],ul[1],uh[0]-ul[0],uh[1]-ul[1]):0,c:[0,1,2].map(m=>Math.round(g.col[vv*4+m]*255)),fx:+(fx||0).toFixed(2)})}
 }
 for(const r of win.__art||[]){R[r.i]=[];for(const it of r.parts){if(it.type>=4&&it.type<=6)continue;const M=new THREE.Matrix4().fromArray(it.mat);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let k=0;k<8;k++){V3.set(k&1?.5:-.5,k&2?.5:-.5,k&4?.5:-.5).applyMatrix4(M);const q=[...loc(r.i,V3.x,-V3.z),V3.y];for(let m=0;m<3;m++){lo[m]=Math.min(lo[m],q[m]);hi[m]=Math.max(hi[m],q[m])}}
  R[r.i].push({b:0,e:0,l:0,sm:0,p:[0,1,2].map(m=>+((lo[m]+hi[m])/2).toFixed(4)),s:[0,1,2].map(m=>+(hi[m]-lo[m]).toFixed(4)),t:it.card?'card '+it.card:0,c:it.col.map(v=>Math.round(v*255)),sku:it.sku,main:it.main})}}
 const list=[...items].map(([i,r])=>({i,room:r.room,shop:r.shop,kind:r.kind,label:r.label,h:r.h,x:r.x,y:r.y,a:r.a,w:r.w,d:r.d,box:r.box,face:r.face,fv:r.fv,what:r.what,goods:r.상품,F:F[i],pr:null,n:(R[i]||[]).length}));
 fs.writeFileSync(out+`/f${n}.json`,JSON.stringify({list,R}));
 console.log(n,'items',list.length,'rows',Object.keys(R).length,'solid',got.solid.length,'sets',Object.entries(got.sets).map(([k,g])=>k+':'+g.parts.length).join(' '),'MB',(fs.statSync(out+`/f${n}.json`).size/1e6).toFixed(1));
}
