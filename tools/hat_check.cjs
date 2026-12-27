#!/usr/bin/env node
/* 모자가 위에서 봐서 막혔나: node tools/hat_check.cjs — 화면에 진짜 쓰이는 '구운 옷본'과 그때그때 재단하는 것 둘 다. 머리 가운데 8.5 cm 안을 내려다봐 덮인 %와 꼭대기 높이. 95 % 아래면 끝값 1 */
const fs=require('fs'),vm=require('vm'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26/packs/')
const g={console:{log(){},warn(){},info(){}},atob:s=>Buffer.from(s,'base64').toString('binary'),location:{search:''},URLSearchParams,performance,TextDecoder,addEventListener(){},document:{addEventListener(){}}};g.window=g.globalThis=g.self=g;vm.createContext(g)
for(const f of ['wardrobe34','wardrobe34-catalog','wardrobe34-plan','wardrobe34-K','wardrobe34-K-fit','wardrobe34-M','wardrobe34-W','wardrobe34-view','wardrobe34-collections'])vm.runInContext(fs.readFileSync(P+f+'.js','utf8'),g,{filename:f})
const K=g.ANS_WEAR34_K,W=g.ANS_WARDROBE,B=W.baked42,memo=new Map
function dec(id){if(memo.has(id))return memo.get(id);const raw=Buffer.from(B.parts[id],'base64'),st=raw[0],mode=raw[1],n=raw.readUInt32LE(2),ref=raw.readUInt16LE(6),t=new Uint8Array(n);let p=8,j=0;const c=v=>{if(v===15){let d;do{d=raw[p++];v+=d}while(d===255)}return v}
 while(p<raw.length){const k=raw[p++],l=c(k>>4);t.set(raw.subarray(p,p+l),j);p+=l;j+=l;if(p===raw.length)break;const d=raw[p++]|raw[p++]<<8,e=j+4+c(k&15);while(j<e){t[j]=t[j-d];j++}}
 let u=t;if(mode){u=new Uint8Array(n);let x=0,k=0;for(let a=0;a<st;a++)for(let i=a;i<n;i+=st){const y=t[k++];u[i]=mode===2?(x+=y):y}}if(ref){const b=dec(ref-1);for(let i=0;i<n;i++)u[i]^=b[i]}memo.set(id,u);return u}
function cover(L){let hit=0,n=0,top=0;for(const [V]of L)for(let i=1;i<V.length;i+=3)top=Math.max(top,V[i])
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const x=a*.02,z=b*.02;if(Math.hypot(x,z)>.085)continue;n++;if(L.some(([V,I])=>{for(let i=0;i<I.length;i+=3){const A=I[i]*3,b=I[i+1]*3,C=I[i+2]*3,x0=V[A]-x,z0=V[A+2]-z,x1=V[b]-x,z1=V[b+2]-z,x2=V[C]-x,z2=V[C+2]-z,s=x0*z1-x1*z0,t=x1*z2-x2*z1,u=x2*z0-x0*z2;if((s>=0&&t>=0&&u>=0||s<=0&&t<=0&&u<=0)&&Math.abs(s+t+u)>1e-9)return true}return false}))hit++}return [Math.round(100*hit/n),+top.toFixed(3)]}
let bad=0;const say=(w,k,c)=>{const no=c[0]<95&&c[1]>1.6;if(no)bad++;console.log(no?'✗':'○',w,k,'덮임 '+c[0]+'%','꼭대기 '+c[1])}
for(const [id,o] of Object.entries(K.index))if(/Hat$/.test(id)||o?.desc?.형==='모자')say('재단',id,cover(W.shape(o.id||'k34_'+id,{seed:'a',나이:/Hat/.test(id)?30:7,계절:'여름',색:0x477d82,상태:'착용'}).parts.map(p=>[p.position,p.index])))
const seen=new Set;for(const k in B.rows){const q=JSON.parse(k),id=q[1];if(!(q[0]==='KH'||/_A\d+$/.test(id)))continue;const r=B.rows[k],key=id+r[1]+'/'+r[0];if(seen.has(key))continue;seen.add(key);const V=Array.from(new Int16Array(dec(r[1]).slice().buffer),v=>v/16000),c=cover([[V,new Uint16Array(dec(r[0]).slice().buffer)]]);if(c[1]>1.7)say('구운 것',k.slice(0,60),c)}
process.exit(bad?1:0)
