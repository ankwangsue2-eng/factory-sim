#!/usr/bin/env node
// 받침·매대와 그 위의 것(마네킹·상품·기계)이 같은 자리에 있는지 모든 층 자료로 셈 (광수 12/25: 받침만 옮겨지고 마네킹은 맨바닥에 남음)
// 쓰는 법: node tools/goods_anchor_check.js   끝 줄 "어긋남 N건", 0이 아니면 끝 코드 1
//  ㄱ 마네킹(mannequin26.js fitted): 받침 가운데에서 잰 자리가 받침 네모 안 · 층 좌표로 되돌아가지 않았는지
//  ㄴ 덧붙인 기계·상품 묶음(facility26.js layout): 같은 번호 가구와 자리 차 3 cm 안(계산대에 얹는 결제기는 계산대 네모 안)
//  ㄷ 10층 상품표(floor-10F.js ranges10): 가구 자리에서 읽는지 · 크기가 가구와 같은지
//  ㄹ 받침 위 물건(z0>0): 가운데가 어느 받침·탁자 네모 안
//  ㅁ 빈 받침·빈 매대: 전시 받침·매대인데 상품 자료가 하나도 없는 것
const fs=require('fs'),path=require('path'),P=path.join(__dirname,'../lab/gpt/a26/packs/'),read=f=>fs.readFileSync(P+f,'utf8')
function json(s,i){let d=0,q=false,j=i;for(;;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if((c==='}'||c===']')&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const pip=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
const shape=o=>{if(o.poly?.length>2)return Array.isArray(o.poly[0][0])?o.poly[0]:o.poly;if(o.box)return [[o.box[0],o.box[1]],[o.box[2],o.box[1]],[o.box[2],o.box[3]],[o.box[0],o.box[3]]];if(!Number.isFinite(o.x))return null;const c=Math.cos(o.a||0),s=Math.sin(o.a||0),w=(o.w||.4)/2,d=(o.d||.4)/2;return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[o.x+u*c-v*s,o.y+u*s+v*c])}
const mid=o=>{const p=shape(o);return p&&[(Math.min(...p.map(v=>v[0]))+Math.max(...p.map(v=>v[0])))/2,(Math.min(...p.map(v=>v[1]))+Math.max(...p.map(v=>v[1])))/2]}
let bad=0;const X=(...a)=>{bad++;console.log('  X',...a)},floors={}
for(let f=2;f<=10;f++){const w={sectionFloors12:[]};new Function('window',read(`floor-${f}F.js`).split('\n')[0])(w);const d=w.sectionFloors12[f-1];floors[f]=new Map(d['unit'+f].items.map(([i,q])=>[+i,q]));floors[f].unit=d['unit'+f]}
{const s=read('floor-1F.js'),D=json(s,s.indexOf('const deck={')+11),i=s.indexOf(" if(D.key==='1F'&&!D.eye1224"),j=s.indexOf(' const scene=new T.Group()',i);new Function('D','underground','with(Math){'+s.slice(i,j)+'\n}')(D,false);floors[1]=new Map(D.objs.map((o,i)=>[o.id??i,o]))}
{const s=read('market.js'),D=json(s,s.indexOf('const deck={')+11);floors[0]=new Map(D.objs.map((o,i)=>[o.id??i,o]))}
const W26={};new Function('window',read('shops26.js'))(W26);const S26=W26.Shops26   // 곡선 매장 배치(12/26): 화면이 쓰는 자리로
for(let f=1;f<=10;f++){const L=[...floors[f]],u=floors[f].unit;S26.apply(f+'F',L);floors[f]=new Map(L);floors[f].unit=u}
// ㄱ
{const s=read('mannequin26.js'),i=s.indexOf('const fitted={'),F=new Function('return '+s.slice(i+13,s.indexOf('\n}',i)+2))(),slot={};let n=0
 for(const f of [2,3,4,5,6])for(const [i,q] of floors[f])for(const v of q.상품||[])slot[v.slot]=[f,i,q]
 if(!/Q\.x=q\.x\+fit\[2\]/.test(s))X('마네킹 자리를 받침에서 계산하지 않음(mannequin26.js pair)')
 for(const [k,r] of Object.entries(F)){const g=slot[k];if(!g){X('받침 없는 마네킹',k);continue}n++;const q=g[2];if(q.shop26&&S26.at(g[0]+'F',g[1],1)){for(const m of [0,1]){const c=S26.at(g[0]+'F',g[1],m);if(!pip(c[0],c[1],shape(q)))X(`${g[0]}층 #${g[1]} ${q.label}: 마네킹 ${m}이 받침 밖`)}continue}if(Math.abs(r[2])>q.w/2-.05||Math.abs(r[3])>q.d/2-.05)X(`${g[0]}층 #${g[1]} ${q.label}: 마네킹 ${k}이 받침 밖`,r[2],r[3])}
 console.log('ㄱ 마네킹',n)}
// ㄴ
{const s=read('facility26.js'),L=json(s,s.indexOf('const layout={')+13);let n=0
 for(const f in L)for(const r of S26.fac(f==='0'?'B1':f+'F',L[f])||L[f]){if(!/Kit$|^addPOS$/.test(r[1]))continue;const o=floors[f]?.get(r[0]);if(!o)continue;const c=o.at26||(o.basis?[o.basis[0],o.basis[1]]:Number.isFinite(o.x)?[o.x,o.y]:mid(o));n++;const g=Math.hypot(c[0]-r[2],c[1]-r[3]);if(r[1]==='addPOS'?!pip(r[2],r[3],shape(o)):g>.03)X(`${f==='0'?'지하1':f}층 #${r[0]} ${r[1]} ↔ ${o.label}: ${g.toFixed(2)} m 어긋남`)}
 console.log('ㄴ 덧붙인 기계',n)}
// ㄷ
{const s=read('floor-10F.js'),R=json(s,s.indexOf('const ranges10=')+15);if(!/r\[3\]=\(b\[0\]\+b\[2\]\)\/2/.test(s))X('10층 상품표가 가구 자리를 안 읽음')
 for(const r of R){const o=floors[10].get(r[0]),b=o?.o26?[0,0,o.o26[0],o.o26[1]]:o?.box;if(o?.o26)r[5]=0;/* 곡선 가구로 옮긴 것은 제 크기(o26)로 견줌 */if(!b){X('10층 가구 없음 #'+r[0]);continue}const w=b[2]-b[0],d=b[3]-b[1],t=Math.abs(Math.sin(r[5]))>.7;if(Math.abs((t?d:w)-r[6])>.06||Math.abs((t?w:d)-r[7])>.06)X(`10층 #${r[0]} 상품 묶음과 가구 크기 다름`)}
 console.log('ㄷ 10층 상품',R.length)}
// ㄹ
{let n=0;for(const f in floors)for(const [i,o] of floors[f]){if(!(o.z0>.05&&o.z0<1.3)||/sign|hood|screen/.test(o.kind))continue;const c=mid(o);if(!c)continue;n++;if(![...floors[f]].some(([k,q])=>k!==i&&!(q.z0>.05)&&shape(q)&&(q.h??0)>=o.z0-.06&&pip(...c,shape(q))))X(`${f}층 #${i} ${o.label}: 밑에 받침 없음`)}
 console.log('ㄹ 받침 위 물건',n)}
// ㅁ
{let n=0;for(const f of [2,3,4,5])for(const [i,q] of floors[f]){if(!/^(stage|isle|win|flat)$/.test(q.kind))continue;n++;if(!(q.상품?.length))X(`${f}층 #${i} ${q.label}: 빈 받침·매대`);else if(/마네킹/.test(q.label)&&!q.상품.some(v=>v.갈래==='M'))X(`${f}층 #${i} ${q.label}: 마네킹이 없음`)}
 {const t=new Set(json(read('floor-10F.js'),read('floor-10F.js').indexOf('const ranges10=')+15).map(r=>r[0]));for(const [i,q] of floors[10])if(q.kind==='flat'||q.kind==='isle'){n++;if(!t.has(i)&&!/문구|아트박스|ARTBOX/.test(q.room))X(`10층 #${i} ${q.label}: 상품표에 없음`)}}
 console.log('ㅁ 받침·매대',n)}
console.log(`어긋남 ${bad}건`);process.exit(bad?1:0)
