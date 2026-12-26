/* 거리 사람이 어디서 생기고 사라지나(화면 없이 8분): node tools/street_foot_check.cjs — 길 끝·정문 안·버스·택시 말고 다른 데서 생기거나 사라지거나 튀면 불합격 */
const fs=require('fs'),vm=require('vm'),A=require("path").join(__dirname,"../lab/gpt/a26/");const env={console,Math,Map,Set,performance,innerHeight:844};env.window=env.globalThis=env.self=env;vm.createContext(env)
vm.runInContext('var module,exports,define;'+fs.readFileSync(A+'B5/src/three.js','utf8'),env);const st=fs.readFileSync(A+'packs/street.js','utf8');vm.runInContext(st,env);vm.runInContext(fs.readFileSync(A+'packs/streetFoot.js','utf8'),env)
env.OUT=(a)=>console.log(a)
const OUT=(vm.runInContext(`(()=>{const S=ANSStreet;const key=Object.keys(S).join();const make=S.createStreet||S.create||S.sim||S.simulation;if(!make)return key;const sim=make.call(S,{seed:5});
 const D=new THREE.Group(),mesh=new THREE.Group(),ppl={batch:{mesh,loaded:1},make:(id,skin)=>({id,stature:1}),move(){},paint:()=>({calls:0,triangles:0})};
 const foot=StreetFoot.mount(D,sim,{people:ppl,skins:['a']}),fr=new THREE.Frustum(),seen=new Map(),born=[],dead=[],jump=[];let cross=0,max=0
 for(let i=0;i<30*60*8;i++){sim.step(1/30);foot.update(1/30,{intersectsSphere:()=>false},60,{x:300,z:80},0);const now=new Set(foot.living);max=Math.max(max,now.size)
  for(const p of now){const o=seen.get(p);if(!o){if(i>2)born.push([p.x,p.z,p.kind])}else{const d=Math.hypot(p.x-o[0],p.z-o[1]);if(d>.35)jump.push([+d.toFixed(2),p.kind,+p.x.toFixed(1),+p.z.toFixed(1)])}seen.set(p,[p.x,p.z])}
  for(const [p,o] of seen)if(!now.has(p)){dead.push([...o,p.kind]);seen.delete(p)}}
 const sum=L=>{const n={};for(const [x,z,k] of L){const e=x<192||x>423?'길 끝':z<34?'정문 안':/board|alight/.test(k)?'버스·택시':'길 한가운데 '+k+' '+x.toFixed(0)+','+z.toFixed(0);n[e]=(n[e]||0)+1}return n}
 return JSON.stringify({생김:sum(born),사라짐:sum(dead),튐:jump.length,튐예:jump.slice(0,6),가장많이:max,...foot.totals,보행자:sim.stats?.pedestrians},null,1)})()`,env))
console.log(OUT);const q=JSON.parse(OUT),bad=[q.생김,q.사라짐].flatMap(o=>Object.keys(o)).filter(k=>/한가운데/.test(k)).length+q.튐;console.log(bad?'불합격':'합격');process.exitCode=bad?1:0
