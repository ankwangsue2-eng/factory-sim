#!/usr/bin/env node
/* 유리 검사(브라우저 없음 · 광수 12/26 21:03): node tools/glass_one_check.cjs [-v]
   ① 유리는 한 가지: 색·투명도를 glass26.js(GLASS26) 밖에서 따로 정한 밝은 비치는 재질을 찾음(빛·그늘·그림·차·유리컵 제외)
   ② 중정 8·9·10·14~17층: 열린 구간이 통유리로 빈틈없이 이어지고, 비는 곳은 유리문뿐. 바닥부터 처마 밑까지. 안과 밖이 같은 함수
   ③ 창살(12/27 "통일하지"): 전 층이 같은 칸(약 2.2 m)이고 위아래 층 창살이 5 mm 안에서 한 줄. 끝·문틀만 예외. 14·15·17층이 옛 창살을 따로 그리지 않음
   하나라도 있으면 끝값 1 */
const fs=require('fs'),vm=require('vm'),P=__dirname+'/../lab/gpt/a26/',v=process.argv.includes('-v'),bad=[],left=[]
const w={console,Math,JSON};w.window=w;vm.createContext(w)
const html=fs.readFileSync(P+'index.html','utf8'),B=fs.readFileSync(P+'packs/building.js','utf8'),C=fs.readFileSync(P+'packs/commons.js','utf8')
vm.runInContext(html.split('\n').find(l=>l.startsWith('window.JYP_DATA=')).replace(/<\/script>.*/,''),w)
vm.runInContext(fs.readFileSync(P+'packs/glass26.js','utf8'),w)
vm.runInContext(html.split('\n').find(l=>l.startsWith('window.ROOF17=')),w);{const a=html.indexOf('window.ANS17=Object.freeze({');vm.runInContext(html.slice(a,html.indexOf('\n});',a)+4),w)}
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
// 창살 자리: 칸 경계를 북쪽 가운데에서 잰 길이로
const N=[];for(const r of O.rows){const S=O.spans(r.f),ends=S.flatMap(s=>[s[0],s.at(-1)]),G=O.glaze(r.f),door=G.filter(q=>q.door);let grid=0
 for(const q of G){const g=q.glass,a=[g[0],-g[2]];if(ends.some(e=>Math.hypot(e[0]-a[0],e[1]-a[1])<.02)||door.some(d=>Math.hypot(d.x-a[0],d.y-a[1])<2.1))continue
  const k=O.along(a)/O.STEP;grid++;if(Math.abs(k-Math.round(k))*O.STEP>.005)bad.push(`${r.f}층 창살 (${a.map(v=>v.toFixed(2))})이 위아래 줄에서 벗어남`)}
 N.push(r.f+'층 '+grid)}
console.log(`창살 간격 ${O.STEP.toFixed(3)} m 한 줄:`,N.join(' · '))
if([8,9,10,14,15,16,17].some(f=>!O.has(f)))bad.push('중정 유리 층이 빠짐')
if(!/COURT26_OPEN\.glaze\(15\)/.test(fs.readFileSync(P+'packs/floor-15F.js','utf8')))bad.push('15층 모형이 COURT26_OPEN.glaze 를 안 씀')
if(/cw17|gl\|\|staffCourt/.test(B)||/type==='glass_court'\)box/.test(C))bad.push('14·15·17층 중정 창살을 따로 그림')
if(!/COURT26_OPEN\.glaze\(f\)/.test(C))bad.push('층 모형이 COURT26_OPEN.glaze 를 안 씀')
if(!/OPEN26\.glaze\(r\.f\)/.test(B))bad.push('바깥 모습이 OPEN26.glaze 를 안 씀')
const lum=h=>{const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);return w.GLASS26.is(...c)}
for(const f of [...fs.readdirSync(P+'packs').filter(f=>f.endsWith('.js')&&!/^(people|model-|still-|l5-|cars26|clip-|crew|r19-|glass26)/.test(f)).map(f=>'packs/'+f),'index.html'])
 fs.readFileSync(P+f,'utf8').split('\n').forEach((l,n)=>{if(l.length>60000)return
  for(const m of l.matchAll(/new T(?:HREE)?\.Mesh\w+Material\(\{([^{}]*)\}/g)){const o=+(m[1].match(/opacity:\s*(0?\.\d+)/)||[])[1],h=(m[1].match(/color:\s*(?:0x|['"]#)([0-9a-fA-F]{6})/)||[])[1];if(o>0&&o<.5&&!/map/.test(m[1])&&(h?lum(h):/vertexColors/.test(m[1])))left.push([f,n+1,h||'꼭짓점 색',o])}
  for(const m of l.matchAll(/mtl\(['"]#([0-9a-fA-F]{6})['"],\s*(\.\d+)\)/g))if(+m[2]<.5&&lum(m[1]))left.push([f,n+1,m[1],+m[2]])
  for(const m of l.matchAll(/\bbox\([^()]*['"]#([0-9a-fA-F]{6})['"],[^(),]*,\s*(\.[0-4]\d*)\)/g))if(lum(m[1]))left.push([f,n+1,m[1],+m[2]])
 })
// 건물 유리가 아니거나 다른 줄에서 유리 값으로 바뀌는 것(파일, 그 줄에 든 말, 까닭). 늘리지 말 것
const EXC=[['commons.js','CylinderGeometry(.04,H*.49','영사기 빛줄기'],['retail-kit.js','film:()=>','화물에 감은 포장 비닐'],['parking.js','2차 재작업 2단계','지하 유리: 아래 M.glass.onBeforeCompile 이 GLASS26 값으로 그림']]
const src={};for(let k=left.length;k--;){const [f,n]=left[k],L=(src[f]??=fs.readFileSync(P+f,'utf8').split('\n'))[n-1];if(EXC.some(e=>f.endsWith(e[0])&&L.includes(e[1])))left.splice(k,1)}
for(const b of bad)console.log(' ',b)
console.log(`유리 어긋남 ${bad.length+left.length}건 (중정 안 막힌 곳 ${bad.length} · 색을 따로 정한 유리 ${left.length})`);for(const q of left)console.log('  ',q.join(' · '))
process.exit(bad.length||left.length?1:0)
