import {MeshoptSimplifier as S} from './npm/node_modules/meshoptimizer/index.js';import fs from 'fs'
await S.ready;S.useExperimentalFeatures=true
const D=process.argv[2],J=JSON.parse(fs.readFileSync(D+'/j.json'))
for(const j of J){const rd=(n,A)=>{const b=fs.readFileSync(`${D}/${j.k}.${n}`);return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
 const I=rd('i',Uint32Array),P=rd('p',Float32Array),A=rd('a',Float32Array)
 const [r,e]=S.simplifyWithAttributes(I,P,3,A,j.na,j.w,null,j.tri*3,1,j.prune?['Prune']:[])
 console.log(j.k,I.length/3,'→',r.length/3,'오차',e.toFixed(4));fs.writeFileSync(`${D}/${j.k}.o`,Buffer.from(r.buffer,r.byteOffset,r.byteLength))}
