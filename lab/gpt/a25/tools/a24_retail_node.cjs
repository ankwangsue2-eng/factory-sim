// a24 A: 브라우저 없이 매장 진열 모듈을 node에서 돌려 오류·개수·삼각형을 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm')
const base=process.argv[2],floors=process.argv.slice(3)
const noop=()=>{}
const ctx2d=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:10})):k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):k==='createLinearGradient'||k==='createRadialGradient'?(()=>({addColorStop:noop})):typeof k==='string'&&/^[a-z]/.test(k)&&!['canvas','font','fillStyle','strokeStyle','lineWidth','globalAlpha','textAlign','textBaseline','letterSpacing'].includes(k)?noop:t[k],set:(t,k,v)=>{t[k]=v;return true}})
const canvas=()=>({width:1,height:1,getContext:()=>ctx2d,toDataURL:()=>'',style:{}})
const sandbox={console,Math,Date,JSON,Promise,setTimeout,clearTimeout,Float32Array,Uint8Array,Uint16Array,Uint32Array,Int32Array,Uint8ClampedArray,Int8Array,Int16Array,Float64Array,Map,Set,WeakMap,Array,Object,Number,String,Symbol,Error,
 document:{createElement:canvas,createElementNS:canvas},Image:class{constructor(){this.width=4;this.height=4}decode(){return Promise.resolve()}},navigator:{userAgent:'node'},
 self:null,window:null,devicePixelRatio:1,innerWidth:800,innerHeight:600,performance:{now:()=>Date.now()},requestAnimationFrame:noop}
sandbox.self=sandbox.window=sandbox.globalThis=sandbox
vm.createContext(sandbox)
const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),sandbox,{filename:f})
run('/home/claude/factory-sim/vendor/three.min.js')
run(base+'/packs/retail-kit.js');run(base+'/packs/retail-fashion.js')
sandbox.window.sectionFloors12=[]
const T=sandbox.THREE
for(const F of floors){
 run(base+`/packs/floor-${F}.js`)
 const f=parseInt(F),data=sandbox.window.sectionFloors12[f-1]
 const scene=new T.Scene(),C={THREE:T,scene,navBlocks:[]}
 const info={shops:0,fixtures:0}
 const env={f,h:0,zones:data.zones,cores:data.cores,edges:data.edges,doors:data.doors,field:noop,stamp:noop,ring:noop,pip:noop,at:noop,bounds:noop,fits:()=>true,info,retail20:true}
 let kit
 try{kit=sandbox.window.createFashion19(C,env);kit.install20(data.retail20)}catch(e){console.log(F,'INSTALL ERR',e.stack.split('\n').slice(0,4).join(' | '));continue}
 const st=info.schedule20,fails=st.failures.filter(x=>!/^.*(load|logo)/.test(String(x)))
 const res={floor:F,shops:st.shops.length,fixtures:st.fixtures,stock:st.stock,failures:fails.length,fail1:fails.slice(0,3)}
 const cam=new T.OrthographicCamera(-50,50,40,-40,.1,2000);scene.add(cam)
 for(const span of (process.env.SPANS||'6,12,20,40,90').split(',').map(Number)){
  cam.left=-span*1.33/2;cam.right=span*1.33/2;cam.top=span/2;cam.bottom=-span/2
  const [px,pz]=(process.env.AT||'300,-15').split(',').map(Number)
  cam.position.set(px+40,60,pz+40);cam.lookAt(px,0,pz);cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.updateMatrixWorld()
  try{kit.update([px,0,pz,0,1,span],cam)}catch(e){res['ERR'+span]=e.stack.split('\n').slice(0,3).join(' | ');continue}
  const r=kit.report;res['s'+span]=[r.triangles,r.calls,r.visible,r.lod.stock]
 }
 console.log(JSON.stringify(res))
}
