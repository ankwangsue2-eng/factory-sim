#!/usr/bin/env node
/* 유리 안 실내(packs/inside-*.bin) 겹친 면의 칠을 1/255 씩만 옮겨 겹침 차례(index.html RULE26)를 갈라 놓음 — 세모·그림·실행 시간 그대로.
   쓰기: node tools/zfight_inside.cjs <zfight_check 결과 json 이 든 폴더> [--쓰기]   (층마다 json 하나. 같은 층의 멀리·가까이는 같은 칠로) */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),A=path.join(__dirname,'../lab/gpt/a26')
const H=fs.readFileSync(A+'/index.html','utf8'),R=new Function(H.slice(H.indexOf('const RULE26='),H.indexOf('/*끝 RULE26*/'))+';return RULE26')()
const dir=process.argv[2],write=process.argv.includes('--쓰기'),MM=R.STEP*640/2**24*1e3,leaf=n=>n.split(' › ').pop(),IN=/^실내 (\d+F) · (멀리|가까이)$/
const P=[],by=new Map(),pos=(cls,c,x)=>{const r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255;return /칠|낱개/.test(cls[0])?R.paint(r,g,b,/^Mesh/.test(cls[2])?0:x):cls[0]==='한색'?R.one(r,g,b):0}
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')))for(const r of Object.values(JSON.parse(fs.readFileSync(dir+'/'+f)))[0]){if(r.people)continue
 if(!r.ca.startsWith('#'+r.cc[0].toString(16).padStart(6,'0'))){[r.a,r.b]=[r.b,r.a];[r.ca,r.cb]=[r.cb,r.ca]}
 const s=[[r.a,r.ca],[r.b,r.cb]].map(([n,c],i)=>{const m=IN.exec(leaf(n)),x=+c.split('/')[1],cls=r.cls[i],col=r.cc[i];return {k:m&&cls[0]==='칠'?m[1]+'|'+col:0,col,cls,x,p:pos(cls,col,x),rk:R.rank(leaf(n))}})
 if(!s[0].k&&!s[1].k)continue;if(s[0].k===s[1].k)continue
 const p={f:f.slice(0,-5).normalize('NFC'),w:r.area*Math.max(.05,r.seen),l:r.lift,s};P.push(p);for(const e of s)if(e.k){let L=by.get(e.k);if(!L)by.set(e.k,L=[]);L.push(p)}}
const sep=p=>p.l+MM*(p.s[0].rk-p.s[1].rk)-p.s[0].p+p.s[1].p;for(const p of P)p.s0=sep(p)
const cost=p=>{const s=sep(p),A=Math.abs(p.l);return A>.256&&s*p.l<0?p.w*(4+4*A):Math.abs(s)<.06?p.w:Math.abs(s)<.09?p.w*.4:0},sum=()=>P.reduce((t,p)=>t+(Math.abs(sep(p))<.06?p.w:0),0),flip=()=>P.reduce((t,p)=>t+(Math.abs(p.l)>.256&&sep(p)*p.l<0?p.w:0),0)
console.log('짝',P.length,'번쩍',sum().toFixed(2),'뒤집힘',flip().toFixed(2));const now=new Map(),N=[];for(let r=-1;r<2;r++)for(let g=-1;g<2;g++)for(let b=-1;b<2;b++)N.push([r,g,b])
const set=(k,c)=>{for(const p of by.get(k))for(const e of p.s)if(e.k===k){e.p=pos(e.cls,c,e.x)}}
for(let t=0;t<6;t++){let n=0;for(const [k,L] of by){const c0=+k.split('|')[1],cur=now.get(k)??c0,C=()=>L.reduce((t,p)=>t+cost(p),0),v0=C();if(v0<.004)continue;let best=[v0-.002,cur];for(const [r,g,b] of N){const q=[(c0>>16)+r,(c0>>8&255)+g,(c0&255)+b];if(q.some(v=>v<0||v>255))continue;const c=q[0]*65536+q[1]*256+q[2];set(k,c);const v=C()+.0005*(Math.abs(r)+Math.abs(g)+Math.abs(b));if(v<best[0])best=[v,c]}set(k,best[1]);if(best[1]!==cur){now.set(k,best[1]);n++}}if(!n)break}
console.log('옮긴 칠',now.size,'뒤 번쩍',sum().toFixed(2),'뒤집힘',flip().toFixed(2));const F={};for(const [k,c] of now){const [f,o]=k.split('|');if(+o!==c)(F[f]??=new Map()).set(+o,c)}
for(const [f,m] of Object.entries(F))for(const s of ['','-far']){const file=`${A}/packs/inside-${f}${s}.bin`;if(!fs.existsSync(file))continue;const b=zlib.gunzipSync(fs.readFileSync(file)),V=b.readUInt32LE(4),c=32+(V*6+3&~3);let n=0;for(let i=c;i<c+V*3;i+=3){const v=m.get(b[i]*65536+b[i+1]*256+b[i+2]);if(v!==undefined){b[i]=v>>16;b[i+1]=v>>8&255;b[i+2]=v&255;n++}}console.log(f+s,'칠',m.size,'꼭짓점',n);if(write)fs.writeFileSync(file,zlib.gzipSync(b,{level:9}))}
