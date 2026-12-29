// fast47.js 가 three r147 원래 함수와 한 비트도 안 다른지: node tools/fast47_check.cjs
const fs=require('fs'),vm=require('vm'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26')
const line=fs.readFileSync(A+'/index.html','utf8').split('\n').find(l=>l.startsWith('globalThis.GPU26='))
const load=fast=>{const c=vm.createContext({console,document:{},performance,WeakRef,setTimeout});c.self=c.window=c;vm.runInContext(line,c);if(fast)vm.runInContext(fs.readFileSync(A+'/packs/fast47.js','utf8'),c);return c}
const S=load(false),F=load(true);let bad=0,n=0,ms=[0,0];if(!F.Fast47?.on)throw Error('안 켜짐')
let s=7;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296
for(let k=0;k<400;k++){
 const v=3*Math.ceil(1+rnd()*(k%9?60:20000)),P=Float32Array.from({length:3*v},()=>k%7===3?0:(rnd()-.5)*(k%5?4:400)),I=k%3?null:Array.from({length:3*Math.ceil(rnd()*2*v)},()=>Math.floor(rnd()*v)),M=[rnd()*3,rnd()-1,rnd()*2,rnd()*300]
 const run=(c,j)=>{const T=c.THREE,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P),3));if(I)g.setIndex(I.slice());const t=performance.now()
  g.computeVertexNormals();g.translate(M[0],M[1],M[2]).scale(M[0],1.3,M[2]+.1).rotateY(M[1]).rotateX(M[3]);g.computeBoundingBox();g.computeBoundingSphere();g.computeVertexNormals();g.rotateZ(M[0])
  const u=new T.Vector3();let h=0;for(let i=0;i<v;i+=7){u.fromBufferAttribute(g.attributes.position,i);h+=u.x*3+u.y*5+u.z*7}
  ms[j]+=performance.now()-t;return [...g.attributes.position.array,...g.attributes.normal.array,...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray(),...g.boundingSphere.center.toArray(),g.boundingSphere.radius,h,g.attributes.normal.version,g.attributes.position.version]}
 const a=run(S,0),b=run(F,1);n+=a.length;if(a.length!==b.length)bad++;for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i])){bad++;if(bad<5)console.log('다름',k,i,a[i],b[i])}
}
console.log('견준 수',n,'다른 수',bad,'원래',Math.round(ms[0]),'ms 새것',Math.round(ms[1]),'ms');process.exitCode=bad?1:0
