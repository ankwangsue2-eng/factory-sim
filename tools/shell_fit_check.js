// 안팎 한 선 검사(브라우저 없음, 관문용 · 광수 12/25 14:52 "안이랑 바깥이랑 오차 없이").
//   node tools/shell_fit_check.js [-v]
// ① 층 바닥 높이 = 밖의 층 줄  ② 층 바닥판 선이 밖의 바깥·중정 곡선 위 0.25 m 마다 1 cm 안
// ③ 열린 층(8·9·10·14~17)의 난간 선 = 곡선, 열린 높이가 층고 안  ④ 층 모형이 공용 함수(fitLine26·COURT26_OPEN)를 씀
// 문·벽·유리까지 화면으로 재는 것은 tools/glass_fit_check.py.
const fs=require('fs'),vm=require('vm'),P=__dirname+'/../lab/gpt/a26/',v=process.argv.includes('-v')
const w={console,Math,JSON};w.window=w;vm.createContext(w)
const html=fs.readFileSync(P+'index.html','utf8'),line=html.split('\n').find(l=>l.startsWith('window.JYP_DATA='))
vm.runInContext(line.replace(/<\/script>.*/,''),w)
const B=fs.readFileSync(P+'packs/building.js','utf8'),C=fs.readFileSync(P+'packs/commons.js','utf8'),bad=[]
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('못 찾음: '+a);return s.slice(i,j)}
vm.runInContext(html.split('\n').find(l=>l.startsWith('window.ROOF17=')),w);vm.runInContext(cut(html,'window.ANS17=Object.freeze({','\n});')+'\n});',w)
vm.runInContext('(()=>{const D=JYP_DATA,LV=D.levels,RIM=D.rim,AR=D.arch;'+cut(B,'const OPEN26=window',',openCourt26=[];')+'})()',w)
vm.runInContext(cut(C,'const fitLine26=','window.fitLine26=fitLine26')+';window.fitLine26=fitLine26',w)
if(!/fitLine26\.floor\(data\)/.test(C))bad.push('commons.js 가 fitLine26.floor 를 안 부름')
if((C.match(/COURT26_OPEN\.glaze\(f\)/g)||[]).length!==1)bad.push('층 모형 중정 유리가 COURT26_OPEN.glaze 를 안 씀')
w.sectionFloors12=[]
const near=(R,x,y)=>{let e=9,q;for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(l<1e-12)continue
 const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)),d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);if(d<e){e=d;q=[dx,dy]}}return [e,q]}
let total=0
for(let f=1;f<=17;f++){
 vm.runInContext(fs.readFileSync(P+`packs/floor-${f}F.js`,'utf8').split('\n')[0],w)
 const d=w.sectionFloors12[f-1];if(!d){bad.push(f+'층 자료 없음');continue}
 if(Math.abs(d.h-w.JYP_DATA.levels[f-1])>1e-6||Math.abs(d.h+d.rise-w.JYP_DATA.levels[f])>1e-6)bad.push(`${f}층 높이 ${d.h}+${d.rise} ≠ 밖 ${w.JYP_DATA.levels[f-1]}~${w.JYP_DATA.levels[f]}`)
 if(!d.plate)continue
 w.fitLine26.floor(d)
 const out=[]
 for(const [side,ring] of [['바깥',w.JYP_DATA.outer],['중정',w.JYP_DATA.inner]]){
  let n=0,m=0,at
  for(const r of d.plate)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.02)continue
   for(let s=Math.min(.125,L/2);s<L;s+=.25){const x=a[0]+(b[0]-a[0])*s/L,y=a[1]+(b[1]-a[1])*s/L,[e,q]=near(ring,x,y)
    // 곡선과 나란하고 30 cm 안인 선만 = 겉을 따라가는 바닥 끝
    if(e>.3||Math.abs(q[0]*(b[1]-a[1])-q[1]*(b[0]-a[0]))/L/Math.hypot(...q)>.1)continue
    n++;if(e>m){m=e;at=[x.toFixed(1),y.toFixed(1)]}
    if(e>.01)bad.push(`${f}층 ${side} 바닥 끝 (${x.toFixed(1)}, ${y.toFixed(1)}) ${(e*100).toFixed(1)} cm`)}}
  total+=n;out.push(`${side} ${n}곳 최대 ${(m*100).toFixed(2)} cm`)}
 if(v)console.log(f+'층',out.join(' · '))
}
const O=w.COURT26_OPEN
for(const r of O.rows){if(r.hi>r.lo+4.2)bad.push(r.f+'층 열린 높이가 층고를 넘음')
 for(const p of O.rails(r.f).flat())if(near(w.JYP_DATA.inner,p[0],p[1])[0]>.001)bad.push(`${r.f}층 난간이 곡선 밖 (${p[0].toFixed(1)}, ${p[1].toFixed(1)})`)}
for(const b of bad.slice(0,v?999:12))console.log(' ',b)
console.log(`바닥 끝 ${total}곳 · 안팎 어긋남 ${bad.length}건`)
process.exit(bad.length?1:0)
