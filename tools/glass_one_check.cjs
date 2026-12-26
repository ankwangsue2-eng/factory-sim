#!/usr/bin/env node
/* 유리 검사(브라우저 없음 · 광수 12/26 21:03): node tools/glass_one_check.cjs [-v]
   ① 유리는 한 가지: 색·투명도를 glass26.js(GLASS26) 밖에서 따로 정한 밝은 비치는 재질을 찾음(빛·그늘·그림·차·유리컵 제외)
   ② 중정 8·9·10·16층: 열린 구간이 통유리로 빈틈없이 이어지고, 비는 곳은 유리문뿐. 바닥부터 처마 밑까지. 안과 밖이 같은 함수
   ②가 어긋나면 끝값 1. ①은 '--모두' 를 붙이면 끝값에 넣음(전 층 맞추기가 끝나면 늘 넣기) */
const fs=require('fs'),vm=require('vm'),P=__dirname+'/../lab/gpt/a26/',v=process.argv.includes('-v'),all=process.argv.includes('--모두'),bad=[],left=[]
const w={console,Math,JSON};w.window=w;vm.createContext(w)
const html=fs.readFileSync(P+'index.html','utf8'),B=fs.readFileSync(P+'packs/building.js','utf8'),C=fs.readFileSync(P+'packs/commons.js','utf8')
vm.runInContext(html.split('\n').find(l=>l.startsWith('window.JYP_DATA=')).replace(/<\/script>.*/,''),w)
vm.runInContext(fs.readFileSync(P+'packs/glass26.js','utf8'),w)
const i=B.indexOf('const OPEN26=window'),j=B.indexOf(',openCourt26=[];',i)
vm.runInContext('(()=>{const D=JYP_DATA,LV=D.levels,RIM=D.rim,AR=D.arch;'+B.slice(i,j)+'})()',w)
const O=w.COURT26_OPEN,len=s=>s.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-s[i][0],p[1]-s[i][1]),0)
// 틀을 뺀 유리 세모의 가로 길이(아래 변)와 열린 구간의 길이를 견줌
for(const r of O.rows){
 const L=O.spans(r.f).reduce((a,s)=>a+len(s),0);let G=0,D=0,top=0
 for(const q of O.glaze(r.f)){let l=0;for(let i=0;i<q.glass.length;i+=18){const g=q.glass;if(q.door&&g[i+1]<r.lo+1)continue;l+=Math.hypot(g[i+3]-g[i],g[i+5]-g[i+2]);top=Math.max(top,g[i+7]-r.lo)}
  if(q.door)D+=l;G+=l}
 if(Math.abs(G-L)>.05)bad.push(`${r.f}층 중정: 열린 길이 ${L.toFixed(2)} m 가운데 유리 ${G.toFixed(2)} m`)
 if(top<r.hi-r.lo-.02)bad.push(`${r.f}층 유리 높이 ${top.toFixed(2)} m`)
 console.log(`${r.f}층 중정 통유리 ${G.toFixed(1)} / 열린 곳 ${L.toFixed(1)} m · 유리문 ${D.toFixed(1)} m · 높이 ${top.toFixed(2)} m`)
}
if(!/COURT26_OPEN\.glaze\(f\)/.test(C))bad.push('층 모형이 COURT26_OPEN.glaze 를 안 씀')
if(!/OPEN26\.glaze\(r\.f\)/.test(B))bad.push('바깥 모습이 OPEN26.glaze 를 안 씀')
const lum=h=>{const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);return w.GLASS26.is(...c)}
for(const f of [...fs.readdirSync(P+'packs').filter(f=>f.endsWith('.js')&&!/^(people|model-|still-|l5-|cars26|clip-|crew|r19-|glass26)/.test(f)).map(f=>'packs/'+f),'index.html'])
 fs.readFileSync(P+f,'utf8').split('\n').forEach((l,n)=>{if(l.length>60000)return
  for(const m of l.matchAll(/new T(?:HREE)?\.Mesh\w+Material\(\{([^{}]*)\}/g)){const o=+(m[1].match(/opacity:\s*(0?\.\d+)/)||[])[1],h=(m[1].match(/color:\s*(?:0x|['"]#)([0-9a-fA-F]{6})/)||[])[1];if(o>0&&o<.5&&!/map/.test(m[1])&&(h?lum(h):/vertexColors/.test(m[1])))left.push([f,n+1,h||'꼭짓점 색',o])}
  for(const m of l.matchAll(/mtl\(['"]#([0-9a-fA-F]{6})['"],\s*(\.\d+)\)/g))if(+m[2]<.5&&lum(m[1]))left.push([f,n+1,m[1],+m[2]])
  for(const m of l.matchAll(/['"]#([0-9a-fA-F]{6})['"],\s*(?:[\w.\-+*\/()]+),\s*(\.[0-4]\d*)\)/g))if(/\bbox\(|C\.box\(/.test(l)&&lum(m[1]))left.push([f,n+1,m[1],+m[2]])
 })
for(const b of bad)console.log(' ',b)
console.log(`중정 막힘 어긋남 ${bad.length}건 · 아직 따로 색을 정한 유리 ${left.length}곳`);if(v||all)for(const q of left)console.log('  ',q.join(' · '))
process.exit(bad.length||all&&left.length?1:0)
