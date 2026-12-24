// AN'S R19.10  |   Retail merchandising • 1F to 6F
// All dimensions in m. Layout stays in PLAN coordinates (x, north).
// Product prototypes are shared across a floor. No sprite replaces a product.
;(function(){
'use strict'
const identities={"1_3": ["VALDREN", "#5B3F2A", "#A88B5E", "마름모 안 V"], "1_4": ["paleyne", "#B98A78", "#EAD3CC", "꽃잎 원 5개"], "1_5": ["ONYVÈRE", "#1F1F22", "#B8964E", "육각 보석"], "1_6": ["QUIVELLE", "#8C6F7A", "#EDE3E6", "손톱 모양 둥근 네모"], "1_9": ["FERNOLÉ", "#4F6A4A", "#F4F0E8", "잎사귀 하나"], "1_10": ["TALVÉO", "#3A4148", "#C9CCCF", "세로 막대 + 점"], "1_11": ["HALVIQUE", "#8E8A84", "#C9CCCF", "겹친 고리 2개"], "1_12": ["ORLAVIN", "#2B2D30", "#A88B5E", "아치 + 점"], "1_14": ["AN'S CAFÉ", "#F4F0E8", "#B89B6A", "AN'S 그대로"], "2_1": ["MAUVERIN", "#2E2A28", "#A88B5E", "이중 원"], "2_2": ["CASTELVÉ", "#4A3A2E", "#C2A878", "성문 모양 아치"], "2_4": ["LIORAND", "#1F2A33", "#D7C9A8", "물방울 하나"], "2_5": ["BRENZAIRE", "#3B3B3D", "#B9A27C", "세로 긴 마름모"], "2_6": ["OSTRÉVAL", "#5A2F2B", "#D8C4A4", "가로 긴 타원"], "2_7": ["VEXHOLM", "#22303A", "#A88B5E", "원 안 바늘 두 개"], "2_9": ["ISQUELLE", "#6B4F58", "#E6D8CF", "반원 겹침 두 개"], "3_1": ["CALIENNE", "#4A4440", "#D9CBB8", "큰 원 하나"], "3_2": ["OHRIN", "#6E6A63", "#E9E4DC", "가는 세로선 두 개"], "3_4": ["LISSANDE", "#8A6B5C", "#F0E4DA", "리본 없는 고리 하나"], "3_5": ["DUNELLE", "#3F4A52", "#D6D9DB", "모래 언덕 곡선"], "3_6": ["PIOLÉ", "#7B5E6A", "#EADFE3", "점 세 개 삼각"], "3_7": ["SOLEVANT", "#5B4636", "#E3D3C0", "하이힐 굽 모양 사선"], "3_9": ["SACQUELLE", "#3D3431", "#C7AE8A", "손잡이 반원 + 네모"], "3_10": ["오후뜰", "#6F5B45", "#F2EADF", "찻잔 반원"], "3_11": ["오후뜰 테라스", "#6F5B45", "#F2EADF", "찻잔 반원"], "4_1": ["LOOPSTAND", "#2B2D30", "#D9C9A3", "고리 모양 원 테"], "4_2": ["DAYKNOT", "#55636B", "#E6E9EA", "매듭 8자"], "4_4": ["KIRRO", "#3A3A3A", "#C9B27C", "번개 없는 사선 막대 두 개"], "4_5": ["RIPPLO", "#2F4157", "#D5DCE3", "물결 한 줄"], "4_6": ["HUSHMOB", "#4A4A46", "#DCD6C8", "말풍선 네모"], "4_7": ["MOLLÉA", "#9C7B7F", "#F1E6E6", "초승달"], "4_9": ["PLAINWAVE", "#7A7F6E", "#ECEDE5", "수평선 + 반원"], "5_1": ["HARTGROVE", "#2E3A36", "#B79E73", "나무 한 그루(삼각)"], "5_2": ["BRISTMORE", "#262B33", "#A88B5E", "V자 옷깃"], "5_4": ["FAIRLOFT", "#2F4A3A", "#E2D9C2", "깃발 삼각"], "5_5": ["GREENHALO", "#3E5A45", "#D6DCCB", "원 테(고리)"], "5_6": ["STRIDEK", "#33363A", "#C8A25E", "화살촉 사선"], "5_7": ["RIDGEHORN", "#4B4A3E", "#C7B48E", "산봉우리 두 개"], "5_9": ["KORVA", "#5A5560", "#E4E0E6", "동그라미 반쪽 겹침"], "5_10": ["하프라인 커피", "#3D4A44", "#E9E4D8", "원을 가로지른 선"], "5_11": ["하프라인 데크", "#3D4A44", "#E9E4D8", "원을 가로지른 선"], "6_1": ["뭉게토이", "#8FA3B8", "#F6E9C9", "구름 모양"], "6_2": ["도토리옷장", "#9A7454", "#F3E8D8", "도토리"], "6_6": ["말랑 플레이랩", "#C99A82", "#EEF0E4", "말랑한 별(끝이 둥근 별)"], "6_7": ["깡총발", "#B58C8C", "#F5EBE4", "토끼 귀 두 개"], "6_9": ["Puffin & Pip", "#5F7A8C", "#F1E4CF", "작은 새 동그라미"]}
Object.assign(identities,{"2_3":["VELRIQUE","#654032","#F4F0E8","서로 마주 보는 반원"],"2_8":["AUVRENN","#405460","#F4F0E8","비대칭 마름모"],"3_3":["LETHOIR","#795B44","#F4F0E8","고리와 사다리꼴"],"3_8":["NÉOLISSE","#8E6671","#F4F0E8","나뭇잎 두 장"],"4_3":["SELVORN","#354E69","#F4F0E8","바늘땀 사선"],"4_8":["WENFOLD","#55715B","#F4F0E8","접은 리본"],"5_3":["HEDMERE","#415566","#F4F0E8","능선 두 개"],"5_8":["TREKKORN","#53715A","#F4F0E8","산봉우리 세 개"],"6_3":["솜비숲","#A45B50","#F4F0E8","나무 한 그루"],"6_4":["다온뜰 패밀리 라운지","#397065","#F4F0E8","큰 원과 작은 원"],"6_8":["몽글자두","#865270","#F4F0E8","작은 자두 두 알"]})
const cream='#f6f0e5',linen='#e1d7c3',milk='#fffcf4',ink='#25262a',bronze='#af895a',brass='#d9b880',edge='#ab9172',coal='#383537',paper='#fff7e5',warm='#fff0c9',steel='#a8abb1',silver='#d0d5d8',walnut='#704b36',oak='#b98a60'
const {cos,sin,sqrt,abs,PI,max,min,round,floor,hypot,atan2}=Math, Q=PI*.5, t2=PI*2
const rot6=['6F_뭉게토이_간판','6F_도토리옷장_간판',0,0,0,'6F_말랑플레이랩_간판','6F_깡총발_간판',0,'6F_PuffinPip_간판']
const kids=['#9fbcba','#d39c7e','#a9ad78','#c39a9a','#d6ba7a','#6c8ba6','#dcbc9f']
const leisure=['#425750','#253244','#315d6b','#424244','#a58055','#8c4a41','#728574','#b8beb5']
const couture=['#753c42','#996b66','#c9b690','#41454d','#515a47','#ede0d1','#443c38','#998c8a']
const leather=['#593627','#b16b34','#212125','#7c2b32','#792e28','#3b5243','#b3a393','#eedeca']
const make=new Set(['lux','cos','jew','shop'])
window.createFashion19=function(C,env){
 const {f,h,zones,cores,edges,doors,field,stamp,ring,pip,at,bounds,fits,nearShow,keep,clearDoor,info}=env
 const T=C.THREE,kit=window.PRODKIT.create(T,{seed:1055+f}),K=window.P80_TABLES.cosme
 const site=new T.Group();site.name='AN’S • retail '+f+'F'
 const groups=[],fixtures=[],plans=[],atlas=[],arts=[],geometry=new Map(),materials=new Map(),pool=new Map(),colorCache=new Map(),labels=new Map()
 const report={floor:f,rooms:[],pairs:[],stock:{},rows:0,empty:0,overlap:0,repeat:0,skipped:[],lod:{},visible:0,triangles:0,calls:0}
 const color=v=>{if(!colorCache.has(v))colorCache.set(v,new T.Color(v).convertSRGBToLinear());return colorCache.get(v)}
 const hex=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString()
 const V=T.Vector3,M=T.Matrix4,vec=(x,y,z)=>new V(x,y,z)
 const base=()=>({p:[],n:[],i:[],c:[],t:[]})
 const transform=(x,y,z,w,d,t,a=0,p=0,r=0)=>new M().compose(vec(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(p,a,r,'YXZ')),vec(w,d,t))
 const geomDef={},support={}
 function form(name,builder){geomDef[name]=builder}
 // Intermediate geometry follows the silhouette and real colour breaks of the full model.
 function low197(name,{shell,box}){
  function ring(a,b,w,d,W=w,D=d,col=null,x=0,z=0){
   shell([[a,w,d,x,z],[b,W,D,x,z]],4,col,.5)
  }
  const band=(a,b,w,d,col)=>box(0,a,0,w,b-a,d,col)
  switch(name){
   case 'lip':band(0,.49,1,1,coal);band(.49,.718,.87,.87,brass);ring(.718,1,.64,.64,.42,.42);break
   case 'toner':ring(0,.78,1,1,.97,.97);band(.78,1,.58,.58,brass);break
   case 'cream':ring(0,.68,.93,.93,1,1);band(.68,1,1,1,milk);break
   case 'tube19':band(0,.19,.77,.8,brass);ring(.19,1,.8,.87,1,.16);break
   case 'pact':band(0,.28,1,1,coal);band(.28,.315,.82,.82);box(0,.075,-.357,.96,.861,.09,silver,.0,-.19);break
   case 'parfum':ring(0,.71,1,1,.95,.95);band(.71,.81,.29,.34,brass);band(.81,1,.567,.58,ink);break
   case 'dropper':ring(0,.68,1,1,.82,.82);band(.68,.82,.70,.70,brass);band(.82,1,.36,.36,cream);break
   case 'fold':ring(0,1,1,1,.966,.93);break
   case 'shirt':case 'dress':
    shell([[0,name==='dress'?.964:.721,name==='dress'?.94:.79],[.68,.78,.67],[.84,.936,.685],[.956,.26,.54]],4)
    box(0,.955,0,.056,.076,.125,steel)
    break
   case 'bag':case 'sack':
    ring(0,.694,1,.96,.897,.7);for(const s of [-1,1])box(.214*s,.675,.3,.053,.297,.054,walnut)
    box(0,.948,.30,.447,.049,.06,walnut);break
   case 'clutch':ring(0,1,1,1,.87,.74);box(0,.425,.485,.153,.17,.052,brass);break
   case 'shoe':ring(0,.164,1,1,1,1,cream)
    shell([[.164,.99,1],[.48,.9,.95,-.036],[.89,.43,.84,-.246]],4);break
   case 'heel':box(.171,.022,0,.615,.181,.78);box(-.214,.442,0,.626,.096,.67,null,0,0,-.87);box(-.36,0,0,.122,.74,.34,walnut);box(-.306,.673,0,.363,.26,.625);break
   case 'watch':box(0,0,0,.61,.185,1,ink);box(0,.184,0,.33,.585,.73,walnut);box(0,.156,.425,.77,.722,.125,brass);box(0,.217,.49,.65,.61,.068);break
   case 'bust':ring(0,.67,.58,.65,.996,.91);ring(.67,1,.996,.91,.45,.57);box(0,.26,.405,.14,.14,.15,brass);break
   case 'toycar':ring(.1,.603,1,.94,1,.95);ring(.603,.938,.79,.83,.51,.78,'#374958');for(let j of [-1,1])box(j*.294,.008,0,.24,.35,.99,coal);break
   case 'bear':
    ring(.023,.554,.66,.54,.76,.63);ring(.55,.912,.875,.62,.75,.63)
    for(const j of [-1,1]){box(.297*j,.792,0,.248,.194,.216);box(.291*j,.003,.185,.307,.256,.311)}
    box(0,.537,.332,.36,.155,.153,cream);break
   default:return false
  }
  return true
 }

 // Project the real prototype mesh once from the front, right and above. A mask
 // separates its tintable faces from labels, metal caps, soles, hangers etc.
 // Far stock remains one correctly scaled, individually positioned solid per item.
 let stockTex197=null,stockGeometry197=null
 const viewRes197=40
 function imprint197(name){
  const g=shape(name,0),v=g.attributes.position,paint=g.attributes.pigment19,col=g.attributes.color
  const indices=g.index?.array||null,count=indices?indices.length:v.count,S=viewRes197
  const images=[]
  if(!g.boundingBox)g.computeBoundingBox()
  const box=g.boundingBox,lo=box.min.toArray(),hi=box.max.toArray()
  for(const [u,w,k,flip] of [[0,1,2,1],[2,1,0,1],[0,2,1,-1]]){
   const depth=new Float32Array(S*S).fill(-1e6),tint=new Uint8Array(S*S),rgb=new Uint8Array(S*S*3)
   const x=new Float32Array(v.count),y=new Float32Array(v.count),z=new Float32Array(v.count)
   for(let n=0;n<v.count;n++){
    x[n]=S*(v.array[3*n+u]-lo[u])/(hi[u]-lo[u])
    y[n]=S*(v.array[3*n+w]-lo[w])/(hi[w]-lo[w]);if(flip<0)y[n]=S-y[n]
    z[n]=v.array[3*n+k]
   }
   for(let j=0;j<count;j+=3){
    const a=indices?indices[j]:j,b=indices?indices[j+1]:j+1,c=indices?indices[j+2]:j+2
    const dx=x[b]-x[a],dy=y[b]-y[a],ex=x[c]-x[a],ey=y[c]-y[a],det=dx*ey-dy*ex
    if(abs(det)<.0001)continue
    const ll=max(0,Math.ceil(min(x[a],x[b],x[c])-.5)),rr=min(S-1,floor(max(x[a],x[b],x[c])-.5)),bb=max(0,Math.ceil(min(y[a],y[b],y[c])-.5)),tt=min(S-1,floor(max(y[a],y[b],y[c])-.5))
    for(let t=bb;t<=tt;t++)for(let l=ll;l<=rr;l++){
     const X=l+.5-x[a],Y=t+.5-y[a],r=(X*ey-Y*ex)/det,s=(Y*dx-X*dy)/det
     if(r<-.0001||s<-.0001||r+s>1.0001)continue
     const p=l+t*S,d=z[a]+r*(z[b]-z[a])+s*(z[c]-z[a]);if(depth[p]>d)continue
     depth[p]=d;tint[p]=!paint||paint.array[a]>.5?2:1
     if(col)for(let k=0;k<3;k++)rgb[3*p+k]=round(255*col.array[3*a+k])
    }
   }
   images.push({rgb,tint})
  }
  return {images,lo,hi}
 }
 function bake197(){
  if(stockTex197)return
  const variants=new Map(),profiles=new Map(),S=viewRes197,U=S+4
  for(const g of groups)for(const i of g.list)if(i.stock){
   const k=i.name+':'+i.c.getHexString()
   if(!variants.has(k))variants.set(k,{name:i.name,id:variants.size,c:i.c})
   i.tile=variants.get(k).id
  }
  const W=1024,cols=floor(W/(3*U)),rows=max(1,Math.ceil(variants.size/cols)),H=rows*U
  const data=new Uint8Array(W*H*4)
  for(const {name,id,c} of variants.values()){
   if(!profiles.has(name))profiles.set(name,imprint197(name))
   const cc=c.toArray().map(v=>round(v*255))
   const {images}=profiles.get(name)
   for(let k=0;k<3;k++){
    const {rgb,tint}=images[k],x0=(id%cols*3+k)*U,y0=floor(id/cols)*U
    for(let t=0;t<U;t++)for(let l=0;l<U;l++){
     const p=min(S-1,max(0,l-2))+min(S-1,max(0,t-2))*S,q=(x0+l+(y0+t)*W)*4
     if(!tint[p])continue
     for(let j=0;j<3;j++)data[q+j]=tint[p]===2?cc[j]:rgb[3*p+j]
     data[q+3]=255
    }
   }
  }
  stockTex197=new T.DataTexture(data,W,H,T.RGBAFormat)
  stockTex197.userData={cols,H,W,U,S} // a24 D: 셰이더 숫자 먼저 보장(아래에서 멈춰도 NaN 0)
  stockTex197.minFilter=T.LinearMipmapLinearFilter;stockTex197.magFilter=T.LinearFilter
  stockTex197.generateMipmaps=true;stockTex197.needsUpdate=true
  // a24: 먼 상품 = 정밀 모양을 앞·옆·위에서 찍은 그림을 십자 판(앞·옆) + 윗판에 붙인 것(삼각형 6개, 양면).
  // 상자 12개보다 가볍고, 어느 방향·위에서 봐도 같은 실루엣·색.
  const P24=[],N24=[],U24=[],I24=[],L24=[]
  const quad=(pts,nrm,t,side,top)=>{const o=P24.length/3
   for(const [x,y,z] of pts){P24.push(x,y,z);N24.push(...nrm);L24.push(side?-1:top?2.5+x:.5+x)
    U24.push((t*U+2.5+(S-1)*(.5+(side?z:x)))/W,(2.5+(S-1)*(top?.5-z:y))/H)}
   I24.push(o,o+1,o+2,o,o+2,o+3)}
  quad([[-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0]],[0,0,1],0,false,false)
  quad([[0,0,.5],[0,0,-.5],[0,1,-.5],[0,1,.5]],[1,0,0],1,true,false)
  quad([[-.5,.98,.5],[.5,.98,.5],[.5,.98,-.5],[-.5,.98,-.5]],[0,1,0],2,false,true)
  const geo=stockGeometry197=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P24,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N24,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U24,2));geo.setAttribute('aLoc24',new T.Float32BufferAttribute(L24,1));geo.setIndex(I24)
  // The prototype bounds are reused in local space to avoid changing the
  // dimensions of small items such as the heel of a shoe or a jacket sleeve.
  for(const g of groups)for(const i of g.list)if(i.stock){
   const pr24=profiles.get(i.name);if(!pr24||i.tile==null)continue
   const {lo:l,hi:r}=pr24
   i.imprint={m:i.m.clone().multiply(transform((l[0]+r[0])*.5,l[1],(l[2]+r[2])*.5,r[0]-l[0],r[1]-l[1],r[2]-l[2])),c:color('#ffffff'),slot:i.tile}
  }
  stockTex197.userData={cols,H,W,U,S}
  runs24()
  report.imprint197={swatches:variants.size,prototypes:profiles.size,width:W,height:H,angles:['front','side','top']}
 }
 // a24 D: 선반 칸마다 한 장 — 같은 집기·같은 선반 높이·같은 앞줄에 놓인 상품(모양·색 달라도)을 판 한 장으로 묶음.
 // 판의 칸 표(runTex24: 칸마다 시작·폭·그림 번호·높이·깊이)를 보고 조각마다 그 칸 상품의 원래 사진(앞·옆·위)을 그대로 그림.
 // 상품 개수·색·실루엣·틈 그대로(빈 곳은 버림), 삼각형만 상품 수 × 6 → 줄 수 × 6.
 let runTex24=null
 const CELL24=16,PER24=32
 function runs24(){
  const e0=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),t=new T.Vector3()
  const all=[]
  for(const g of groups){
   const by=new Map()
   for(const i of g.list){
    if(!i.stock||!i.imprint)continue
    const m=i.imprint.m.elements
    e0.set(m[0],m[1],m[2]);e1.set(m[4],m[5],m[6]);e2.set(m[8],m[9],m[10])
    const w=e0.length(),h=e1.length(),d=e2.length();if(w<1e-4||h<1e-4||d<1e-4)continue
    const ex=e0.clone().divideScalar(w),ey=e1.clone().divideScalar(h),ez=e2.clone().divideScalar(d)
    if(Math.abs(ex.dot(ey))>.02||Math.abs(ey.y)<.999)continue /* 기운 상품은 따로 */
    t.set(m[12],m[13],m[14])
    // 앞 방향은 15° 단위로 묶고, 같은 선반 높이(2 cm)·같은 앞뒤 줄(6 cm)
    const yaw=atan2(ex.z,ex.x),ya=Math.round(yaw/(PI/12))
    const key=ya+','+Math.round(t.y*50)
    if(!by.has(key))by.set(key,{list:[]})
    by.get(key).list.push({i,w,h,d,t:t.clone(),ex,ez,yaw})
   }
   for(const {list} of by.values()){
    const ref=list[0],X=ref.ex,Z=ref.ez
    for(const q of list){q.u=q.t.dot(X);q.v=q.t.dot(Z)}
    // 앞뒤 줄 나누기
    list.sort((a,b)=>a.v-b.v)
    const rows=[];for(const q of list){const r=rows[rows.length-1];if(r&&Math.abs(q.v-r.v0)<.06)r.items.push(q);else rows.push({v0:q.v,items:[q]})}
    for(const r of rows){
     r.items.sort((a,b)=>a.u-b.u)
     let cur=[]
     const close=()=>{if(cur.length>=2)all.push({X,Z,yaw:ref.yaw,items:cur});cur=[]}
     for(const q of r.items){
      const last=cur[cur.length-1]
      if(last&&(q.u-q.w/2-(last.u+last.w/2)>.25||cur.length>=CELL24))close()
      cur.push(q)
     }
     close()
    }
   }
  }
  // 칸 표 만들기(RGBA float): 줄 하나 = 칸 16개 × 2칸
  const n=all.length,rowsT=Math.max(1,Math.ceil(n/PER24)),Wt=PER24*CELL24*2,data=new Float32Array(Wt*rowsT*4)
  let members=0
  all.forEach((R,ri)=>{
   const it=R.items,X=R.X,Z=R.Z
   let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,H=0
   for(const q of it){u0=min(u0,q.u-q.w/2);u1=max(u1,q.u+q.w/2);v0=min(v0,q.v-q.d/2);v1=max(v1,q.v+q.d/2);H=max(H,q.h)}
   const L=u1-u0,D=v1-v0,y=it[0].t.y,cu=(u0+u1)/2,cv=(v0+v1)/2
   const base=X.clone().multiplyScalar(cu).add(Z.clone().multiplyScalar(cv))
   const m=new M().set(X.x*L,0,Z.x*D,base.x, 0,H,0,y, X.z*L,0,Z.z*D,base.z, 0,0,0,1)
   const px=(ri%PER24)*CELL24*2,py=Math.floor(ri/PER24)
   it.forEach((q,k)=>{
    const o=((py*Wt)+px+k*2)*4
    data[o]=(q.u-q.w/2-u0)/L;data[o+1]=q.w/L;data[o+2]=q.i.imprint.slot;data[o+3]=q.h/H
    data[o+4]=(q.v-cv)/D;data[o+5]=q.d/D;data[o+6]=1;data[o+7]=0
   })
   // 옆판은 첫 칸 가운데로 옮김
   const side=(it[0].u-u0)/L-.5
   R.imprint={m,c:color('#ffffff'),slot:it[0].i.imprint.slot,run:[ri,it.length,side]}
   R.frame=-1
   for(const q of it)q.i.run24=R
   members+=it.length
  })
  runTex24?.dispose()
  runTex24=new T.DataTexture(data,Wt,rowsT,T.RGBAFormat,T.FloatType)
  runTex24.minFilter=runTex24.magFilter=T.NearestFilter;runTex24.generateMipmaps=false;runTex24.needsUpdate=true
  runTex24.userData={Wt,rowsT}
  report.runs24={runs:n,members}
 }
 function stockMat197(kind,special){
  if(materials.has(kind))return materials.get(kind)
  let mm
  if(kind==='s3'||kind==='s4'){
   bake197()
   const {cols,H,W,U,S}=stockTex197.userData
   // a24 D: 셰이더 글자에 들어가는 숫자는 모두 유한한 숫자인지 확인(NaN이 들어가면 셰이더가 깨져 화면이 검게 됨)
   const num24=v=>{if(!Number.isFinite(v))throw Error('stock197 셰이더 숫자 오류');return v.toFixed(8)}
   mm=new T.MeshLambertMaterial({map:stockTex197,alphaTest:.29,side:T.DoubleSide})
   mm.onBeforeCompile=s=>{
    const Wt=runTex24?runTex24.userData.Wt:1,Ht=runTex24?runTex24.userData.rowsT:1
    s.uniforms.runTex24={value:runTex24}
    s.vertexShader='attribute float aSlot;\nattribute float aLoc24;\nattribute vec3 aRun24;\nvarying vec3 vRun24;\nvarying vec3 vP24;\nvarying float vFace24;\n'+s.vertexShader
     .replace('#include <uv_vertex>','#include <uv_vertex>\n vUv += vec2(mod(aSlot,'+num24(cols)+')*'+num24(3*U/W)+',floor(aSlot/'+num24(cols)+')*'+num24(U/H)+');\n vRun24=aRun24;vP24=position;vFace24=aLoc24<0.?1.:aLoc24>1.5?2.:0.;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\n if(aRun24.y>1.5&&aLoc24<0.)transformed.x+=aRun24.z;')
    const fx=v=>num24(v),uA=(S-1)/W,vA=(S-1)/H
    s.fragmentShader='uniform highp sampler2D runTex24;\nvarying vec3 vRun24;\nvarying vec3 vP24;\nvarying float vFace24;\n'+s.fragmentShader.replace('#include <map_fragment>',[
     'vec2 uv24=vUv,dx24=dFdx(vUv),dy24=dFdy(vUv),sc24=vec2(1.);',
     'if(vRun24.y>1.5){',
     ' int ri=int(vRun24.x+.5),px=(ri-(ri/'+PER24+')*'+PER24+')*'+CELL24*2+',py=ri/'+PER24+';',
     ' float u=vP24.x+.5,y=vP24.y,z=vP24.z;',
     ' bool top=vFace24>1.5,side=vFace24>.5&&vFace24<1.5;',
     ' float slot=-1.,lu=0.,ly=0.,lz=0.;',
     ' for(int k=0;k<'+CELL24+';k++){',
     '  if(float(k)>=vRun24.y)break;',
     '  vec4 a=texelFetch(runTex24,ivec2(px+k*2,py),0),b=texelFetch(runTex24,ivec2(px+k*2+1,py),0);',
     '  float zz=(z-b.x)/b.y;',
     '  if(side){if(k>0)break;slot=a.z;lz=zz;ly=y/a.w;sc24=vec2(1./b.y,1./a.w);break;}',
     '  if(u>=a.x&&u<=a.x+a.y){slot=a.z;lu=(u-a.x)/a.y;ly=y/a.w;lz=zz;sc24=top?vec2(1./a.y,1./b.y):vec2(1./a.y,1./a.w);break;}',
     ' }',
     ' if(slot<0.)discard;',
     ' if(!top&&(ly>1.||ly<0.))discard;',
     ' if(top&&abs(lz)>.5)discard;',
     ' vec2 off=vec2(mod(slot,'+fx(cols)+')*'+fx(3*U/W)+',floor(slot/'+fx(cols)+')*'+fx(U/H)+');',
     ' if(top)uv24=off+vec2('+fx((2*U+2.5)/W)+'+'+fx(uA)+'*lu,'+fx(2.5/H)+'+'+fx(vA)+'*(.5-lz));',
     ' else if(side)uv24=off+vec2('+fx((U+2.5)/W)+'+'+fx(uA)+'*(.5+lz),'+fx(2.5/H)+'+'+fx(vA)+'*min(ly,.98));',
     ' else uv24=off+vec2('+fx(2.5/W)+'+'+fx(uA)+'*lu,'+fx(2.5/H)+'+'+fx(vA)+'*min(ly,.98));',
     '}',
     'vec4 sampledDiffuseColor=vRun24.y>1.5?textureGrad(map,uv24,dx24*sc24,dy24*sc24):texture2D(map,uv24);',
     'diffuseColor*=sampledDiffuseColor;'].join('\n'))
   }
  }else{
   const orig=mat('paint',special)
   mm=orig.clone();mm.onBeforeCompile=orig.onBeforeCompile
  }
  const hook=mm.onBeforeCompile
  mm.onBeforeCompile=s=>{
   hook(s)
   s.uniforms.r197alpha=transition197[kind]
   s.fragmentShader='uniform float r197alpha;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',[
    '#include <clipping_planes_fragment>',
    'if(abs(r197alpha)<0.99999){',
    ' float rank197=.4999;/* 점무늬로 섞지 않음(12/25 눈검사) */',
    ' if(r197alpha>=0.? rank197>=r197alpha : (1.-rank197)>=-r197alpha)discard;',
    '}'].join('\n'))
  }
  mm.customProgramCacheKey=()=>kind+' merch197 '+(kind[0]==='s'&&kind!=='s0'&&kind!=='s1'?stockTex197.image.height:special)
  materials.set(kind,mm)
  return mm
 }
 const transition197={s0:{value:1},s1:{value:1},s3:{value:1},s4:{value:1}}


 function shape(name,L){
  const key=name+L
  if(geometry.has(key))return geometry.get(key)
  let g
  if(['box','panel','cyl','tube'].includes(name))g=kit.geo(name,L)
  else{
   const b=base(),pt=new V(),nm=new V()
   const append=(shape,col,m)=>{
    const a=shape.attributes,p=a.position,n=a.normal,N=new T.Matrix3().getNormalMatrix(m),off=b.p.length/3,c=color(col||'#ffffff'),id=shape.index
    for(let i=0;i<p.count;i++){
     pt.fromBufferAttribute(p,i).applyMatrix4(m);nm.fromBufferAttribute(n,i).applyNormalMatrix(N)
     b.p.push(pt.x,pt.y,pt.z); b.n.push(nm.x,nm.y,nm.z); b.c.push(c.r,c.g,c.b);b.t.push(col?0:1)
    }
    for(let i=0;i<(id?id.count:p.count);i++)b.i.push(off+(id?id.getX(i):i))
   }
   function box(x,y,z,w,H,d,c,a,p,r){append(kit.geo('box',0),c,transform(x,y,z,w,H,d,a,p,r))}
   function cyl(x,y,z,w,H,d,c,a,p,r){append(kit.geo('cyl',min(2,L+1)),c,transform(x,y,z,w,H,d,a,p,r))}
   function sphere(x,y,z,w,H,d,c,a,p,r){
    const k='ball'+L
    append(support[k]??=new T.SphereGeometry(.5,[7,6,5][L],[5,3,3][L]),c,transform(x,y,z,w,H,d,a,p,r))
   }
   function rod(x1,y1,z1,x2,y2,z2,D,col){
    const v=vec(x2-x1,y2-y1,z2-z1),l=v.length()
    const m=new M().compose(vec(x1,y1,z1),new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize()),vec(D,l,D))
    append(kit.geo('cyl',2),col,m)
   }
   function arc(x,y,z,rx,ry,w,col,n=8,start=0,end=PI){
    const pos=i=>[x+rx*cos(start+(end-start)*i/n),y+ry*sin(start+(end-start)*i/n),z]
    for(let i=0;i<n;i++)rod(...pos(i),...pos(i+1),w,col)
   }
   // Each row is height, width, depth, centre x/z and optional shoulder drop.
   function shell(rows,n=8,c=null,roundness=.39,fold=0){
    const p=[],index=[],k=rows.length,signed=x=>Math.sign(x)*Math.pow(abs(x),roundness)
    for(let j=0;j<k;j++){
     const [y,w,d,x=0,z=0,drop=0]=rows[j]
     for(let i=0;i<n;i++){
      const a=t2*(i+.5)/n,u=signed(sin(a)),v=signed(cos(a)),sc=1/signed(cos(PI/n))
      p.push(x+w*u*sc/2, y-drop*abs(sin(a)), z+d*v*sc/2+fold*sin(a*8)*(1-j/(k-1)))
      const l=j*n+i,r=j*n+(i+1)%n
      if(j<k-1)index.push(l,r,r+n,l,r+n,l+n)
     }
    }
    const end=(k-1)*n
    for(let i=1;i<n-1;i++)index.push(0,i+1,i,end,end+i,end+i+1)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
    append(g,c,new M());g.dispose()
   }
   const proto={L,box,cyl,sphere,rod,arc,shell}
   if(L!==1||!low197(name,proto))geomDef[name](proto)
   g=new T.BufferGeometry()
   for(const [k,a,d]of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['pigment19',b.t,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,d))
   g.setIndex(b.i)
  }
  geometry.set(key,g)
  return g
 }
 function mat(kind,special){
  const k=kind+(special?'*':'')
  if(materials.has(k))return materials.get(k)
  let m
  if(kind==='label')m=kit.mat('glow','fashion')
  else if(kind==='glass')m=new T.MeshPhongMaterial({color:0xffffff,specular:0xadafb6,transparent:true,opacity:.18,depthWrite:false,shininess:120})
  else if(kind==='light')m=new T.MeshBasicMaterial()
  else m=kit.mat(kind==='metal'?'metal':'satin').clone()
  m.vertexColors=special
  if(special){
   m.onBeforeCompile=s=>{
    s.vertexShader='attribute float pigment19;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb = color.rgb * mix(vec3(1.),instanceColor,pigment19);\n#endif')
   }
   m.customProgramCacheKey=()=>'fashion19paint'
  }
  materials.set(k,m)
  return m
 }
 function label(text,bg,fg,kind='small',mark=''){
  const key=[text,bg,fg,kind,mark].join('|')
  if(labels.has(key))return labels.get(key)
  const i=atlas.length;atlas.push({text,bg,fg,kind,mark});labels.set(key,i);return i
 }
 function makeAtlas(){
  const cols=7,rows=Math.max(4,Math.ceil(atlas.length/cols))
  kit.atlas('fashion',atlas,{cols,rows,w:2048,h:min(2048,rows*144),draw:(g,w,d,{text,bg,fg,kind,mark})=>{
   g.fillStyle=bg;g.fillRect(0,0,w,d);g.fillStyle=g.strokeStyle=fg
   g.save();g.scale(w/(4*d),1);w=4*d
   const ww=kind==='sign',price=kind==='price',badge=kind==='badge'
   g.lineWidth=2.4
   if(price){g.fillRect(0,0,w,10)}
   if(badge){
    g.fillStyle=fg;g.globalAlpha=.17;g.fillRect(w*.06,d*.77,w*.88,d*.028);g.globalAlpha=1
    g.font='700 '+round(d*.18)+'px Pretendard,Arial';g.textAlign='center';g.fillText(mark,w*.5,d*.88,w*.75)
   }
   if(ww&&mark){
    g.save();g.translate(w*.125,d*.5);g.lineWidth=3
    if(/꽃|구름|점/.test(mark))for(let i=0;i<5;i++){g.beginPath();g.arc(.14*d*sin(t2*i/5),-.14*d*cos(t2*i/5),d*.104,0,t2);g.fill()}
    else if(/마름모|보석/.test(mark)){g.beginPath();let n=/보석/.test(mark)?6:4;for(let i=0;i<=n;i++)g.lineTo(d*.22*sin(t2*i/n),-d*.27*cos(t2*i/n));g.stroke();if(n===4){g.textAlign='center';g.font='bold '+round(d*.25)+'px Georgia';g.fillText('V',0,d*.082)}}
    else if(/잎/.test(mark)){g.beginPath();g.ellipse(0,0,d*.12,d*.24,.64,0,t2);g.fill();g.strokeStyle=bg;g.beginPath();g.moveTo(-d*.07,d*.1);g.lineTo(d*.04,-d*.08);g.stroke()}
    else if(/옷깃|사선|막대/.test(mark)){g.beginPath();g.moveTo(-d*.16,-d*.24);g.lineTo(0,d*.19);g.lineTo(d*.16,-d*.24);g.stroke()}
    else{g.beginPath();g.ellipse(0,0,d*.18,d*.23,0,0,t2);g.stroke();g.beginPath();g.ellipse(d*.075,0,d*.18,d*.23,0,0,t2);g.stroke()}
    g.restore()
   }
   const face=kind==='sign'&&!/[가-힣]|paleyne/.test(text)?'Georgia,serif':'Pretendard,Arial,sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg
   g.font=(ww&&text==='ORLAVIN'?'italic ':'')+(ww?'600 ':'700 ')+round(d*(ww?.58:price?.74:badge?.44:.58))+'px '+face
   g.fillText(text,w*(ww&&mark?.568:.50),d*(badge?.43:.52),w*(ww&&mark?.704:.90));g.restore()
  }})
 }



 // Product silhouettes, jewellery busts, hangers and furniture receive the
 // same floor key and fill. The first ring of every upright stands on y=0.
 form('toner',({L,shell,box})=>{
  shell(L===0?[[0,.87,.87],[.045,1,1],[.68,1,1],[.74,.88,.88],[.78,.54,.54]]:[[0,1,1],[.78,1,1]],L?5:8,null,.94)
  shell([[.78,.58,.58],[1,.58,.58]],L?5:8,brass,.92)
  if(!L)box(0,.763,0,.63,.027,.63,cream)
 })
 form('cream',({L,shell})=>{
  shell([[0,.86,.86],[.07,1,1],[.68,1,1]],L?5:10,null,.95)
  shell([[.68,1,1],[1,1,1]],L?5:10,brass,.95)
  if(!L)shell([[.73,1.01,1.01],[.93,1.01,1.01]],10,milk,.95)
 })
 form('dropper',({L,shell})=>{
  shell([[0,.86,.86],[.04,1,1],[.59,1,1],[.68,.58,.58]],L?5:8,null,.95)
  shell([[.68,.70,.70],[.827,.70,.70]],L?5:8,brass,.95)
  shell([[.827,.37,.37],[.97,.35,.35],[1,.19,.19]],L?4:6,cream,.99)
 })
 form('tube19',({L,shell})=>{
  shell([[0,.77,.8],[.19,.77,.8]],L?4:8,brass,.92)
  shell([[.19,.79,.83],[.37,.87,1],[.94,1,.235],[1,1,.12]],L?4:8,null,.85)
 })
 form('parfum',({L,shell,box})=>{
  shell([[0,.89,.76],[.06,1,1],[.64,1,1],[.71,.83,.69]],8,null,.18)
  box(0,.71,0,.27,.09,.32,brass)
  shell([[.8,.47,.53],[.96,.58,.6],[1,.49,.49]],f===1?6:8,f===1?brass:ink,f===1?1:.33)
 })
 form('lip',({L,shell})=>{
  shell([[0,1,1],[.49,1,1]],L?4:6,coal,.7)
  shell([[.49,.87,.87],[.718,.87,.87]],L?4:6,brass,.84)
  shell([[.718,.64,.64],[.917,.64,.64],[1,.38,.40,.043]],L?4:6,null,.8)
 })
 form('pact',({L,cyl,sphere})=>{
  cyl(0,0,0,1,.28,1,coal);cyl(0,.28,0,.83,.035,.83)
  cyl(0,.5,-.39,.96,.07,.96,brass,0,-Q-.25);cyl(0,.5,-.31,.85,.035,.85,silver,0,-Q-.25)
 })
 form('bag',({L,shell,box,arc})=>{
  shell(L?[[0,.98,.93],[.67,.87,.62]]:[[0,.89,.89],[.039,1,1],[.505,.967,.9],[.69,.843,.59]],L?6:10,null,.24)
  if(!L){
   for(let s of [-1,1]){box(s*.465,.075,0,.012,.446,.76,'#503626');box(0,.36,s*.462,.84,.026,.018,brass)}
   box(0,.37,.439,.867,.245,.062);box(0,.331,.496,.162,.074,.032,brass);box(0,.345,.519,.093,.042,.015,walnut)
  }
  for(let s of (L?[1]:[-1,1])){
   arc(0,.625,s*.322,.223,.355,.051,walnut,L?4:8)
   for(let j of [-1,1])box(.22*j,.579,s*.339,.075,.08,.082,brass)
  }
 })
 form('sack',({L,box,arc})=>{
  box(0,0,0,1,.78,1)
  box(0,.777,0,.915,.003,.84,walnut)
  for(let s of [-1,1])arc(0,.768,s*.338,.224,.21,.019,ink,L?4:7)
 })
 form('clutch',({L,shell,box,rod})=>{
  shell([[0,.961,.92],[.43,1,1],[.91,.931,.81],[1,.84,.66]],8,null,.26)
  if(!L){rod(-.398,.89,.43,0,.48,.49,.024,brass);rod(.398,.89,.43,0,.48,.49,.024,brass)}
  box(0,.426,.515,.162,.154,.047,brass)
 })
 form('shoe',({L,shell,box,rod})=>{
  // Long axis left/right, heel to left. Layered sole, vamp, quarter,
  // padded opening, tongue and contrasting laces follow a different profile.
  shell([[0,.942,.80],[.05,1,.97],[.169,1,.99]],L?8:12,cream,.55)
  shell([[.169,.99,1],[.39,.965,.99], [.52,.55,.94,-.19],[.82,.438,.91,-.242],[.88,.346,.786,-.265]],L?6:10,null,.47)
  if(!L){
   shell([[.882,.255,.606,-.28],[.89,.255,.606,-.28]],8,ink,.71)
   box(-.03,.598,0,.249,.04,.531,milk,0,0,-.903)
   for(let j of [-1,1])rod(-.25,.424,j*.47,-.07,.272,j*.5,.04,linen)
   for(let i=0;i<3;i++)rod(.024-.041*i,.534+.046*i,-.28,.005-.037*i,.54+.045*i,.28,.033,milk)
  }
 })
 form('heel',({L,shell,box,rod})=>{
  shell([[0,.49,.84,.224],[.12,.68,.95,.16],[.246,.606,.9,.16],[.35,.308,.712,.22]],L?6:10,null,.63)
  rod(-.364,0,0,-.355,.656,0,.09,walnut)
  rod(-.353,.596,0,-.09,.18,0,.125,walnut)
  box(-.175,.316,0,.491,.095,.62,null,0,0,-.816)
  shell([[.5,.211,.673,-.353],[.82,.263,.716,-.346],[1,.209,.724,-.358]],L?6:8,null,.56)
  box(-.305,.838,0,.187,.085,.54,linen)
 })
 form('fold',({L,shell,box})=>{
  shell([[0,.97,.91],[.2,1,1],[.83,1,.98],[1,.93,.9]],L?6:10,null,.152)
  if(!L){box(0,.959,-.295,.23,.054,.21,ink);box(0,1.013,-.267,.143,.023,.085,cream);box(.245,.966,-.025,.07,.039,.814)}
 })
 form('shirt',({L,shell,rod,arc,box})=>{
  // Shirt faces +Z. A real hanger carries the collar, with a wire over the rail.
  shell(L?[[0,.685,.615],[.766,.612,.66],[.942,.27,.524]]:[[0,.723,.95],[.036,.731,.91],[.38,.615,.67],[.652,.674,.751],[.868,.712,.794,0,0,.049],[.95,.272,.51]],L?6:12,null,.49,.038)
  for(let s of [-1,1]){
   shell([[.158,.116,.57,.429*s],[.454,.154,.623,.406*s],[.803,.178,.688,.325*s],[.907,.103,.571,.278*s]],L?4:8,null,.6)
   rod(0,.97,0,.355*s,.811,0,.034,oak)
   if(!L){box(s*.433,.136,0,.121,.054,.54);rod(0,.729,.406,s*.103,.926,.366,.062,linen)}
  }
  if(!L){
   rod(0,.969,0,0,1.025,0,.012,steel);arc(0,1.024,0,.038,.026,.011,steel,5)
   box(0,.134,.384,.014,.582,.033);box(.154,.51,.389,.084,.088,.037,cream)
  }
 })
 form('dress',({L,shell,rod,arc})=>{
  shell([[0,.966,.953],[.22,.804,.878],[.525,.517,.627],[.74,.619,.799],[.859,.671,.728,0,0,.031],[.949,.27,.44]],L?6:12,null,.54,.033)
  for(let s of [-1,1]){
   shell([[.583,.166,.718,.402*s],[.812,.154,.601,.336*s],[.9,.126,.56,.26*s]],L?4:6)
   rod(0,.97,0,.348*s,.822,0,.031,oak)
  }
  if(!L){
   shell([[.522,.543,.694],[.549,.54,.682]],10,walnut,.51)
   rod(0,.963,0,0,1.03,0,.012,steel);arc(0,1.029,0,.029,.021,.01,steel,4)
  }
 })
 // R19.10 | adult-scale window forms. Local +Z faces the shopper. The left
 // or right bent hand wraps over the same handbag handles used on the tables.
 const grip1910=[.232,.810,.117]
 function buildLook1910({L,shell,rod,sphere,box,cyl},hand) {
  const soft='#eeeae2',shade='#d0cecb',joint='#aaa9a7',mt='#a6a8ab'
  const youth=f===6,trousers=f===4||f===5,formal=f===5,skirt=f<=3
  // Mirror the weight-bearing leg as well as the shoulders. The slight twist
  // between pelvis and rib cage is independent of the garment colour.
  const H=hand,loom=(rows,n,col,p=.86,folds=0)=>shell(rows.map(([y,w,d,x=0,z=0,r=0])=>[y+.017,w,d,H*x,z,r]),L?4:n,col,p,L?0:folds)
  const stitch=(a,b,c,d,e,g,D,col)=>rod(H*a,b+.017,c,H*d,e+.017,g,D,col)
  if(!L){
   cyl(-.073*H,.01,-.071,.020,.293,.020,mt)
   cyl(-.073*H,.275,-.063,.027,.018,.027,joint)
  }
  if(L){
   // Preserve pose and the featureless head in intermediate views.
   for(let i of [-1,1]){
    const A=i===1
    loom([[.043,.066,.073,i*.076,A?.075:0],[.476,.089,.092,i*.084,A?.059:0],[.835,.135,.165,i*.081,.006]],4,trousers?'#354353':soft)
    box(.074*H*i-.001,.017,A?.099:.034,.089,.062,.190,coal)
   }
  }else for(const s of [-1,1]){
   const side=s===1,ank=side?.085:-.084,foot=side?(hand<0?.089:.061):0,leg=side?(hand<0?.054:.067):-.079
   loom([[0,.073,.185,ank,foot+.039],[.014,.082,.204,ank,foot+.040],[.035,.083,.195,ank,foot+.035],[.055,.078,.139,ank,foot+.009],[.080,.066,.091,ank,foot-.010]],8,formal?'#372b26':'#343438',.76)
   if(trousers){
    const denim=formal?'#303844':'#506274'
    loom([[.055,.127,.143,ank,foot],[.093,.132,.136,ank,foot-.01],[.113,.119,.132,ank,foot-.013],[.18,.113,.126,ank,foot-.009],[.385,.119,.138,leg,foot-.015],[.468,.119,.132,leg,foot+.005],[.51,.119,.146,leg,foot+.006],[.59,.136,.16,leg,foot],[.78,.164,.207,.081*s,.004],[.95,.154,.195,.071*s,0]],10,denim,.81,.003)
    stitch(ank,.118,foot+.05,leg,.454,foot+.063,.003,'#68707b')
   }else{
    loom([[.058,.061,.089,ank,foot],[.135,.055,.074,ank,foot],[.271,.086,.101,leg,foot-.023],[.332,.097,.116,leg,foot-.02],[.418,.09,.102,leg,foot+.003],[.481,.091,.095,leg,foot+.017],[.514,.094,.097,leg,foot+.018],[.653,.111,.124,leg,foot*.26],[.819,.139,.169,.067*s,0]],10,soft)
   }
  }
  const hips=trousers?.834:.624
  if(!trousers)loom(L?[[hips,.367,.262],[.84,.347,.234],[1.028,.248,.186]]:[[hips,.371,.248,-.006,.008],[hips+.016,.367,.245,-.005,.008],[.728,.343,.227,-.007,0],[.857,.352,.239,-.015,-.003],[.894,.343,.216,-.018],[1.03,.252,.186,-.015]],16,null,.83,.0058)
  loom(L?[[.854,.345,.268],[1.03,.276,.195],[1.23,.341,.249,0,.012],[1.346,.366,.193,.008,-.006],[1.389,.15,.12]]:[[.85,.358,.266,-.014],[.866,.356,.261,-.014],[.912,.328,.225,-.015],[.996,.277,.205,-.009],[1.04,.271,.197,-.006],[1.113,.303,.212,-.001],[1.195,.344,.241,.004,.009],[1.231,.346,.242,.007,.015],[1.295,.335,.194,.012,.002],[1.347,.376,.172,.012,-.007,.007],[1.371,.309,.159,.012,-.009,.012],[1.396,.145,.132,.015,-.008]],16,null,.85,.003)
  if(!L){
   const edge=formal?'#d2c8b7':'#f0e6d3'
   loom([[.987,.282,.213,-.01],[1.008,.278,.212,-.007]],12,skirt?'#503831':'#343d46')
   box(-.009*H,1.005,.11,.042,.016,.008,brass)
   // The facing and lapel follow the chest in three sections.
   for(const s of [-1,1]){
    stitch(.017+s*.072,1.37,.060,s*.071,1.291,.097,.020,edge)
    stitch(s*.071,1.291,.097,s*.039,1.244,.138,.020,edge)
    stitch(s*.039,1.244,.138,0,1.174,.125,.015,edge)
    stitch(s*.069,.918,.108,s*.111,.934,.085,.006,'#dacbb9')
   }
   for(let j=0;j<3;j++)sphere(-.003*H,1.158-j*.051,.114-j*.004,.011,.011,.009,brass)
  }
  // Porcelain neck and jaw continuous into a smooth unpainted egg-shaped head.
  loom([[1.366,.105,.101,.015,-.01],[1.449,.09,.081,.017,-.002]],8,shade)
  if(L)sphere(.017*H,1.554,.005,.155,.225,.173,soft)
  else{
   const r=youth?1.13:1
   loom([[1.422,.043,.062,.019,.046],[1.441,.083*r,.112,.022,.024],[1.477,.127*r,.158,.022,.017],[1.519,.153*r,.173,.019,.007],[1.572,.157*r,.172,.016,.003],[1.607,.141*r,.149,.015,.001],[1.635,.103*r,.113,.015,.002],[1.65,.062*r,.081,.015,-.003],[1.655,.029,.046,.017,-.004]],14,soft,.94)
  }
  for(const s of [-1,1]){
   const A=s===1, elbow=A?.221:hand<0?-.207:-.213,ez=A?.003:hand<0?.012:-.018,wx=A?.232:-.21,wz=A?.102:(hand<0?.135:.064)
   const cuff=A?.879:hand<0?.903:.884
   if(L){
    loom([[cuff-.02,.064,.068,wx,wz],[1.036,.082,.089,elbow,ez],[1.303,.108,.105,.181*s+.011,0],[1.352,.072,.082,.16*s+.01,-.006]],4)
    sphere(wx*H,.834,wz+.015,.064,.11,.07,soft);continue
   }
   loom([[1.043,.081,.09,elbow,ez],[1.068,.092,.093,elbow,ez],[1.116,.087,.098,elbow*.99,ez],[1.236,.105,.117,s*.196+.012,-.006],[1.301,.109,.12,s*.168+.012,-.009],[1.335,.09,.11,s*.159+.013,-.008],[1.348,.065,.076,s*.146+.013,-.006]],10)
   // A recessed socket, not a black band. Exposed forearms on the dresses.
   const porcelain=skirt?soft:null
   loom([[cuff,.056,.053,wx,wz],[cuff+.025,.06,.059,wx,wz-.009],[.975,.078,.076,(wx+elbow)*.5,(ez+wz)*.5],[1.037,.078,.083,elbow,ez]],10,porcelain)
   loom([[1.035,.077,.081,elbow,ez],[1.046,.078,.085,elbow,ez]],8,joint)
   loom([[cuff-.014,.047,.047,wx,wz+.003],[cuff+.003,.048,.051,wx,wz]],8,joint)
   loom([[.782,.038,.047,wx,wz+.016],[.797,.049,.068,wx,wz+.016],[.838,.052,.071,wx,wz+.019],[cuff-.009,.041,.048,wx,wz+.003]],8,soft)
   stitch(wx-s*.013,.835,wz+.037,wx-s*.025,.807,wz+.041,.018,soft)
  }
 }
 form('mannequin',p=>buildLook1910(p,1))
 form('mannequinL',p=>buildLook1910(p,-1))
 function model1910(shop,x,y,z,scale,yaw,tint,hand=1,carry=false,high=false){
  const {a}=active.rec
  const m=active.m
  active.m=m.clone().multiply(transform(x,y,z,scale,scale,scale,yaw))
  c(0,0,0,.368,.013,.368,steel,2,'metal')
  c(0,.013,0,.364,.004,.364,shop.trim,2,'metal')
  const mannequin=hand<0?'mannequinL':'mannequin'
  if(high)put(mannequin,0,0,0,1,1,1,tint)
  else product(mannequin,0,0,0,1,1,1,tint)
  if(carry){
   const [dx,dy,dz]=grip1910,H=.227
   product('bag',hand*dx,dy-.98*H,dz,.213,H,.092,leather[(shop.index+round(abs(active.rec.y*3))+(hand===1?1:0))%leather.length],hand*1.27)
  }
  ;(report.platform1910??=[]).push({shop:shop.brand,store:shop.bid,hand,carry,a:a+yaw,position:vec(0,0,0).applyMatrix4(active.m).toArray()})
  active.m=m
 }
 form('bust',({L,shell,sphere,rod})=>{
  shell([[0,.603,.659],[.15,.849,.842],[.687,.993,.918],[.838,.541,.63],[1,.413,.572]],L?6:12)
  if(!L){for(let s of [-1,1]){rod(s*.237,.884,.24,s*.275,.645,.42,.026,brass);rod(s*.275,.645,.42,0,.396,.425,.024,brass)}
   sphere(0,.316,.44,.128,.172,.15,brass);sphere(0,.321,.507,.09,.124,.074,silver)}
 })
 form('watch',({L,arc,cyl,box})=>{
  box(0,0,0,.61,.184,1,ink)
  box(0,.184,.064,.326,.59,.74,walnut)
  cyl(0,.52,.383,.754,.104,.745,brass,0,Q);cyl(0,.52,.49,.604,.026,.618)
  if(!L){box(0,.374,.523,.052,.16,.022,milk);box(.038,.519,.521,.195,.041,.018,milk)}
 })
 form('bear',({L,sphere})=>{
  sphere(0,.341,-.024,.674,.683,.664);sphere(0,.694,0,.835,.55,.697)
  for(let s of [-1,1]){
   sphere(.291*s,.87,0,.246,.234,.218)
   sphere(s*.27,.132,.225,.34,.26,.342)
   sphere(s*.348,.342,0,.274,.3,.294)
   if(!L)sphere(s*.162,.714,.326,.066,.062,.063,ink)
  }
  sphere(0,.614,.325,.363,.195,.171,cream);sphere(0,.653,.414,.107,.081,.076,ink)
 })
 form('toycar',({L,shell,cyl,box})=>{
  shell([[.161,.993,.923],[.503,1,.92],[.631,.925,.912]],8)
  shell([[.619,.718,.833],[.921,.51,.739]],8,'#374958')
  box(-.048,.921,0,.435,.059,.661)
  for(let s of [-1,1])for(let j of [-1,1]){
   cyl(s*.294,.248,.431*j,.241,.13,.482,coal,0,j*Q)
   if(!L)cyl(s*.294,.248,.554*j,.13,.012,.271,linen,0,j*Q)
  }
 })
 form('round',({sphere})=>sphere(0,.5,0,1,1,1))
 form('cushion',({L,shell})=>shell([[0,.91,.87],[.24,1,1],[.77,1,1],[1,.907,.9]],L?6:10,null,.24))
 form('rim',({L,arc})=>arc(0,.5,0,.477,.471,.046,null,L?10:21,0,t2))
 form('hook',({L,arc})=>arc(0,0,0,.477,.98,.054,null,L?4:8))



 // Fit a rigid display and its products to one guarded footprint. Positive local
 // Z points towards the customer. All individual pieces use bottom anchors.
 let active
 function frame(x,y,a,W,D,shop,style){
  const m=transform(x,h,-y,1,1,1,a),target=vec(x,1.09+h,-y),rec={x,y,a,W,D,shop:shop.name,style}
  const group={m,s:new T.Sphere(target,hypot(W*.5,D*.5,1.24)),list:[],rec}
  groups.push(group);active=group;shop.record.sets.push(rec)
  return group
 }
 // a24 곡선 맞춤 장식장: 곡선 벽에 붙는 집기는 부품마다 벽과 같은 반지름으로 휘어 붙음(틈 0).
 // R>0 = 곡선 중심이 집기 앞쪽, R<0 = 뒤쪽. 중심에서의 거리는 그대로, 접선 방향으로 돌림.
 function bend24(R,x,y,z){
  const rho=R-z,phi=x/R
  return new M().makeTranslation(rho*sin(phi),y,R-rho*cos(phi)).multiply(new M().makeRotationY(-phi)).multiply(new M().makeTranslation(-x,-y,-z))
 }
 function put(name,x,y,z,w,H,d,col,ry=0,lim=2,kind='paint',rx=0,rz=0,slot=0,far='box'){
  const L24=transform(x,y,z,w,H,d,ry,rx,rz)
  if(active.bend24)L24.premultiply(bend24(active.bend24,x,y,z))
  const M=active.m.clone().multiply(L24)
  active.list.push({name,m:M,c:color(col),slot,lim,kind,far,minor:max(w,H,d)<.066,small:max(w,H,d)<.2,part:max(w,H,d)<.4})
 }
 function b(x,y,z,w,H,d,col,lim=2,kind='paint',ry=0,rx=0,rz=0){put('box',x,y,z,w,H,d,col,ry,lim,kind,rx,rz)}
 function c(x,y,z,w,H,d,col,lim=2,kind='paint',ry=0,rx=0,rz=0){put('cyl',x,y,z,w,H,d,col,ry,lim,kind,rx,rz,0,'cyl')}
 function line(x1,y1,z1,x2,y2,z2,width,col,lim=1){
  const y=y2-y1,x=x2-x1,z=z2-z1,L=hypot(x,y,z)
  c(x1,y1,z1,width,L,width,col,lim,'metal',atan2(x,z),Math.acos(y/L))
 }
 function print(text,x,y,z,w,H,bg,fg,ry=0,lim=1,kind='sign',mark=''){
  put('panel',x,y,z,w,H,1,'#ffffff',ry,lim,'label',0,0,label(text,bg,fg,kind,mark),'panel')
 }
 function ticket(x,y,z,i,ry=0){
  b(x,y,z,.102,.041,.011,cream,0,'paint',ry)
  print(K.prices[i%K.prices.length],x+.006*sin(ry),y,z+.006*cos(ry),.098,.04,milk,ink,ry,0,'price')
 }
 function product(name,x,y,z,w,H,d,col,ry=0,far='box'){
  if(active.plan7)[name,x,y,z,w,H,d,col,ry,far]=active.plan7.choose(name,x,y,z,w,H,d,col,ry,far)
  put(name,x,y,z,w,H,d,col,ry,2,'paint',0,0,0,far)
  const item=active.list[active.list.length-1]
  item.stock=true;item.bounds=new T.Sphere(vec(0,.5,0).applyMatrix4(item.m),hypot(w,H,d)*.57)
  report.stock[name]=(report.stock[name]||0)+1
  const r=active.rec;r.pieces=(r.pieces||0)+1
 }
 // Per-category and surface pools keep the draw count independent of shelf
 // count. Near and medium use distinct topology, far still has individual solids.
 function init(){
  if(site.parent)return
  makeAtlas()
  C.scene.add(site)
  if(f===1) atlas199()
  for(const [key,m,w,H] of arts){
   const t=vec(0,0,0).applyMatrix4(m),a=atan2(m.elements[8],m.elements[10])
   window.R19Art.plane(site,key,t.x,t.y,t.z,w,H,a)
  }
  report.art=arts.map(([key])=>key)
 }
 // R21. Full-store view. Travel cases have a handle, jackets have shoulders
 // and a hem, trays have sloped sides. A shared indexed solid per family.
 function outline21(it){
  const k=it.name
  if(/^(bag|satchel20|pouch20|clutch|tote20)$/.test(k))return 'travel21'
  if(/^(coat20|shirt|dress|pleat20)$/.test(k))return 'coat21'
  if(/^(watch|cuff20|bust)$/.test(k))return 'jewel21'
  if(/^(shoe|boot20|heel)$/.test(k))return 'shoe21'
  return k
 }
 form('travel21',({shell,box})=>{
  shell([[0,.97,1],[.69,.8,.68]],4)
  // Open arched handle, two narrow metal uprights and a crest.
  for(let s of [-1,1])box(.217*s,.69,0,.079,.224,.108,brass)
  box(0,.914,0,.49,.08,.11,brass)
 })
 form('coat21',({shell})=>shell([[.01,.86,.97],[.78,1,.82],[.99,.4,.54]],4))
 form('jewel21',({shell})=>{
  shell([[.015,.87,.99],[.64,.98,.81],[.98,.58,.46]],4)
  shell([[.43,.46,.13,0,.46],[.73,.34,.11,0,.46]],4,brass)
 })
 form('shoe21',({shell})=>shell([[.005,.96,.98],[.45,1,.88],[.98,.58,.43,0,-.25]],4))
 function createPool(key,n,kind,name,L,g24){
  const g=g24||(kind==='s3'||kind==='s4'?stockGeometry197:shape(name,L)),special=!!g.attributes.pigment19
  const slotted=kind==='label'||kind==='s3'||kind==='s4'
  const geom=slotted?g.clone():g
  if(slotted)geom.setAttribute('aSlot',new T.InstancedBufferAttribute(new Float32Array(n),1))
  if(kind==='s3'||kind==='s4')geom.setAttribute('aRun24',new T.InstancedBufferAttribute(new Float32Array(n*3),3))
  const mesh=new T.InstancedMesh(geom,kind[0]==='s'?stockMat197(kind,special):mat(kind,special),n)
  mesh.name='R19 '+key;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  site.add(mesh)
  const q={mesh,capacity:n,tri:(geom.index?geom.index.count:geom.attributes.position.count)/3}
  pool.set(key,q);return q
 }
 // a24 D9: 상자 모양에서 카메라 쪽 3면만 남긴 모양(같은 꼭짓점 그대로, 순서표만 줄임). f = x·y·z 쪽 비트(1 = + 쪽 면).
 const faces24=new Map()
 function faceGeo24(name,L,f){
  const key=name+L+'~'+f
  if(faces24.has(key))return faces24.get(key)
  const g=shape(name,L),n=g.attributes.normal,ix=g.index,cnt=ix?ix.count:g.attributes.position.count,keep=[]
  const want=[f&1?1:-1,f&2?1:-1,f&4?1:-1]
  for(let t=0;t<cnt;t+=3){
   const i0=ix?ix.getX(t):t,nx=n.getX(i0),ny=n.getY(i0),nz=n.getZ(i0),ax=abs(nx),ay=abs(ny),az=abs(nz)
   const ok=ax>=ay&&ax>=az?Math.sign(nx)===want[0]:ay>=az?Math.sign(ny)===want[1]:Math.sign(nz)===want[2]
   if(ok)for(let j=0;j<3;j++)keep.push(ix?ix.getX(t+j):t+j)
  }
  const h=new T.BufferGeometry()
  for(const [a,v] of Object.entries(g.attributes))h.setAttribute(a,v)
  h.setIndex(keep);h.boundingSphere=g.boundingSphere;h.boundingBox=g.boundingBox
  faces24.set(key,h);return h
 }
 const frustum=new T.Frustum(),proj=new M(),focus=new V(),eye=new V(),diff=new V()
 let previous='',frame24=0
 function update(p,camera){
  if(!camera||!p)return
  if(!site.parent)init()
  if(C.media20)for(const m of C.media20)m.visible=true // 간판·바닥 글씨는 멀어져도 그대로
  const insideCore199=f===1&&C.block199
  const id=(insideCore199?'cinema/':'')+p.join(',')+camera.near+':'+camera.right+':'+camera.zoom
  if(id===previous)return
  previous=id
  const span=p[5],near=span<9,mid=span<34
  frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
  focus.set(p[0]-260,p[1],p[2]-18)
  camera.getWorldDirection(eye).negate()
  const ease=t=>{const x=max(0,min(1,t));return x*x*(3-2*x)}
  // a24 확대·축소 일관: 바뀌는 거리 한 벌(정밀→중간 7.85~9 m, 중간→사진상자 12~16 m), 모든 층 같은 거리, 모두 겹쳐 서서히.
  const a=ease((span-7.85)/1.15),z=ease((span-12)/4)
  transition197.s0.value=1-a;transition197.s1.value=a<1?-a:1-z;transition197.s3.value=-z
  if(z>0)bake197()
  frame24++
  const bins=new Map(),stock=[]
  function stamp197(it,name,L,kind){
   const k=name+':'+kind+L
   let bin=bins.get(k)
   if(!bin){bin={name,L,kind,parts:[]};bins.set(k,bin)}
   bin.parts.push(it)
  }
  const rooms197={},uu=report.focus197=[];let closeBudget20=env.retail20?67000:Infinity
  const pool20=env.retail20&&span<15?groups.slice().sort((a,b)=>a.s.center.distanceToSquared(focus)-b.s.center.distanceToSquared(focus)):groups
  for(const g of pool20){
   if(insideCore199||!frustum.intersectsSphere(g.s))continue
   // a24: 먼 대역 모양(far199: 유리·테·조명 없음, 상품 줄임, 마네킹 덩어리)으로 통째 바꾸지 않음.
   // 같은 집기·같은 상품 개수를 그대로 두고, 멀어지면 아주 작은 장식만 뺌(유리·상품·마네킹은 유지).
   let count=0
   // Keep every item in frustum at every zoom. Furniture, shelf fronts,
   // actual tester mirrors and trays stay in their own common pools.
   for(const i of g.list){
    if(i.stock){
     if(!frustum.intersectsSphere(i.bounds))continue
     stock.push(i);count++
     continue
    }
    if(i.lim===0&&span>15&&i.kind!=='glass')continue
    if(span>15&&i.minor&&i.kind!=='glass'&&i.kind!=='light')continue
    if(span>24&&i.small&&i.kind!=='glass')continue
    if(span>50&&i.part&&i.kind!=='glass')continue
    if(i.kind==='label'&&i.lim===1&&span>26)continue
    if(i.kind!=='label'&&i.lim===1&&span>34&&i.minor)continue
    const name=i.name,L=name==='box'||name==='panel'?0:near?0:1
    const kind=span>20&&i.kind==='metal'&&name==='box'?'paint':i.kind
    stamp197(i,name,L,kind)
   }
   if(count){
    rooms197[g.rec.shop]=(rooms197[g.rec.shop]||0)+count
    uu.push([g.rec.shop,g.rec.x,g.rec.y,count])
   }
  }
  // Reserve detail first for visible colour samples, never by discarding
  // a whole fixture. The fallback changes only topology, not stock.
  let remaining=f===1?78000:env.retail20?86000:111000
  const triangles=(name,L)=>{
   const g=shape(name,L)
   return (g.index?g.index.count:g.attributes.position.count)/3
  }
  if(a<1){
   for(const bin of bins.values())remaining-=triangles(bin.name,bin.L)*bin.parts.length
   for(const it of stock)remaining-=it.name==='box'?12:triangles(it.name,1)
  }
  let limited=0,mid24=env.retail20?70000:1e9
  const heavy=stock.length>130
  if(heavy)stock.sort((l,r)=>l.bounds.center.distanceToSquared(focus)-r.bounds.center.distanceToSquared(focus))
  for(const it of stock){
   const name=it.name
   if(name==='box'){stamp197(it,'box',0,'paint');continue}
   if(z<1){const m1=triangles(name,1);if(mid24<m1){if(!stockTex197)bake197();if(it.imprint){stamp197(it.imprint,'stock197',0,'s4');limited++;continue}};mid24-=m1}
   if(a<1){
    const tr=triangles(name,0),delta=tr-(a===0?triangles(name,1):0)
    if(remaining<delta){stamp197(it,name,1,'paint');limited++;continue}
    remaining-=delta;stamp197(it,name,0,'s0')
   }
   if(a>0&&z<1)stamp197(it,name,1,'s1')
   if(z>0){if(f===1){if(!stockTex197)bake197()}
    const R=it.run24
    if(!it.imprint){if(z>=1)stamp197(it,name,1,'paint')}
    else if(!R)stamp197(it.imprint,'stock197',0,'s3')
    else if(R.frame!==frame24){R.frame=frame24;stamp197(R.imprint,'stock197',0,'s3')}}
  }
  // If one model has both a fine and a medium instance pool on screen,
  // merge the least-used fine pools first. Preserve every instance transform.
  if(env.retail20 && a===0 && bins.size>(f===5?14:17)){
   const mixed=Array.from(bins).filter(([id,q])=>q.kind==='s0'&&bins.has(q.name+':paint1'))
   mixed.sort((a,b)=>a[1].parts.length-b[1].parts.length)
   for(const [key,q] of mixed){
    if(bins.size<=(f===5?14:17))break
    const to=bins.get(q.name+':paint1')
    for(const instance of q.parts)to.parts.push(instance)
    limited+=q.parts.length;bins.delete(key)
   }
  }
  // a24 D9: 상자(box)는 직교 카메라에서 보이는 면이 정해져 있음(앞면만 그리는 재질이라 뒤쪽 3면은 원래 안 그려짐).
  // 상자마다 카메라 쪽 3면(위/아래 1 + 좌우 1 + 앞뒤 1)만 남긴 모양으로 나눠 그림 → 삼각형 12 → 6, 화면은 똑같음.
  // 뒤집힌(거울) 상자·양면 재질·원근 카메라는 그대로 12.
  if(camera.isOrthographicCamera){
   site.updateMatrixWorld()
   const d=camera.getWorldDirection(new V()).negate().transformDirection(new M().copy(site.matrixWorld).invert())
   for(const [k,bin] of Array.from(bins)){
    if(bin.name!=='box'||bin.parts.length<8)continue
    const mm=mat(bin.kind,!!shape('box',bin.L).attributes.pigment19)
    if(mm.side!==T.FrontSide)continue
    const sub=new Map()
    for(const it of bin.parts){
     const e=it.m.elements
     if(e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5])<=0)continue
     const sx=e[0]*d.x+e[1]*d.y+e[2]*d.z,sy=e[4]*d.x+e[5]*d.y+e[6]*d.z,sz=e[8]*d.x+e[9]*d.y+e[10]*d.z
     const f=(sx>=0?1:0)|(sy>=0?2:0)|(sz>=0?4:0)
     let list=sub.get(f);if(!list){list=[];sub.set(f,list)}
     list.push(it)
    }
    let moved=0
    for(const [f,list] of sub){
     if(list.length<32)continue
     bins.set(k+'~f'+f,{name:bin.name,L:bin.L,kind:bin.kind,parts:list,face24:f})
     moved+=list.length
    }
    if(moved){const keep=new Set();for(const [f,list] of sub)if(list.length>=32)for(const it of list)keep.add(it)
     bin.parts=bin.parts.filter(it=>!keep.has(it));if(!bin.parts.length)bins.delete(k)}
   }
  }
  report.calls=report.visible=report.triangles=0
  for(const [k,q]of pool)q.mesh.visible=false
  for(const [k,{name,L,kind,parts,face24}]of bins){
   let q=pool.get(k)
   if(!q||parts.length>q.capacity){
    if(q){q.mesh.removeFromParent();q.mesh.dispose();if(kind==='label'||kind==='s3'||kind==='s4')q.mesh.geometry.dispose()}
    q=createPool(k,2**Math.ceil(Math.log2(max(16,parts.length))),kind,name,L,face24==null?null:faceGeo24(name,L,face24))
   }
   const mesh=q.mesh,slot=mesh.geometry.attributes.aSlot,run24=mesh.geometry.attributes.aRun24
   for(let i=0;i<parts.length;i++){
    const it=parts[i];mesh.setMatrixAt(i,it.m);mesh.setColorAt(i,it.c);if(slot)slot.setX(i,it.slot)
    if(run24){const r=it.run;run24.setXYZ(i,r?r[0]:0,r?r[1]:0,r?r[2]:0)}
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   if(slot)slot.needsUpdate=true
   if(run24)run24.needsUpdate=true
   mesh.count=parts.length;mesh.visible=true
   report.triangles+=q.tri*parts.length;report.visible+=parts.length;report.calls++
  }
  report.lod={near,mid,span,stock:stock.length,blend:[1-a,a-z,z],limited,byStore:rooms197}
  report.pool=pool.size
 }

 function dispose(){
  C.disposeRetail20?.()
  for(const {mesh} of pool.values()){
   mesh.dispose()
   if(mesh.geometry.attributes.aSlot)mesh.geometry.dispose()
  }
  for(const g of geometry.values())g.dispose()
  for(const g of Object.values(support))g.dispose()
  for(const m of materials.values())m.dispose()
  stockGeometry197?.dispose();stockTex197?.dispose();dispose199?.();kit.dispose()
 }



 const obs=[],tangent=(x,y,a)=>x*cos(a)+y*sin(a)
 function collide(A,B,gap=0){
  const x=A.x-B.x,y=A.y-B.y,d=abs(cos(A.a-B.a)),v=abs(sin(A.a-B.a))
  return abs(tangent(x,y,A.a))<(A.W+B.W*d+B.D*v)/2+gap&&abs(tangent(x,y,A.a+Q))<(A.D+B.D*d+B.W*v)/2+gap&&abs(tangent(x,y,B.a))<(B.W+A.W*d+A.D*v)/2+gap&&abs(tangent(x,y,B.a+Q))<(B.D+A.D*d+A.W*v)/2+gap
 }
 const toL=([X,Z,a,w,k])=>[X-260,18-Z,a,w,k]
 // Safety units are sunk into their host walls. Keep the face and a
 // clear approach on the occupied side, including the 1F paleyne cabinet.
 const access=(window.sectionFloors12[f-1].safety18||[]).map(([X,Z,a,hydr])=>{
  const [x,y]=at(X-260,18-Z,a,0,-.316)
  return {x,y,a,W:hydr?.844:.721,D:.733}
 })
 report.serviceBays=access.length
 const wallList=edges.map(toL).map(([x,y,a,W,D])=>({x,y,a,W,D:abs(D)||.1,solid:D>0}))
 const cuts=doors.map(toL).map(([x,y,a,W,k])=>({x,y,a,W:W+.26,D:2.42,k}))
 function roomType(type,name){
  if(type==='cos'||type==='jew')return type
  if(type==='lux')return name==='해외 명품 E'?'fashion':name==='해외 명품 F'?'shoe':'bag'
  if(name.includes('신발')||name.includes('슈즈')||name==='스포츠 1')return 'shoe'
  if(name.includes('완구'))return 'toy'
  if(name.includes('체험'))return 'play'
  if(name.includes('패밀리 라운지'))return 'family'
  if(name.includes('핸드백')||name==='여성 컨템포러리 7')return 'bag'
  return 'fashion'
 }
 const shops=zones.map(([type,name,p],index)=>{
  if(f===1?![2,3,4,5,7,8,9,10,11,14,15].includes(index):(!make.has(type)&&name!=='패밀리 라운지'))return null
  const [brand=name,bg=coal,accent=linen,mark='']=identities[f+'_'+(index+1)]||[]
  const category=roomType(type,name),cl=category==='cos'
  const dark=new T.Color(bg).getHSL({}).l<.57
  const wall=cl?name==='화장품 2'?'#302e2c':name==='화장품 1'?K.colors.carcass:cream:category==='bag'?hex(bg,.9):f===6?'#eddfc6':f===5?'#dad3c6':'#d4c9b8'
  const stock=f===6?kids:category==='bag'?leather:f===5?leisure:couture
  const trim=cl?name==='화장품 1'?K.colors.accent:accent:(f===6?bg:category==='shoe'?steel:bronze)
  const record={name,brand,category,index,sets:[]};report.rooms.push(record)
  return {index,name,type,category,p,bg,brand,accent,mark,wall,stock,trim,dark,record,islands:[],signs:[]}
 }).filter(Boolean)
 function fixture(x,y,a,k,type,name){
  if(f===1&&shops.some(s=>s.name===name))return true
  const shop=shops.find(s=>s.name===name),a0={x,y,a,W:type==='cos'?2.42:1.97,D:1.04}
  if(!shop){obs.push(a0);return false}
  shop.islands.push(a0)
  return true
 }
 function inside(F,shop){
  for(const u of [-.5,0,.5])for(const v of [-.5,.5]){
   const [x,y]=at(F.x,F.y,F.a,u*F.W,v*F.D)
   if(!ring(x,y)||!fits(x,y,shop.p)||cores.some(([,,,p])=>pip(x,y,p)))return false
  }
  return !access.some(c=>collide(F,c,.034))&&!cuts.some(c=>collide(F,c,.055))&&!wallList.some(c=>collide(F,c,.018))
 }
 function sign(shop,wall){
  const {name,brand,mark,accent,bg,dark}=shop
  const entry=cuts.filter(t=>t.k==='open'&&[-.33,.33].some(z=>fits(...at(t.x,t.y,t.a,0,z),shop.p)))
  // Favor the door at the mall edge and face the lettering out towards the gallery.
  entry.sort((l,r)=>hypot(l.x-40,l.y-31)-hypot(r.x-40,r.y-31))
  const e=entry[0]
  const signKey=f===6?rot6[shop.index]:null
  if(!e&&!signKey)return
  if(!e&&!wall)return
  const X=e||wall,a=e?e.a+(fits(...at(e.x,e.y,e.a,0,.38),shop.p)?0:PI):wall.a
  const [x,y]=at(X.x,X.y,a,0,e?-.108:-.26)
  const W=signKey?(e?1.8:min(wall.W-.142,1.279)):brand.length>14?2.1:1.79,H=signKey?W/6:.273
  const gr=frame(x,y,a,W,.091,shop,'entrance'),z=e?2.39:1.978
  if(e){
   // Tie into the two doorway returns. The blade stays attached above the accessible opening.
   b(0,2.862,-.1,e.W+.069,.041,.072,shop.trim,2,'metal')
   for(let t of [-1,1]){
    b(t*.343*W,z+H+.023,-.018,.015,2.867-(z+H+.023),.018,coal)
    b(t*.343*W,2.866,-.052,.043,.026,.144,shop.trim,1,'metal')
   }
  }
  b(0,z-.025,0,W+.04,H+.05,.075,shop.trim)
  b(0,z,.04,W,H,.021,bg)
  if(signKey)arts.push([signKey,gr.m.clone().multiply(transform(0,z+H*.5,.054,1,1,1)),W,H])
  else print(brand,0,z,.053,W,H,bg,dark?paper:ink,0,2,'sign',mark)
 }
 function anchor(shop){
  // On plain walls, position a cabinet behind the merchandising line, facing the room.
  const options=[]
  for(const edge of wallList){
   if(!edge.solid||edge.W<1.57)continue
   for(const turn of [0,PI]){
    const a=edge.a+turn,D=.448,W=min(3.3,edge.W-.35)
    for(const u of [0,-1,1]){
     const [x,y]=at(edge.x,edge.y,a,u*(edge.W-W-.2)/2,-edge.D*.5-D/2-.039)
     const P={x,y,a,W,D}
     if(!fits(x,y,shop.p)||nearShow(x,y,.38)||obs.some(q=>collide(P,q,.14))||!inside(P,shop))continue
     let score=W-1.09*shop.islands.filter(q=>collide(P,q,.65)).length
     options.push({...P,score})
    }
   }
  }
  if(f===1&&shop.name==='화장품 1'){
   const pal={x:7.75,y:43.05,a:-Q,W:2.478,D:.438,score:10}
   if(inside(pal,shop))options.push(pal)
  }
  options.sort((l,r)=>r.score-l.score)
  return options[0]
 }
 function addBacking(shop,P){
  obs.push(P)
  frame(P.x,P.y,P.a,P.W,P.D,shop,'show-wall')
  field(P.x,P.y,P.W*1.27,1.23,P.a,.53,true)
  cabinet(shop,P.W,P.D)
  shop.record.wall=[P.x,P.y,P.a,P.W,P.D]
 }
 const layouts195={"1_2":[[[9.001,50.494,1.5708,2.16,1.518,0],[9.001,53.895,1.5708,2.16,1.518,0],[9.001,56.091,1.5708,2.16,1.518,0],[11.749,50.494,1.5708,2.16,1.518,0],[11.749,53.895,1.5708,2.16,1.518,0],[11.749,56.091,1.5708,2.16,1.518,0]],[9.399741654530429,59.86844298253237,6.054592653589793,3.3,0.448]],"1_3":[[[7.786,36.18,0,2.42,1.04,0],[7.786,38.45,0,2.42,1.04,0],[5.625,43.5,1.5708,2.42,1.04,0]],[7.75,43.05,-1.5707963267948966,2.478,0.438]],"1_4":[[[13.03125,11.8625,-1.11749,2.42,1.04,0],[16.64375,11.8625,-1.05842,2.42,1.04,0],[6.00019,15.63473,1.5708,2.42,1.04,0],[9.41875,16.7175,1.5708,2.42,1.04,0],[13.03125,16.7175,1.5708,2.42,1.04,0],[9.41875,21.5725,1.5708,2.42,1.04,0],[13.03125,21.5725,1.5708,2.42,1.04,0],[12.061,8.625,0,2.42,1.04,0],[9.014,13.165,0,2.42,1.04,0],[6.91,20.6,1.5708,2.42,1.04,0]],[7.510810317077596,10.724016181084853,-2.712,1.4529999999999998,0.448]],"1_5":[[[13.06,1.52,-0.61,2.16,1.04,0]],[15.086833496078395,2.9862243238367783,0.61,2.115,0.426]],"1_8":[[[70.65,7.10375,1.04231,2.42,1.04,0],[63.53,11.93125,1.06381,2.42,1.04,0],[67.09,11.93125,1.12131,2.42,1.04,0],[70.65,11.93125,1.16775,2.42,1.04,0],[67.09,16.75875,1.5708,2.42,1.04,0],[70.65,16.75875,1.5708,2.42,1.04,0],[67.09,21.58625,1.5708,2.42,1.04,0],[70.65,21.58625,1.5708,2.42,1.04,0]],[74.48370532305792,17.48450111895683,-0.139,1.447,0.448]],"1_9":[[[65.35,2.4,-0.61,2.16,1.04,0]],[62.8931665039216,4.726224323836778,-0.61,2.115,0.426]],"1_10":[[[70.649,34.486,0,2.15,1.424,0],[70.649,37.14,0,2.15,1.424,0],[70.649,39.794,0,2.058,1.424,0],[72.743,39.794,0,2.058,1.424,0]],[72.26299999247085,43.79507393337294,1.571,3.3,0.448]],"1_11":[[[66.949,50.566,0,2.16,1.518,0],[66.949,56.062,0,2.16,1.518,0],[69.145,50.566,0,2.16,1.518,0],[69.145,53.314,0,2.252,1.518,0],[69.145,56.062,0,2.16,1.518,0],[68.401,58.6625,0,2.122,1.253,0],[71.2775,59.0875,1.5708,2.122,1.16,0]],[71.73700000752915,54.76007393337294,-1.571,3.3,0.448]],"2_0":[[[33.4955,72.142,1.5708,2.058,1.424,0],[33.4955,74.236,1.5708,2.058,1.424,0],[36.1495,66.749,1.5708,2.058,1.424,0],[36.1495,68.843,1.5708,2.058,1.424,0],[36.1495,72.142,1.5708,2.058,1.424,0],[38.8035,68.843,1.5708,2.058,1.424,0],[38.8035,72.142,1.5708,2.058,1.424,0],[38.8035,74.236,1.5708,2.058,1.424,0],[41.4575,68.843,1.5708,2.058,1.424,0],[41.4575,72.142,1.5708,2.058,1.424,0],[41.4575,74.236,1.5708,2.058,1.424,0],[44.1115,66.749,1.5708,2.058,1.424,0],[44.1115,68.843,1.5708,2.058,1.424,0],[44.1115,72.142,1.5708,2.058,1.424,0],[44.1115,74.236,1.5708,2.058,1.424,0],[33.135,69.2875,0,2.03,1.16,0],[33.135,77.055,0,2.03,1.16,0],[38.472,77.055,0,2.03,1.16,0],[40.538,77.055,0,2.03,1.16,0],[43.809,77.055,0,2.03,1.16,0],[45.875,77.055,0,2.03,1.16,0]],[47.73700000752915,73.57907393337295,-1.571,3.3,0.448]],"2_1":[[[10.8225,52.7665,1.5708,2.058,1.424,0],[10.8225,56.0655,1.5708,2.058,1.424,0],[10.8225,58.1595,1.5708,2.058,1.424,0],[13.4765,50.6725,1.5708,2.426,1.424,0],[13.4765,56.0655,1.5708,2.058,1.424,0],[9.135,49.7,0,2.03,1.253,0]],[8.262999992470853,54.300073933372936,1.571,3.3,0.448]],"2_2":[[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]],[6.024852133257162,35.2629999698835,3.142,3.3,0.448]],"2_3":[[[5.4955,19.382,1.5708,2.058,1.424,0],[5.4955,22.681,1.5708,2.058,1.424,0],[8.1495,11.895,1.5708,2.058,1.424,0],[8.1495,13.989,1.5708,2.058,1.424,0],[8.1495,17.288,1.5708,2.058,1.424,0],[8.1495,19.382,1.5708,2.058,1.424,0],[8.1495,22.681,1.5708,2.058,1.424,0],[10.8035,8.596,1.5708,2.058,1.424,0],[10.8035,11.895,1.5708,2.058,1.424,0],[10.8035,13.989,1.5708,2.058,1.424,0],[10.8035,17.288,1.5708,2.058,1.424,0],[10.8035,19.382,1.5708,2.058,1.424,0],[13.4575,6.502,1.5708,2.058,1.424,0],[13.4575,8.596,1.5708,2.058,1.424,0],[13.4575,11.895,1.5708,2.058,1.424,0],[13.4575,13.989,1.5708,2.058,1.424,0],[13.4575,17.288,1.5708,2.058,1.424,0],[13.4575,19.382,1.5708,2.058,1.424,0],[13.4575,22.681,1.5708,2.058,1.703,0],[16.1115,6.502,1.5708,2.058,1.424,0],[16.1115,8.596,1.5708,2.058,1.424,0],[16.1115,11.895,1.5708,2.058,1.424,0],[12.545,1.96333,-0.87268,1.97,1.04,0],[19.04,6.9485,1.5708,2.03,1.16,0]],[10.953044835584011,4.305723488658066,0.551,1.4460000000000002,0.448]],"2_4":[[[17.165,-1.483,0,2.16,1.518,0],[17.165,1.265,0,2.16,1.518,0],[20.566,-4.231,0,2.16,1.518,0],[20.566,-1.483,0,2.16,1.518,0],[20.566,1.265,0,2.16,1.518,0],[22.762,-4.231,0,2.16,1.518,0],[22.762,-1.483,0,2.16,1.518,0],[22.762,1.265,0,2.16,1.518,0],[31.76,-9.727,0,2.16,1.89,0],[33.956,-9.727,0,2.16,1.89,0],[37.357,-6.979,0,2.16,1.518,0],[37.357,-4.231,0,2.16,1.518,0],[39.553,-9.727,0,2.16,1.518,0],[39.553,-6.979,0,2.16,1.518,0],[39.553,-4.231,0,2.16,1.518,0],[42.954,-9.727,0,2.16,1.518,0],[42.954,-6.979,0,2.16,1.518,0],[42.6,-3.442,1.5708,2.398,1.532,0],[21.856,4.1125,0,2.058,1.703,0]],[26.5370000075291,-6.199926066627058,-1.571,3.3,0.448]],"2_5":[[[46.387,-9.387,0,2.16,1.518,0],[46.387,-6.639,0,2.16,1.518,0],[48.583,-9.387,0,2.16,1.518,0],[48.583,-6.639,0,2.16,1.518,0],[51.984,-6.639,0,2.16,1.518,0],[54.18,-6.639,0,2.16,1.518,0],[54.18,-3.891,0,2.528,1.518,0],[60.686,-0.185,0,2.03,1.16,0],[62.752,-0.185,0,2.03,1.532,0],[57.9315,-5.5625,0,2.03,1.253,0],[57.9315,-2.575,0,2.306,1.16,0]],[60.46387811835991,-4.518928653280854,-0.899,1.451,0.448]],"2_6":[[[61.877,6.355,0,2.16,1.518,0],[64.073,6.355,0,2.16,1.518,0],[64.073,9.103,0,2.16,1.518,0],[64.073,11.851,0,2.16,1.518,0],[67.474,3.607,0,2.528,1.518,0],[67.474,6.355,0,2.16,1.518,0],[67.474,9.103,0,2.16,1.518,0],[67.474,11.851,0,2.16,1.518,0],[67.474,14.599,0,2.16,1.518,0],[67.474,17.347,0,2.16,1.518,0],[67.474,20.095,0,2.16,1.518,0],[69.67,6.355,0,2.16,1.518,0],[69.67,9.103,0,2.16,1.518,0],[69.67,11.851,0,2.16,1.518,0],[69.67,14.599,0,2.16,1.518,0],[69.67,17.347,0,2.16,1.518,0],[69.67,20.095,0,2.16,1.518,0],[73.071,22.843,0,2.16,1.704,0],[66.535,22.7875,0,2.03,1.439,0],[72.875,12.3055,1.5708,2.122,1.439,0],[73.059,20.0535,0,2.058,1.424,0]],[74.18658424751511,16.076127546843598,-0.184,1.4500000000000002,0.448]],"2_7":[[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.16,0]],[73.9748521332572,35.2629999698835,3.142,3.3,0.448]],"2_8":[[[70.96,49.7,0,1.97,1.04,0]],[67.95000000000003,51.635000000000005,0,1.925,0.426]],"3_0":[[[32.7765,72.082,1.5708,2.034,1.313,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[45.875,77.055,0,2.03,1.16,0]],[47.73700000752915,73.57907393337295,-1.571,3.3,0.448]],"3_1":[[[10.847,52.627,0,2.16,1.518,0],[10.847,55.375,0,2.16,1.518,0],[10.847,58.123,0,2.16,1.518,0],[13.043,52.627,0,2.16,1.518,0],[13.043,55.375,0,2.16,1.518,0],[13.043,58.123,0,2.16,1.518,0],[9.135,49.7,0,2.03,1.253,0]],[8.262999992470853,54.300073933372936,1.571,3.3,0.448]],"3_2":[[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]],[6.024852133257162,35.2629999698835,3.142,3.3,0.448]],"3_3":[[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[13.4575,20.9525,1.5708,2.058,1.424,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0]],[9.312462835306793,6.968973443633395,-2.589,1.459,0.448]],"3_4":[[[16.847,0.414,1.5708,2.528,1.518,0],[19.595,-2.987,1.5708,2.16,1.518,0],[19.595,0.414,1.5708,2.16,1.518,0],[19.595,2.61,1.5708,2.16,1.518,0],[22.343,-5.183,1.5708,2.16,1.518,0],[22.343,-2.987,1.5708,2.16,1.518,0],[22.343,0.414,1.5708,2.16,1.518,0],[22.343,2.61,1.5708,2.16,1.518,0],[36.083,-2.987,1.5708,2.528,1.518,0],[38.831,-10.78,1.5708,2.16,1.518,0],[38.831,-8.584,1.5708,2.16,1.518,0],[38.831,-5.183,1.5708,2.16,1.518,0],[38.831,-2.987,1.5708,2.16,1.518,0],[41.579,-10.78,1.5708,2.16,1.518,0],[41.579,-8.584,1.5708,2.16,1.518,0],[41.579,-5.183,1.5708,2.16,1.518,0],[41.579,-2.987,1.5708,2.16,1.518,0],[32.432,-10.085,0,2.03,1.532,0],[35.703,-7.695,0,2.03,1.532,0]],[26.5370000075291,-6.199926066627058,-1.571,3.3,0.448]],"3_5":[[[45.712,-6.41325,0,2.034,1.313,0],[47.782,-8.95625,0,2.034,1.313,0],[47.782,-6.41325,0,2.034,1.313,0],[51.057,-8.95625,0,2.034,1.313,0],[51.057,-6.41325,0,2.034,1.313,0],[53.127,-6.41325,0,2.034,1.313,0],[53.127,-3.87025,0,2.034,1.313,0],[56.402,-6.41325,0,2.034,1.313,0],[56.402,-3.87025,0,2.034,1.313,0],[58.472,-3.87025,0,2.034,1.313,0],[58.472,-1.32725,0,2.402,1.313,0],[61.747,1.21575,0,2.034,1.313,0],[44.8375,-2.5855,1.5708,2.398,1.532,0],[64.555,0.169,1.5708,2.398,1.16,0],[60.712,3.75875,0,2.034,1.313,0]],[62.91625572916241,-2.5812397722397735,2.242,1.451,0.448]],"3_6":[[[63.621,6.462,1.5708,2.034,1.313,0],[63.621,8.532,1.5708,2.034,1.313,0],[63.621,11.807,1.5708,2.034,1.313,0],[66.164,6.462,1.5708,2.034,1.313,0],[66.164,8.532,1.5708,2.034,1.313,0],[66.164,11.807,1.5708,2.034,1.313,0],[66.164,13.877,1.5708,2.034,1.313,0],[66.164,17.152,1.5708,2.034,1.313,0],[66.164,19.222,1.5708,2.034,1.313,0],[66.164,22.497,1.5708,2.034,1.313,0],[68.707,6.462,1.5708,2.034,1.313,0],[68.707,8.532,1.5708,2.034,1.313,0],[68.707,11.807,1.5708,2.034,1.313,0],[68.707,13.877,1.5708,2.034,1.313,0],[68.707,17.152,1.5708,2.034,1.313,0],[68.707,19.222,1.5708,2.034,1.313,0],[71.25,8.532,1.5708,2.034,1.313,0],[71.25,11.807,1.5708,2.034,1.313,0],[71.25,13.877,1.5708,2.034,1.313,0],[71.25,17.152,1.5708,2.034,1.313,0],[71.25,19.222,1.5708,2.034,1.313,0],[71.25,22.497,1.5708,2.034,1.313,0],[73.793,22.497,1.5708,2.402,1.313,0],[67.51,1.98167,0.87406,2.062,1.319,0],[60.925,6.9685,1.5708,2.03,1.16,0]],[74.18658424751511,16.076127546843598,-0.184,1.4500000000000002,0.448]],"3_7":[[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.532,0]],[73.9748521332572,35.2629999698835,3.142,3.3,0.448]],"3_8":[[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[69.145,56.749,0,2.16,1.518,0]],[70.07499999999999,59.337,0,3.3,0.448]],"4_0":[[[32.7765,72.082,1.5708,2.034,1.313,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[45.875,77.055,0,2.03,1.16,0]],[47.73700000752915,73.57907393337295,-1.571,3.3,0.448]],"4_1":[[[10.847,52.627,0,2.16,1.518,0],[10.847,55.375,0,2.16,1.518,0],[10.847,58.123,0,2.16,1.518,0],[13.043,52.627,0,2.16,1.518,0],[13.043,55.375,0,2.16,1.518,0],[13.043,58.123,0,2.16,1.518,0],[9.135,49.7,0,2.03,1.253,0]],[8.262999992470853,54.300073933372936,1.571,3.3,0.448]],"4_2":[[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]],[6.024852133257162,35.2629999698835,3.142,3.3,0.448]],"4_3":[[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[13.4575,20.9525,1.5708,2.058,1.424,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0]],[9.312462835306793,6.968973443633395,-2.589,1.459,0.448]],"4_4":[[[16.847,0.414,1.5708,2.528,1.518,0],[19.595,-2.987,1.5708,2.16,1.518,0],[19.595,0.414,1.5708,2.16,1.518,0],[19.595,2.61,1.5708,2.16,1.518,0],[22.343,-5.183,1.5708,2.16,1.518,0],[22.343,-2.987,1.5708,2.16,1.518,0],[22.343,0.414,1.5708,2.16,1.518,0],[22.343,2.61,1.5708,2.16,1.518,0],[36.083,-2.987,1.5708,2.528,1.518,0],[38.831,-10.78,1.5708,2.16,1.518,0],[38.831,-8.584,1.5708,2.16,1.518,0],[38.831,-5.183,1.5708,2.16,1.518,0],[38.831,-2.987,1.5708,2.16,1.518,0],[41.579,-10.78,1.5708,2.16,1.518,0],[41.579,-8.584,1.5708,2.16,1.518,0],[41.579,-5.183,1.5708,2.16,1.518,0],[41.579,-2.987,1.5708,2.16,1.518,0],[32.432,-10.085,0,2.03,1.532,0],[35.703,-7.695,0,2.03,1.532,0]],[26.5370000075291,-6.199926066627058,-1.571,3.3,0.448]],"4_5":[[[45.712,-6.41325,0,2.034,1.313,0],[47.782,-8.95625,0,2.034,1.313,0],[47.782,-6.41325,0,2.034,1.313,0],[51.057,-8.95625,0,2.034,1.313,0],[51.057,-6.41325,0,2.034,1.313,0],[53.127,-6.41325,0,2.034,1.313,0],[53.127,-3.87025,0,2.034,1.313,0],[56.402,-6.41325,0,2.034,1.313,0],[56.402,-3.87025,0,2.034,1.313,0],[58.472,-3.87025,0,2.034,1.313,0],[58.472,-1.32725,0,2.402,1.313,0],[61.747,1.21575,0,2.034,1.313,0],[44.8375,-2.5855,1.5708,2.398,1.532,0],[64.555,0.169,1.5708,2.398,1.16,0],[60.712,3.75875,0,2.034,1.313,0]],[62.91625572916241,-2.5812397722397735,2.242,1.451,0.448]],"4_6":[[[63.621,6.462,1.5708,2.034,1.313,0],[63.621,8.532,1.5708,2.034,1.313,0],[63.621,11.807,1.5708,2.034,1.313,0],[66.164,6.462,1.5708,2.034,1.313,0],[66.164,8.532,1.5708,2.034,1.313,0],[66.164,11.807,1.5708,2.034,1.313,0],[66.164,13.877,1.5708,2.034,1.313,0],[66.164,17.152,1.5708,2.034,1.313,0],[66.164,19.222,1.5708,2.034,1.313,0],[66.164,22.497,1.5708,2.034,1.313,0],[68.707,6.462,1.5708,2.034,1.313,0],[68.707,8.532,1.5708,2.034,1.313,0],[68.707,11.807,1.5708,2.034,1.313,0],[68.707,13.877,1.5708,2.034,1.313,0],[68.707,17.152,1.5708,2.034,1.313,0],[68.707,19.222,1.5708,2.034,1.313,0],[71.25,8.532,1.5708,2.034,1.313,0],[71.25,11.807,1.5708,2.034,1.313,0],[71.25,13.877,1.5708,2.034,1.313,0],[71.25,17.152,1.5708,2.034,1.313,0],[71.25,19.222,1.5708,2.034,1.313,0],[71.25,22.497,1.5708,2.034,1.313,0],[73.793,22.497,1.5708,2.402,1.313,0],[67.51,1.98167,0.87406,2.062,1.319,0],[60.925,6.9685,1.5708,2.03,1.16,0]],[74.18658424751511,16.076127546843598,-0.184,1.4500000000000002,0.448]],"4_7":[[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.532,0]],[73.9748521332572,35.2629999698835,3.142,3.3,0.448]],"4_8":[[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[69.145,56.749,0,2.16,1.518,0]],[70.07499999999999,59.337,0,3.3,0.448]],"5_0":[[[32.7765,72.082,1.5708,2.034,1.313,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[45.875,77.055,0,2.03,1.16,0]],[47.73700000752915,73.57907393337295,-1.571,3.3,0.448]],"5_1":[[[10.847,52.627,0,2.16,1.518,0],[10.847,55.375,0,2.16,1.518,0],[10.847,58.123,0,2.16,1.518,0],[13.043,52.627,0,2.16,1.518,0],[13.043,55.375,0,2.16,1.518,0],[13.043,58.123,0,2.16,1.518,0],[9.135,49.7,0,2.03,1.253,0]],[8.262999992470853,54.300073933372936,1.571,3.3,0.448]],"5_2":[[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]],[6.024852133257162,35.2629999698835,3.142,3.3,0.448]],"5_3":[[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[13.4575,20.9525,1.5708,2.058,1.424,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0]],[9.312462835306793,6.968973443633395,-2.589,1.459,0.448]],"5_4":[[[16.847,0.414,1.5708,2.528,1.518,0],[19.595,-2.987,1.5708,2.16,1.518,0],[19.595,0.414,1.5708,2.16,1.518,0],[19.595,2.61,1.5708,2.16,1.518,0],[22.343,-5.183,1.5708,2.16,1.518,0],[22.343,-2.987,1.5708,2.16,1.518,0],[22.343,0.414,1.5708,2.16,1.518,0],[22.343,2.61,1.5708,2.16,1.518,0],[36.083,-2.987,1.5708,2.528,1.518,0],[38.831,-10.78,1.5708,2.16,1.518,0],[38.831,-8.584,1.5708,2.16,1.518,0],[38.831,-5.183,1.5708,2.16,1.518,0],[38.831,-2.987,1.5708,2.16,1.518,0],[41.579,-10.78,1.5708,2.16,1.518,0],[41.579,-8.584,1.5708,2.16,1.518,0],[41.579,-5.183,1.5708,2.16,1.518,0],[41.579,-2.987,1.5708,2.16,1.518,0],[32.432,-10.085,0,2.03,1.532,0],[35.703,-7.695,0,2.03,1.532,0]],[26.5370000075291,-6.199926066627058,-1.571,3.3,0.448]],"5_5":[[[45.712,-6.41325,0,2.034,1.313,0],[47.782,-8.95625,0,2.034,1.313,0],[47.782,-6.41325,0,2.034,1.313,0],[51.057,-8.95625,0,2.034,1.313,0],[51.057,-6.41325,0,2.034,1.313,0],[53.127,-6.41325,0,2.034,1.313,0],[53.127,-3.87025,0,2.034,1.313,0],[56.402,-6.41325,0,2.034,1.313,0],[56.402,-3.87025,0,2.034,1.313,0],[58.472,-3.87025,0,2.034,1.313,0],[58.472,-1.32725,0,2.402,1.313,0],[61.747,1.21575,0,2.034,1.313,0],[44.8375,-2.5855,1.5708,2.398,1.532,0],[64.555,0.169,1.5708,2.398,1.16,0],[60.712,3.75875,0,2.034,1.313,0]],[62.91625572916241,-2.5812397722397735,2.242,1.451,0.448]],"5_6":[[[63.621,6.462,1.5708,2.034,1.313,0],[63.621,8.532,1.5708,2.034,1.313,0],[63.621,11.807,1.5708,2.034,1.313,0],[66.164,6.462,1.5708,2.034,1.313,0],[66.164,8.532,1.5708,2.034,1.313,0],[66.164,11.807,1.5708,2.034,1.313,0],[66.164,13.877,1.5708,2.034,1.313,0],[66.164,17.152,1.5708,2.034,1.313,0],[66.164,19.222,1.5708,2.034,1.313,0],[66.164,22.497,1.5708,2.034,1.313,0],[68.707,6.462,1.5708,2.034,1.313,0],[68.707,8.532,1.5708,2.034,1.313,0],[68.707,11.807,1.5708,2.034,1.313,0],[68.707,13.877,1.5708,2.034,1.313,0],[68.707,17.152,1.5708,2.034,1.313,0],[68.707,19.222,1.5708,2.034,1.313,0],[71.25,8.532,1.5708,2.034,1.313,0],[71.25,11.807,1.5708,2.034,1.313,0],[71.25,13.877,1.5708,2.034,1.313,0],[71.25,17.152,1.5708,2.034,1.313,0],[71.25,19.222,1.5708,2.034,1.313,0],[71.25,22.497,1.5708,2.034,1.313,0],[73.793,22.497,1.5708,2.402,1.313,0],[67.51,1.98167,0.87406,2.062,1.319,0],[60.925,6.9685,1.5708,2.03,1.16,0]],[74.18658424751511,16.076127546843598,-0.184,1.4500000000000002,0.448]],"5_7":[[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.532,0]],[73.9748521332572,35.2629999698835,3.142,3.3,0.448]],"5_8":[[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[69.145,56.749,0,2.16,1.518,0]],[70.07499999999999,59.337,0,3.3,0.448]],"6_0":[[[34.159,66.749,1.5708,2.058,1.424,0],[34.159,68.843,1.5708,2.058,1.424,0],[34.159,72.142,1.5708,2.058,1.424,0],[34.159,74.236,1.5708,2.058,1.424,0],[36.813,66.749,1.5708,2.058,1.424,0],[36.813,68.843,1.5708,2.058,1.424,0],[36.813,72.142,1.5708,2.058,1.424,0],[39.467,68.843,1.5708,2.058,1.424,0],[39.467,72.142,1.5708,2.058,1.424,0],[39.467,74.236,1.5708,2.058,1.424,0],[42.121,68.843,1.5708,2.058,1.424,0],[42.121,72.142,1.5708,2.058,1.424,0],[42.121,74.236,1.5708,2.058,1.424,0],[44.775,66.749,1.5708,2.058,1.424,0],[44.775,68.843,1.5708,2.058,1.424,0],[44.775,72.142,1.5708,2.058,1.424,0],[44.775,74.236,1.5708,2.058,1.424,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.16,0],[40.538,77.055,0,2.03,1.16,0],[43.809,77.055,0,2.03,1.16,0],[45.875,77.055,0,2.03,1.16,0]],[47.73700000752915,73.57907393337295,-1.571,3.3,0.448]],"6_1":[[[10.847,52.627,0,2.16,1.518,0],[10.847,55.375,0,2.16,1.518,0],[10.847,58.123,0,2.16,1.518,0],[13.043,52.627,0,2.16,1.518,0],[13.043,55.375,0,2.16,1.518,0],[13.043,58.123,0,2.16,1.518,0],[9.135,49.7,0,2.03,1.253,0]],[8.262999992470853,54.300073933372936,1.571,3.3,0.448]],"6_2":[[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]],[6.024852133257162,35.2629999698835,3.142,3.3,0.448]],"6_3":[[[12.845,2.58333,-0.88069,1.97,1.04,0],[12.545,5.97,-0.96469,1.97,1.04,0],[15.963,5.97,-0.90114,1.97,1.04,0],[9.127,9.97667,-1.11791,1.97,1.04,0],[15.963,9.97667,-1.01219,1.97,1.04,0],[9.127,13.98333,1.5708,1.97,1.04,0],[12.545,13.98333,1.5708,1.97,1.04,0],[5.709,17.99,1.5708,1.97,1.04,0],[9.127,17.99,1.5708,1.97,1.04,0],[5.709,21.99667,1.5708,1.97,1.04,0],[9.127,21.99667,1.5708,1.97,1.04,0]],null],"6_5":[[[49.355,-6.97,0.28467,1.97,1.04,0],[53.23167,-6.97,0.39241,1.97,1.04,0],[53.23167,-3.85667,0.42993,1.97,1.04,0],[57.10833,-3.85667,0.53516,1.97,1.04,0],[64.86167,-0.74333,0.76798,1.97,1.04,0]],[62.91625572916241,-2.5812397722397735,2.242,1.451,0.448]],"6_6":[[[63.344,5.023,1.5708,2.16,1.518,0],[63.344,8.424,1.5708,2.16,1.518,0],[63.344,10.62,1.5708,2.16,1.518,0],[66.092,2.827,1.5708,2.16,1.518,0],[66.092,5.023,1.5708,2.16,1.518,0],[66.092,8.424,1.5708,2.16,1.518,0],[66.092,10.62,1.5708,2.16,1.518,0],[66.092,14.021,1.5708,2.16,1.518,0],[66.092,19.618,1.5708,2.436,1.518,0],[68.84,5.023,1.5708,2.16,1.518,0],[68.84,8.424,1.5708,2.16,1.518,0],[68.84,10.62,1.5708,2.16,1.518,0],[68.84,14.021,1.5708,2.16,1.518,0],[68.84,16.217,1.5708,2.16,1.518,0],[68.84,19.618,1.5708,2.16,1.518,0],[71.588,10.62,1.5708,2.528,1.518,0],[71.588,19.618,1.5708,2.16,1.518,0],[71.588,21.814,1.5708,2.16,1.518,0],[74.336,21.814,1.5708,2.528,1.518,0],[72.905,13.825,0,2.398,1.439,0],[66.535,22.7875,0,2.03,1.439,0]],[74.18658424751511,16.076127546843598,-0.184,1.4500000000000002,0.448]],"6_7":[[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.532,0]],[73.9748521332572,35.2629999698835,3.142,3.3,0.448]],"6_8":[[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[69.145,56.749,0,2.16,1.518,0]],[70.07499999999999,59.337,0,3.3,0.448]]}

 // R19.5: select contiguous modules in runs of two, with an aisle after
 // each run. The 1.2 m gap is measured between the full envelopes.
 function infill195(shop,wall,live){
  const {p,category:cat,record}=shop,[l,b,r,t]=bounds(p[0])
  const area=poly=>abs(poly.reduce((n,[x,y],j)=>{const [a,b]=poly[(j+1)%poly.length];return n+x*b-a*y},0)/2)
  const A=area(p[0])-p.slice(1).reduce((n,z)=>n+area(z),0)
  record.area=+A.toFixed(2)
  const cosme=cat==='cos',premium=f===2||cat==='jew'
  const old=live.slice(),ret=obs.filter(o=>!live.includes(o))
  const frontage=wall?wall.W*wall.D:0,metric=li=>li.reduce((s,i)=>s+i.W*i.D,frontage)
  record.before=+metric(old).toFixed(2)

  // Cached layout. Only left/right wall-supported cases need the CAD
  // anchor. Generated from both axes and four pitch searches per room.
  const freeze=layouts195[f+'_'+shop.index]
  if(!freeze)return
  const [placed,back]=freeze
  for(const piece of live){let i=obs.indexOf(piece);if(i>=0)obs.splice(i,1)}
  live.length=0
  for(const [x,y,a,W,D,b]of placed){
   const P={x,y,a,W,D,back:!!b}
   obs.push(P);live.push(P)
  }
  if(!wall&&back){const [x,y,a,W,D]=back;return {x,y,a,W,D}}
 }
 // R19.7: commissioned counters share a back or gable with a low case (0),
 // are fitted to a wall (1), or stand alone with full aisle clearance (2).
 // Values are local x, y, angle, width, depth and mount. Kept out of doors,
 // hose cabinet approaches and changing-room clearances.
 const addOnTable197={"1_2":[[14.095923,51.404916,4.712593,2.47,0.66,1],[14.235952,55.819944,4.712593,0.94,0.38,1]],"1_3":[[7.822,39.694,0.0,2.492,1.38,0],[9.33,33.14,0.0,2.2,1.18,2],[4.69,37.49,1.570796,2.2,1.18,2],[4.566,43.499996,1.5708,2.42,1.01,0],[4.69,40.1,0.0,1.05,0.6,2]],"1_4":[[5.63,20.293995,1.5708,3.176,1.452,0],[11.84725,16.879496,1.5708,2.744,1.26,0],[11.84725,21.572496,1.5708,2.42,1.26,0],[8.29975,16.717496,1.5708,2.42,1.13,0],[5.958442,23.495561,0.01,3.15,0.76,1],[10.418669,5.915679,-2.53,1.96,0.94,1],[15.695607,13.54814,2.083173,1.38,1.04,0],[9.014,13.999,0.0,2.42,0.56,0],[9.418757,19.7635,4.712393,1.13,1.04,0],[9.418744,23.3215,4e-06,1.04,1.01,0],[13.81,8.625,-1.570796,1.04,1.01,0],[10.78,10.78,0.0,1.25,0.77,2],[6.000184,17.15873,4e-06,1.04,0.56,0],[17.363927,10.582146,-2.629216,1.04,0.45,0],[6.000195,14.16573,3.141596,1.04,0.45,0],[8.75,7.59,0.0,0.92,0.42,2]],"1_5":[[18.925587,6.633638,0.611,2.71,0.91,1]],"1_8":[[67.66,8.57,0.0,2.78,1.46,2],[74.112,21.33,0.0,3.356,1.46,2],[69.466,17.154746,1.5708,3.356,1.26,0],[69.466,21.694246,1.5708,2.636,1.26,0],[73.17,14.95,1.570796,2.2,1.18,2],[66.031,16.758746,1.5708,2.42,1.01,0],[66.031,21.586246,1.5708,2.42,1.01,0],[69.72645,12.325041,1.16775,2.42,0.9,0],[66.235264,12.343593,1.12131,2.42,0.79,0],[64.408351,13.512699,1.06381,1.13,1.04,0],[72.59,10.31,1.570796,1.25,0.77,2],[73.490503,23.580014,-0.022,1.57,0.52,1],[62.79003,10.598951,2.634606,1.04,0.56,0],[64.54571,9.099131,2.531,0.94,0.38,1]],"1_9":[[60.460506,7.054982,-0.61,1.76,0.91,1]],"1_10":[[74.54,36.91,0.0,2.78,1.46,2],[74.706,39.794,0.0,1.8,1.424,0],[74.216667,45.726,0.0,0.94,0.38,1]],"2_1":[[8.373147,58.490096,1.571,2.16,0.68,1]],"2_4":[[42.599994,-1.869,4e-06,1.532,0.68,0],[19.112,-4.231,1.570796,1.518,0.68,0],[38.159,-9.727,1.570796,1.518,0.56,0],[14.028792,0.312559,0.723593,0.94,0.38,1]],"2_5":[[60.064382,5.241038,-0.737,3.07,1.1,1],[50.447,-9.387,-1.570796,1.518,1.5,0],[45.1,-3.99,0.0,1.9,1.05,2],[52.377,-3.891,1.570796,1.518,1.01,0],[59.072,-0.185,1.570796,1.16,1.13,0],[44.933,-6.639,1.570796,1.518,0.68,0],[63.991,-0.185,-1.570796,1.532,0.38,0],[55.484,-6.639,-1.570796,1.518,0.38,0],[52.93,-8.92,0.0,1.05,0.6,2],[61.05,2.1,0.0,1.05,0.6,2]],"2_8":[[67.242,49.654,1.570796,1.122,0.816,2]],"3_4":[[29.17,-8.904,0.0,1.96,0.94,1],[19.594994,4.289,4e-06,1.518,1.13,0],[35.1,-2.987004,1.5708,2.528,0.38,0],[34.924227,-10.323908,-1.677,0.94,0.38,1]],"3_5":[[45.813,-8.95625,3.141593,1.836,1.313,0],[44.837506,-4.1585,3.141596,1.532,0.68,0],[56.897,-1.32725,1.570796,1.313,0.68,0],[52.388,-8.95625,-1.570796,1.313,0.56,0],[57.733,-6.41325,-1.570796,1.313,0.56,0],[64.555005,-1.289,3.141596,1.16,0.45,0],[59.897,-1.32725,-1.570796,1.313,0.38,0],[60.506,1.21575,1.570796,1.313,0.38,0]],"3_6":[[68.706994,20.963,1.5708,1.38,1.313,0]],"3_7":[[70.199995,41.2935,4e-06,1.16,0.38,0]],"4_2":[[9.480005,33.4785,3.141596,1.16,0.38,0]],"4_4":[[29.17,-8.904,0.0,1.96,0.94,1],[19.594994,4.289,4e-06,1.518,1.13,0],[35.1,-2.987004,1.5708,2.528,0.38,0],[34.924227,-10.323908,-1.677,0.94,0.38,1]],"4_5":[[45.813,-8.95625,3.141593,1.836,1.313,0],[44.837506,-4.1585,3.141596,1.532,0.68,0],[56.897,-1.32725,1.570796,1.313,0.68,0],[52.388,-8.95625,-1.570796,1.313,0.56,0],[57.733,-6.41325,-1.570796,1.313,0.56,0],[64.555005,-1.289,3.141596,1.16,0.45,0],[59.897,-1.32725,-1.570796,1.313,0.38,0],[60.506,1.21575,1.570796,1.313,0.38,0]],"4_6":[[66.448938,2.869487,0.87406,2.062,1.38,0]],"4_7":[[70.199995,41.2935,4e-06,1.16,0.38,0]],"4_8":[[70.599,54.001,-1.570796,1.518,0.68,0]],"5_2":[[9.480005,33.4785,3.141596,1.16,0.38,0]],"5_4":[[29.17,-8.904,0.0,1.96,0.94,1],[19.594994,4.289,4e-06,1.518,1.13,0],[35.1,-2.987004,1.5708,2.528,0.38,0],[34.924227,-10.323908,-1.677,0.94,0.38,1]],"5_5":[[45.921,-8.95625,3.141593,1.62,1.313,0],[44.837506,-4.1585,3.141596,1.532,0.68,0],[56.897,-1.32725,1.570796,1.313,0.68,0],[52.388,-8.95625,-1.570796,1.313,0.56,0],[57.733,-6.41325,-1.570796,1.313,0.56,0],[59.748,-3.87025,-1.570796,1.313,0.45,0],[64.555005,-1.254,3.141596,1.16,0.38,0]],"5_6":[[66.448938,2.869487,0.87406,2.062,1.38,0]],"5_7":[[70.199995,41.2935,4e-06,1.16,0.38,0]],"5_8":[[70.599,54.001,-1.570796,1.518,0.68,0]],"6_2":[[9.480005,33.4785,3.141596,1.16,0.38,0]],"6_7":[[70.199995,41.2935,4e-06,1.16,0.38,0]],"6_8":[[70.599,54.001,-1.570796,1.518,0.68,0]]}
 function extra197(shop,live){
  const data=addOnTable197[f+'_'+shop.index]||[]
  return data.map(([x,y,a,W,D,side],j)=>{
   // Open shelves face out, including the second face of a double counter.
   if(!side){
    const host=live.find(q=>collide({x,y,a,W,D},q,.042))
    if(host&&(host.x-x)*sin(a)-(host.y-y)*cos(a)>0)a+=PI
   }
   return {x,y,a,W,D,side,addOn197:true}
  })
 }
 function detail197(shop,{x,y,a,W,D,side,ends1910},n){
  const {category:c,stock:s,trim,wall}=shop
  const k=shop.index+n+f,z=side===0?'return':side===1?'low-wall':'low-island'
  if(side===2)a=faceCase197(shop,{x,y,a})
  const group=frame(x,y,a,W,D,shop,z),cosm=c==='cos',H=cosm?.844:c==='shoe'?.58:.69
  if(f===1&&window.Show18?.clearance(x,y,.5*min(W,D))) (report.testShow197??=[]).push([x,y,W,D])
  stamp(x,y,W-.05,D-.07,a,'rgba(58,40,23,.16)')
  b(0,0,0,W-.096,.073,D-.091,ink)
  b(0,.073,0,W-.049,H-.134,D-.047,wall)
  b(0,H-.061,0,W-.025,.019,D-.023,trim,1,'metal')
  b(0,H-.042,0,W-.008,.042,D-.008,cosm?K.colors.counter:cream)
  for(const u of [-1,1]){
   b(u*(W*.5-.032),.081,0,.019,H-.147,D-.037,trim,1,'metal')
   b(0,H-.139,u*(D*.5-.023),W-.133,.007,.004,warm,1,'light')
  }
  if(ends1910){
   const shoe=c==='shoe',levels=floor((D-.072)/(shoe?.384:.476)),rise=shoe?.205:.253
   const front=D*.5-.012,back=front-.318
   b(0,H,-.17,W-.042,rise*(levels-1)+.04,D-.35,wall)
   for(let i=0;i<levels;i++){
    const y=H+rise*i,key=k+2*i
    if(i)b(0,y-.021,front-.159,W-.025,.021,.318,cream)
    if(shoe)product('shoe',0,y,back+.158,.272,.136,.119,s[key%s.length],.21)
    else for(let j=0;j<2+key%2;j++)product('fold',0,y+j*.064,back+.158,min(W-.052,.356),.064,.253,s[(key+j)%s.length],.021*sin(key+j))
    ticket(.066,y,front-.012,key);report.rows++
   }
  }else if(cosm&&D<.34){
   // Two tapered rooms. Keep the door landing free with shallow side returns.
   b(0,H,-D/2+.016,W-.032,.591,.021,wall)
   for(const u of [-1,1])b(u*(W/2-.023),H,0,.018,.578,D-.039,trim,1,'metal')
   for(let row=0;row<3;row++){
    const h=H+row*.207
    if(row)b(0,h-.016,0,W-.055,.016,D-.033,cream)
    beautyRow(shop,0,h,.012,W-.107,k+row,['lip','parfum','cream','toner','dropper'],0,false)
   }
  }else if(cosm){
   const L=W-.139,slots=max(1,Math.ceil(W/1.19)),pitch=L/slots,skin=shop.brand==='ONYVÈRE'
   for(let j=0;j<slots;j++){
    const x=(j+.5-.5*slots)*pitch,y=H+.017
    b(x,H,0,pitch-.032,.017,D-.13,shop.trim,1,'metal')
    const off=D*.206
    b(x,y,-off,pitch-.062,.066,.136,shop.wall)
    const kit=skin?['parfum','dropper','parfum','box']:n%2?['box','cream','toner','tube19']:['pact','lip','dropper','toner']
    beautyRow(shop,x,y+.066,-off,pitch-.087,k+j,kit,0,false)
    beautyRow(shop,x,y,off,pitch-.087,k+j+1,skin?['parfum','toner']:['cream','lip','pact'],0,true)
    ticket(x+pitch*.24,y,D*.5-.047,k+j)
   }
  }else{
   const rows=D>.77?2:1,step=c==='bag'?.472:c==='shoe'?.384:.476
   const count=max(1,floor((W-.072)/step)),pitch=(W-.1)/count
   for(let j=0;j<rows;j++){
    const z=(j+.5-rows*.5)*D/rows,y=H+(rows===2&&!j?.135:0)
    if(y>H){
     b(0,H,z,W-.126,.117,D*.41,wall)
     b(0,H+.117,z,W-.101,.018,D*.423,trim,1,'metal')
    }
    for(let i=0;i<count;i++){
     const x=(i+.5-count*.5)*pitch,key=k+i*2+j*3,bg=s[key%s.length]
     if(c==='bag'){
      const mini=(i+j+k)%3===1
      product(mini?'clutch':'bag',x,y,z,.328,mini?.179:.304,.147,bg,.12*sin(key))
     }else if(c==='shoe'){
      product(f===3?'heel':'shoe',x,y,z,.272,.136,.119,bg,.21)
     }else{
      for(let q=0;q<2+key%2;q++)product('fold',x,y+q*.064,z,.356,.064,.273,s[(key+q)%s.length],.023*sin(q+key))
     }
     if((i+j)%2===0)ticket(x+.08,y,z+min(.168,D*.44/rows),key)
    }
    report.rows++
   }
  }
 }


 // R19.7 C: retain all displays; reserve the north gallery opening on
 // both wings and the southern family washroom plus its landing.
 const roomC197={"1_3":[{"2":[5.197,42.17,0,2.19,1.04]},{"3":[5.197,43.213,0,2.19,0.978],"2":[4.69,37.3,1.570796,2.58,1.18]}],"1_5":[{},{"0":[18.361713,6.622056,0.611,1.769,0.282]}],"1_9":[{},{"0":[61.165424,6.985654,-0.61,0.573,0.216]}],"1_10":[{},{"2":[74.58,42.298,0,1.49,1.064],"1":[74.219,39.794,0,0.826,1.424]}],"2_2":[{"2":[5.342,42.977,3.141593,2.03,1.253]},{}],"2_4":[{"11":[23.98,-6.907,0,1.93,1.43],"14":[39.61,-4.231,0,2.03,1.518],"2":[21.026,-4.231,0,1.24,1.518]},{"3":[14.128104,0.200144,0.723593,0.94,0.68]}],"2_7":[{"2":[74.538,42.977,3.141593,2.03,1.16]},{}],"3_2":[{"2":[5.342,42.977,3.141593,2.03,1.253]},{}],"3_4":[{"8":[44.08,-10.295,1.570796,2.56,1.02],"11":[39.092,-5.183,1.570796,2.16,1.056],"12":[39.092,-2.987,1.570796,2.16,1.056],"7":[22.342999,2.81,1.5708,2.56,1.518]},{"2":[24.975,2.01,1.570796,1.88,1.23],"0":[29.17,-9.079,0.0,1.96,1.29]}],"4_2":[{"2":[4.514,43.575,1.570796,2.53,0.968]},{}],"4_4":[{"8":[44.08,-10.295,1.570796,2.56,1.02],"11":[39.092,-5.183,1.570796,2.16,1.056],"12":[39.092,-2.987,1.570796,2.16,1.056],"7":[22.342999,2.81,1.5708,2.56,1.518]},{"2":[24.975,2.01,1.570796,1.88,1.23],"0":[29.17,-9.079,0.0,1.96,1.29]}],"5_2":[{"2":[4.514,43.575,1.570796,2.53,0.968]},{}],"5_4":[{"8":[44.08,-10.295,1.570796,2.56,1.02],"11":[39.092,-5.183,1.570796,2.16,1.056],"12":[39.092,-2.987,1.570796,2.16,1.056],"7":[22.342999,2.81,1.5708,2.56,1.518]},{"2":[24.975,2.01,1.570796,1.88,1.23],"0":[29.17,-9.079,0.0,1.96,1.29]}],"6_2":[{"2":[4.514,43.575,1.570796,2.53,0.968]},{}]}
 function positionC197(list,changes){
  for(const [i,[x,y,a,W,D]]of Object.entries(changes||{}))Object.assign(list[i],{x,y,a,W,D})
 }
 const later197=[]
  function register195(shop,live,wall){
  const blocks=C.navBlocks||(C.navBlocks=[]),s=shop.record
  const df=roomC197[f+'_'+shop.index]
  if(df)positionC197(live,df[0])
  const extra=extra197(shop,live)
  if(df)positionC197(extra,df[1])
  if(f===2&&shop.index===0){
   // OH-1W / OH-1E. Preserve both 3 x 3 m shafts and the entire approach
   // to the 1.8 m central door. Four former islands become accessible cases
   // against the outside of the returns. Both suites stay on this floor.
   const move=(i,x,y,a,W,D,back=false)=>Object.assign(live[i],{x,y,a,W,D,back})
   move(2,47.106,66.994,-PI*.5,2.058,1.424)
   move(10,47.106,69.092,-PI*.5,2.058,1.424)
   move(3,36.95,69.375,PI,2.81,.458,true)
   move(12,43.05,69.375,PI,2.81,.458,true)
   move(5,38.774,67.95,PI*.5,1.924,.456,true)
   move(11,41.226,67.95,-PI*.5,1.924,.456,true)
  }
  // Reserve the diagonal ESC-S landing, including both 1.5 m approaches.
  if(shop.index===5&&f>=2&&f<=5){
   if(f===2){
    const p=extra.find(p=>abs(p.x-61.05)<.004&&abs(p.y-2.10)<.004)
    if(p)Object.assign(p,{x:61.45,y:1.22})
   }else{
    for(const p of live){
     if(abs(p.x-60.712)<.004&&abs(p.y-3.759)<.004)Object.assign(p,{x:60.78,y:4.44,a:-.733038,W:2.008,D:.884})
     if(abs(p.x-61.747)<.004&&abs(p.y-1.216)<.004)Object.assign(p,{x:61.85,y:1.18,a:PI,D:.96})
    }
    const p=extra.find(p=>abs(p.x-60.506)<.004&&abs(p.y-1.216)<.004)
    if(p)Object.assign(p,{x:63.25,y:1.08,W:.38,D:1.313,a:PI,ends1910:true})
   }
  }
  // southEnd198 — keep the exact same fixtures, close the south display
  // run and continue the eastern branch. Both drawing and nav use these.
  if(f>=3&&f<=5&&shop.index===5){
   const d=live.find(p=>abs(p.x-44.8375)<.01&&abs(p.y+2.5855)<.01)
   const e=extra.find(p=>abs(p.x-44.8375)<.01&&abs(p.y+4.1585)<.01)
   if(d&&e){
    Object.assign(d,{x:61.60,y:-.40,a:PI})
    Object.assign(e,{x:49.4195,y:-8.95625,a:PI*.5})
   }
  }
  // Keep diagonal corners clear even when the normal rack-to-rack gap passes.
  const omitC197={"2_4":[1],"2_5":[5,2]}
  const indicesC197=omitC197[f+'_'+shop.index]||[]
  for(const pos of indicesC197)extra.splice(pos,1)
  // The bridges between pairs of clothes rails cannot open toward either rail.
  // Rotate the end display within the exact same plan footprint. Limit the
  // depth of all merchandise to the outer 32 cm of the exposed end.
  if(f>=3&&f<=5&&shop.index===5){
   for(const p of extra){
    const nearWest=abs(p.x-49.4195)<.002&&abs(p.y+8.95625)<.002
    const nearEast=abs(p.x-59.897)<.002&&abs(p.y+1.327)<.002
    if(!nearWest&&!(nearEast&&f<5))continue
    Object.assign(p,{W:p.D,D:p.W,a:nearWest?PI:0,ends1910:true})
   }
  }
  for(const p of extra){
    let end
    if(f===2&&shop.index===4&&abs(p.x-42.6)<.004)end=-PI*.5
    if(f===2&&shop.index===4&&abs(p.x-38.159)<.004)end=PI
    if(f>=3&&f<=6&&shop.index===7&&abs(p.x-70.20)<.004)end=PI*.5
    if(f>=3&&f<=5&&shop.index===5&&abs(p.x-64.555)<.004)end=-PI*.5
    if(f===5&&shop.index===5&&abs(p.x-59.748)<.004)end=PI
    if(end!==undefined)Object.assign(p,{W:p.D,D:p.W,a:end,ends1910:true})
  }
  s.extra197=extra.length
  if(extra.length)later197.push([shop,extra])
  const cases=wall?[...live,wall,...extra]:[...live,...extra]
  s.after=+cases.reduce((v,p)=>v+p.W*p.D,0).toFixed(2)
  s.percent=+(100*s.after/s.area).toFixed(1)
  s.islands=live.length;s.layout195=live.map(q=>[q.x,q.y,q.a,q.W,q.D,+!!q.back])
  for(const p of cases)blocks.push({...p,id:'retail'+f+'-'+shop.index+'-'+blocks.length,w:p.W,d:p.D,h:(p===wall||p.back||p.fittingB197)?2.24:1.49,role:'display',space:'plan',type:'retail',shop:shop.name})
 }
 // 19.7 B. Full oriented footprints measured against the installed doors, walls and fire bays.
 // Preserve merchandising IDs, counts and product order. Apply before both drawing and navigation.
 const positionsB197={"1_2":[[9.399742,59.868443,6.054593,3.3,0.448],[[9.001,50.494,1.5708,2.16,1.518,0],[9.001,53.895,1.5708,2.16,1.518,0],[11.749,50.494,1.5708,2.16,1.518,0],[9.001,56.091,1.5708,2.16,1.518,0],[11.749,53.895,1.5708,2.16,1.518,0],[11.749,56.091,1.5708,2.16,1.518,0]]],"1_5":[[15.814333,4.749945,0.611,2.115,0.426],[[13.115503,2.484848,0.611,2.16,1.04,0]]],"1_9":[[63.205621,5.431618,-0.61,2.115,0.426],[[65.865733,3.197865,-0.61,2.16,1.04,0]]],"1_10":[[72.263,43.795074,1.571,3.3,0.448],[[70.649,34.486,0,2.15,1.424,0],[70.649,39.794,0,2.058,1.424,0],[70.649,37.14,0,2.15,1.424,0],[72.743,39.794,0,2.058,1.424,0]]],"1_11":[[71.737,54.760074,-1.571,3.3,0.448],[[66.949,50.566,0,2.16,1.518,0],[66.949,56.062,0,2.16,1.518,0],[69.145,53.314,0,2.252,1.518,0],[69.145,50.566,0,2.16,1.518,0],[69.145,56.062,0,2.16,1.518,0],[68.401,58.6625,0,2.122,1.253,0],[71.2775,59.0875,1.5708,2.122,1.16,0]]],"2_0":[[47.737,73.579074,-1.571,3.3,0.448],[[33.4955,72.142,1.5708,2.058,1.424,0],[33.4955,74.236,1.5708,2.058,1.424,0],[38.8035,68.843,1.5708,2.058,1.424,0],[36.1495,68.843,1.5708,2.058,1.424,0],[38.8035,72.142,1.5708,2.058,1.424,0],[36.1495,66.749,1.5708,2.058,1.424,0],[36.1495,72.142,1.5708,2.058,1.424,0],[38.8035,74.236,1.5708,2.058,1.424,0],[41.4575,74.236,1.5708,2.058,1.424,0],[41.4575,72.142,1.5708,2.058,1.424,0],[41.4575,68.843,1.5708,2.058,1.424,0],[44.1115,66.749,1.5708,2.058,1.424,0],[44.1115,68.843,1.5708,2.058,1.424,0],[44.1115,72.142,1.5708,2.058,1.424,0],[33.135,77.055,0,2.03,1.16,0],[40.538,77.055,0,2.03,1.16,0],[44.1115,74.236,1.5708,2.058,1.424,0],[38.472,77.055,0,2.03,1.16,0],[33.135,69.2875,0,2.03,1.16,0],[43.809,77.055,0,2.03,1.16,0],[45.875,77.055,0,2.03,1.16,0]]],"2_1":[[8.263,54.300074,1.571,3.3,0.448],[[10.8225,52.7665,1.5708,2.058,1.424,0],[10.8225,56.0655,1.5708,2.058,1.424,0],[13.4765,56.0655,1.5708,2.058,1.424,0],[13.4765,50.6725,1.5708,2.426,1.424,0],[10.8225,58.1595,1.5708,2.058,1.424,0],[9.135,49.7,0,2.03,1.253,0]]],"2_2":[[6.024852,35.263,3.142,3.3,0.448],[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]]],"2_7":[[73.974852,35.263,3.142,3.3,0.448],[[74.98,40.0545,1.5708,2.03,1.16,0],[70.2,37.9885,1.5708,2.03,1.16,0],[74.98,43.3255,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,40.0545,1.5708,2.03,1.16,0]]],"2_8":[[67.95,51.821,0,1.925,0.426],[[70.96,49.7,0,1.97,1.04,0]]],"3_0":[[47.737,73.579074,-1.571,3.3,0.448],[[45.875,77.055,0,2.03,1.16,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[32.539528,70.99573,1.571,1.72,1.01,0]]],"3_2":[[6.024852,35.263,3.142,3.3,0.448],[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,40.0545,1.5708,2.03,1.16,0]]],"3_3":[[9.312463,6.968973,-2.589,1.459,0.448],[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[13.634,23.411,0,1.72,1.01,0]]],"3_5":[[62.916256,-2.58124,2.242,1.451,0.448],[[45.712,-6.41325,0,2.034,1.313,0],[47.782,-8.95625,0,2.034,1.313,0],[47.782,-6.41325,0,2.034,1.313,0],[51.057,-8.95625,0,2.034,1.313,0],[51.057,-6.41325,0,2.034,1.313,0],[53.127,-6.41325,0,2.034,1.313,0],[53.127,-3.87025,0,2.034,1.313,0],[56.402,-6.41325,0,2.034,1.313,0],[56.402,-3.87025,0,2.034,1.313,0],[60.712,3.75875,0,2.034,1.313,0],[58.472,-1.32725,0,2.402,1.313,0],[61.747,1.21575,0,2.034,1.313,0],[44.8375,-2.5855,1.5708,2.398,1.532,0],[64.555,0.169,1.5708,2.398,1.16,0],[60.232603,-4.671533,-0.899,1.72,1.01,0]]],"3_7":[[73.974852,35.263,3.142,3.3,0.448],[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[72.53909,43.35213,1.571,1.72,1.01,0]]],"3_8":[[70.075,59.337,0,3.3,0.448],[[66.66,51.253,0,2.16,1.518,0],[66.66,54.001,0,2.16,1.518,0],[66.66,56.749,0,2.16,1.518,0],[68.856,51.253,0,2.16,1.518,0],[70.12,54.001,0,2.16,1.518,0],[70.12,56.749,0,2.16,1.518,0]]],"4_0":[[47.737,73.579074,-1.571,3.3,0.448],[[45.875,77.055,0,2.03,1.16,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[32.539528,70.99573,1.571,1.72,1.01,0]]],"4_2":[[6.024852,35.263,3.142,3.3,0.448],[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[7.460884,43.225559,-1.571,1.72,1.01,0]]],"4_3":[[9.312463,6.968973,-2.589,1.459,0.448],[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[13.634,23.411,0,1.72,1.01,0]]],"4_5":[[62.916256,-2.58124,2.242,1.451,0.448],[[45.712,-6.41325,0,2.034,1.313,0],[47.782,-8.95625,0,2.034,1.313,0],[47.782,-6.41325,0,2.034,1.313,0],[51.057,-8.95625,0,2.034,1.313,0],[51.057,-6.41325,0,2.034,1.313,0],[53.127,-6.41325,0,2.034,1.313,0],[53.127,-3.87025,0,2.034,1.313,0],[56.402,-6.41325,0,2.034,1.313,0],[56.402,-3.87025,0,2.034,1.313,0],[60.712,3.75875,0,2.034,1.313,0],[58.472,-1.32725,0,2.402,1.313,0],[61.747,1.21575,0,2.034,1.313,0],[44.8375,-2.5855,1.5708,2.398,1.532,0],[64.555,0.169,1.5708,2.398,1.16,0],[60.232603,-4.671533,-0.899,1.72,1.01,0]]],"4_6":[[74.186584,16.076128,-0.184,1.45,0.448],[[63.621,6.462,1.5708,2.034,1.313,0],[63.621,8.532,1.5708,2.034,1.313,0],[63.621,11.807,1.5708,2.034,1.313,0],[66.164,6.462,1.5708,2.034,1.313,0],[66.164,8.532,1.5708,2.034,1.313,0],[66.164,11.807,1.5708,2.034,1.313,0],[66.164,13.877,1.5708,2.034,1.313,0],[66.164,17.152,1.5708,2.034,1.313,0],[66.164,19.222,1.5708,2.034,1.313,0],[60.925,6.9685,1.5708,2.03,1.16,0],[68.707,6.462,1.5708,2.034,1.313,0],[68.707,8.532,1.5708,2.034,1.313,0],[68.707,11.807,1.5708,2.034,1.313,0],[68.707,13.877,1.5708,2.034,1.313,0],[68.707,17.152,1.5708,2.034,1.313,0],[68.707,19.222,1.5708,2.034,1.313,0],[71.25,8.532,1.5708,2.034,1.313,0],[71.25,11.807,1.5708,2.034,1.313,0],[71.25,13.877,1.5708,2.034,1.313,0],[71.25,17.152,1.5708,2.034,1.313,0],[71.25,19.222,1.5708,2.034,1.313,0],[71.25,22.497,1.5708,2.034,1.313,0],[73.793,22.497,1.5708,2.402,1.313,0],[67.51,1.98167,0.87406,2.062,1.319,0],[66.4856,23.411,0,1.72,1.01,0]]],"4_7":[[73.974852,35.263,3.142,3.3,0.448],[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[72.53909,43.35213,1.571,1.72,1.01,0]]],"4_8":[[70.075,59.337,0,3.3,0.448],[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[71.461535,56.928884,-1.571,1.72,1.01,0]]],"5_0":[[47.737,73.579074,-1.571,3.3,0.448],[[45.875,77.055,0,2.03,1.16,0],[32.7765,74.152,1.5708,2.034,1.313,0],[35.3195,66.737,1.5708,2.034,1.313,0],[35.3195,68.807,1.5708,2.034,1.313,0],[35.3195,72.082,1.5708,2.034,1.313,0],[37.8625,68.807,1.5708,2.034,1.313,0],[37.8625,72.082,1.5708,2.034,1.313,0],[37.8625,74.152,1.5708,2.034,1.313,0],[40.4055,66.737,1.5708,2.034,1.313,0],[40.4055,68.807,1.5708,2.034,1.313,0],[40.4055,72.082,1.5708,2.034,1.313,0],[40.4055,74.152,1.5708,2.034,1.313,0],[42.9485,68.807,1.5708,2.034,1.313,0],[42.9485,72.082,1.5708,2.034,1.313,0],[42.9485,74.152,1.5708,2.034,1.313,0],[45.4915,66.737,1.5708,2.034,1.313,0],[45.4915,68.807,1.5708,2.034,1.313,0],[45.4915,72.082,1.5708,2.034,1.313,0],[45.4915,74.152,1.5708,2.034,1.313,0],[33.135,77.055,0,2.122,1.16,0],[38.472,77.055,0,2.03,1.346,0],[40.538,77.055,0,2.03,1.346,0],[43.809,77.055,0,2.03,1.346,0],[32.539528,70.99573,1.571,1.72,1.01,0]]],"5_2":[[6.024852,35.263,3.142,3.3,0.448],[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[7.460884,43.225559,-1.571,1.72,1.01,0]]],"5_3":[[9.312463,6.968973,-2.589,1.459,0.448],[[5.4955,18.8585,1.5708,2.058,1.424,0],[5.4955,20.9525,1.5708,2.058,1.424,0],[8.1495,10.1665,1.5708,2.058,1.424,0],[8.1495,13.4655,1.5708,2.058,1.424,0],[8.1495,15.5595,1.5708,2.058,1.424,0],[8.1495,18.8585,1.5708,2.058,1.424,0],[8.1495,20.9525,1.5708,2.058,1.424,0],[10.8035,10.1665,1.5708,2.058,1.424,0],[10.8035,13.4655,1.5708,2.058,1.424,0],[10.8035,15.5595,1.5708,2.058,1.424,0],[10.8035,18.8585,1.5708,2.058,1.424,0],[10.8035,20.9525,1.5708,2.058,1.424,0],[13.4575,2.6795,1.5708,2.058,1.424,0],[13.4575,4.7735,1.5708,2.058,1.424,0],[13.4575,8.0725,1.5708,2.058,1.424,0],[13.4575,10.1665,1.5708,2.058,1.424,0],[13.4575,13.4655,1.5708,2.058,1.424,0],[13.4575,15.5595,1.5708,2.058,1.424,0],[13.4575,18.8585,1.5708,2.058,1.424,0],[19.04,6.9485,1.5708,2.122,1.532,0],[16.1115,4.7735,1.5708,2.058,1.424,0],[16.1115,8.0725,1.5708,2.058,1.424,0],[16.1115,10.1665,1.5708,2.058,1.424,0],[13.634,23.411,0,1.72,1.01,0]]],"5_6":[[74.186584,16.076128,-0.184,1.45,0.448],[[63.621,6.462,1.5708,2.034,1.313,0],[63.621,8.532,1.5708,2.034,1.313,0],[63.621,11.807,1.5708,2.034,1.313,0],[66.164,6.462,1.5708,2.034,1.313,0],[66.164,8.532,1.5708,2.034,1.313,0],[66.164,11.807,1.5708,2.034,1.313,0],[66.164,13.877,1.5708,2.034,1.313,0],[66.164,17.152,1.5708,2.034,1.313,0],[66.164,19.222,1.5708,2.034,1.313,0],[60.925,6.9685,1.5708,2.03,1.16,0],[68.707,6.462,1.5708,2.034,1.313,0],[68.707,8.532,1.5708,2.034,1.313,0],[68.707,11.807,1.5708,2.034,1.313,0],[68.707,13.877,1.5708,2.034,1.313,0],[68.707,17.152,1.5708,2.034,1.313,0],[68.707,19.222,1.5708,2.034,1.313,0],[71.25,8.532,1.5708,2.034,1.313,0],[71.25,11.807,1.5708,2.034,1.313,0],[71.25,13.877,1.5708,2.034,1.313,0],[71.25,17.152,1.5708,2.034,1.313,0],[71.25,19.222,1.5708,2.034,1.313,0],[71.25,22.497,1.5708,2.034,1.313,0],[73.793,22.497,1.5708,2.402,1.313,0],[67.51,1.98167,0.87406,2.062,1.319,0],[66.4856,23.411,0,1.72,1.01,0]]],"5_7":[[73.974852,35.263,3.142,3.3,0.448],[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[72.53909,43.35213,1.571,1.72,1.01,0]]],"5_8":[[70.075,59.337,0,3.3,0.448],[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[71.461535,56.928884,-1.571,1.72,1.01,0]]],"6_2":[[6.024852,35.263,3.142,3.3,0.448],[[4.7,37.9885,1.5708,2.03,1.16,0],[4.7,40.0545,1.5708,2.03,1.16,0],[4.7,43.3255,1.5708,2.03,1.253,0],[7.09,37.9885,1.5708,2.03,1.16,0],[7.09,40.0545,1.5708,2.03,1.16,0],[9.48,34.7175,1.5708,2.03,1.16,0],[9.48,37.9885,1.5708,2.03,1.16,0],[7.460884,43.225559,-1.571,1.72,1.01,0]]],"6_3":[null,[[12.845,2.58333,-0.88069,1.97,1.04,0],[12.545,6.37,-0.96469,1.97,1.04,0],[15.963,5.97,-0.90114,1.97,1.04,0],[9.127,9.97667,-1.11791,1.97,1.04,0],[15.963,9.97667,-1.01219,1.97,1.04,0],[9.127,13.98333,1.5708,1.97,1.04,0],[12.545,13.98333,1.5708,1.97,1.04,0],[5.709,17.99,1.5708,1.97,1.04,0],[9.127,17.99,1.5708,1.97,1.04,0],[5.709,21.99667,1.5708,1.97,1.04,0],[9.127,21.99667,1.5708,1.97,1.04,0]]],"6_7":[[73.974852,35.263,3.142,3.3,0.448],[[70.2,34.7175,1.5708,2.03,1.253,0],[70.2,37.9885,1.5708,2.03,1.16,0],[70.2,40.0545,1.5708,2.03,1.16,0],[72.59,37.9885,1.5708,2.03,1.16,0],[72.59,40.0545,1.5708,2.03,1.16,0],[74.98,37.9885,1.5708,2.03,1.16,0],[74.98,40.0545,1.5708,2.03,1.16,0],[72.53909,43.35213,1.571,1.72,1.01,0]]],"6_8":[[70.075,59.337,0,3.3,0.448],[[66.949,51.253,0,2.16,1.518,0],[66.949,54.001,0,2.16,1.518,0],[66.949,56.749,0,2.16,1.518,0],[69.145,51.253,0,2.16,1.518,0],[69.145,54.001,0,2.16,1.518,0],[71.461535,56.928884,-1.571,1.72,1.01,0]]]}
 const rectB197=([x,y,a,W,D,back])=>({x,y,a,W,D,back:!!back})
 function finish(details){
  if(f===1)return finish199(details)
  for(const shop of shops){
   const {name,category,p,record,islands}=shop
   const planB197=positionsB197[f+'_'+shop.index]
   let wall=planB197?(planB197[0]?rectB197(planB197[0]):null):anchor(shop)
   const wallC197={"1_3":[7.75,43.05,-1.570796,2.478,0.438],"5_5":[62.916256,-2.58124,2.242,1.451,0.448],"6_5":[62.916256,-2.58124,2.242,1.451,0.448]}
   if(wallC197[f+'_'+shop.index])wall=rectB197(wallC197[f+'_'+shop.index])
   if(wall)addBacking(shop,wall)
   // CAD islands are authoritative placement candidates. Reject the ones that
   // would clip a newly furnished wall or leave a door landing obstructed.
   const live=[]
   const accept=P=>{
    if(obs.some(O=>collide(P,O,.51))||!inside(P,shop))return
    obs.push(P);live.push(P)
   }
   for(const island of islands)accept(island)
   if(live.length<2){
    const [l,b,r,t]=bounds(p[0])
    outer:for(let Y=b+.7;Y<t-.63;Y+=.43)for(let X=l+.73;X<r-.68;X+=.43){
     if(!fits(X,Y,p)||nearShow(X,Y,1.31)||keep(X,Y,.85))continue
     for(const a of [0,Q,.61,-.61]){
      accept({x:X,y:Y,a,W:category==='cos'?2.16:1.97,D:1.04})
      if(live.length>=2)break outer
     }
    }
   }
   const back195=infill195(shop,wall,live)
   if(!wall&&back195){wall=back195;addBacking(shop,wall)}
   if(!wall&&live.length>1&&category!=='play'&&category!=='family'){
    // All-glass retail fronts get a self-supported cabinet at an island, never
    // a false wall on glazing. All fittings stay within the occupied rectangle.
    const p=live.pop(),[x,y]=at(p.x,p.y,p.a,0,.215)
    wall={x,y,W:p.W-.045,D:.426,a:p.a};addBacking(shop,wall)
   }
   if(planB197){
    for(const p of live){const k=obs.indexOf(p);if(k>=0)obs.splice(k,1)}
    live.length=0
    for(const row of planB197[1]){const p=rectB197(row);live.push(p);obs.push(p)}
   }
   if(category==='fashion'&&live.length>3&&!live[live.length-1].back)live[live.length-1].fittingB197=true
   register195(shop,live,wall)
   const facing=windowLayout197(shop,live)
   if(category==='bag'&&f>1){
    // Use the aisle end of the nearest retail bay, never the bay behind
    // checkout just because that bay happened to be generated first.
    const [gx,gy,ga]=frontage197(shop)
    let best=Infinity
    for(let j=0;j<live.length;j++){
      const P=live[j],rank=facing[j]
      if(P.back||P.W<1.78||P.D<=.764||(!rank&&live.length>1)||(live.length>3&&rank%4===2))continue
      const face=faceCase197(shop,P),dx=gx-P.x,dy=gy-P.y
      const side=dx*cos(face)+dy*sin(face)<0?-1:1
      const x=dx-.477*side*cos(face),y=dy-.477*side*sin(face)
      const score=hypot(x,y)+.8*abs(x*sin(ga)-y*cos(ga))
      if(score<best){best=score;shop.bagLook1910={id:j,side}}
    }
   }
   // retailSigns195 uses the audited entrance, including open counter edges.
   for(let i=0;i<live.length;i++){
    const P=live[i]
    stamp(P.x,P.y,P.W-.053,P.D-.108,P.a,'rgba(63,39,20,.187)')
    field(P.x,P.y,P.W*1.45,1.791,P.a,.60,true)
    field(P.x,P.y,3.51,2.61,P.a,.038,false,'255,223,174')
    const rank=facing[i]
    const retained=P.back||category==='family'||category==='play'||(category==='fashion'&&rank===live.length-1&&rank>2)
    const primary=retained?P.a:faceCase197(shop,P)
    frame(P.x,P.y,primary,P.W,P.D,shop,'island')
    active.rec.fixture197=i
    active.rec.base197=P.a
    if(P.back){active.rec.style='show-wall';cabinet(shop,P.W,P.D);continue}
    if(P.D>1.055&&category!=='play'&&category!=='family'){
     b(0,0,0,P.W-.009,.013,P.D-.009,shop.trim,1,'metal')
     b(0,.013,0,P.W-.042,.022,P.D-.04,category==='fashion'?walnut:shop.wall)
     active.m=active.m.clone().multiply(transform(0,.035,0,1,1,1))
    }
    furnish(shop,rank,live.length,P.W)
   }
   if(!live.length)report.skipped.push(name)
   const row=details.find(x=>x[0]===name)
   if(row)row[1]=live.length+(wall?1:0)
   info.fixtures+=live.length+(wall?1:0)
  }
  for(const [shop,extra] of later197){
   for(let i=0;i<extra.length;i++)detail197(shop,extra[i],i)
   const row=details.find(x=>x[0]===shop.name)
   if(row)row[1]+=extra.length
   info.fixtures+=extra.length
  }
  const all=groups.map(q=>q.rec).filter(q=>q.style!=='entrance')
  for(let i=0;i<all.length;i++)for(let j=0;j<i;j++)if(collide(all[i],all[j]))report.pairs.push([i,j])
  report.serviceClips=all.filter(p=>access.some(c=>collide(p,c,.022))).length
  report.stockTotal=Object.values(report.stock).reduce((v,n)=>v+n,0)
  info.fashion19=report
 }



 function branding(shop,x,y,z,W,H=.206,angle=0,lim=2){
  const bg=shop.brand==='FERNOLÉ'?cream:shop.brand==='paleyne'?K.style.accent:shop.bg
  b(x,y-.018,z,W+.033,H+.036,.034,shop.trim,lim,'metal',angle)
  print(shop.brand,x+.018*sin(angle),y,z+.018*cos(angle),W,H,bg,shop.brand==='FERNOLÉ'?shop.bg:shop.brand==='ONYVÈRE'?shop.trim:shop.name==='화장품 1'||shop.dark?milk:ink,angle,lim,'sign',shop.mark)
 }
 function roundMirror(shop,x,y,z,r=.145,angle=0){
  c(x,y,z,.143,.019,.143,shop.trim,1,'metal')
  c(x,y+.018,z,.017,.162,.017,shop.trim,1,'metal')
  const yy=y+.137+r
  c(x,y+.137+r,z,.03+r*2,.027,.03+r*2,shop.trim,1,'metal',angle,Q)
  c(x+.028*sin(angle),yy,z+.028*cos(angle),r*2,.008,r*2,'#a5bcc5',1,'metal',angle,Q)
  c(x+.038*sin(angle),yy+.008,z+.038*cos(angle),r*1.74,.003,r*1.74,'#dde2dd',1,'metal',angle,Q)
 }
 function beautyRow(shop,x,y,z,W,k,types,angle=0,labelsOn=true){
  const palettes=[
   ['#9d343b','#b55154','#d88074','#7a2934','#c88681','#ae463b'],
   ['#a35432','#532c25','#a57849','#7b553b','#d39e77'],
   ['#ceb1a2','#f0dcd3','#a97763','#ba857b','#755645'],
   ['#577169','#839086','#b99274','#ded8bd','#405449','#dfe3cf'],
   ['#9e7154','#443137','#e4ccad','#dbc399','#806743','#32404b']
  ]
  const recipe={
   lip:[.033,.114,.033,.052,0,'cyl'],pact:[.098,.092,.095,.124,2,'cyl'],
   cream:[.079,.071,.079,.103,2,'cyl'],toner:[.059,.176,.059,.08,2,'cyl'],
   dropper:[.047,.134,.047,.071,1,'cyl'],parfum:[.077,.115,.051,.106,4,'box'],
   tube19:[.055,.147,.041,.077,2,'cyl'],box:[.062,.166,.054,.075,2,'box']
  }
  let length=0,row=[],j=0
  for(;;){
   const typ=types[floor(j/3)%types.length],v=recipe[typ]
   if(length+v[3]>W)break
   row.push({a:length+v[3]*.5,typ,v});length+=v[3];j++
  }
  let prev=[],end=-1e5,i=0
  for(const {typ,v,a}of row){
   let [w,H,d,step,theme,far]=v
   const u=a-length/2,dx=x+u*cos(angle),dz=z-u*sin(angle)
   H*=1+.038*sin(i*5.79+k)
   let pal=palettes[theme]
   if(theme===2&&shop.brand==='FERNOLÉ')pal=palettes[3]
   if(theme>0&&shop.brand==='TALVÉO')pal=['#252c35','#8c9491','#505156','#313835']
   if(theme>0&&shop.brand==='ONYVÈRE')pal=['#393436','#c8a078','#60342c','#9f7c4a','#614538']
   const col=kit.pick(pal,prev,2)
   if(i&&u-w*.5<end-.00005)report.overlap++
   end=u+w*.5
   prev.push(col)
   if(prev.length>=4&&prev.slice(-4).every(c=>c===col))report.repeat++
   product(typ,dx,y,dz,w,H,d,col,angle,far)
   if(labelsOn&&typ!=='lip'&&typ!=='pact'&&typ!=='cream'){
    const atom={toner:'Toner',tube19:'Hand Cream',dropper:'Serum',parfum:'Parfum',box:'Primer'}
    const front=d*(typ==='tube19'?.435:.505)+.00075
    print(shop.brand,dx+front*sin(angle),y+H*.224,dz+front*cos(angle),w*(typ==='box'?.94:.742),H*.33,
      k%2?'#f1e7da':'#fff8ef',shop.dark?shop.bg:ink,angle,0,'badge',atom[typ])
   }
   i++
  }
  report.rows++;report.empty+=row.length?0:1
 }
 function luminous(shop,x,y,z,W,H){
  const bg=shop.brand==='ONYVÈRE'?'#dfd3bd':shop.brand==='FERNOLÉ'?'#f5f4db':'#fff3e4'
  b(x,y,z,W,H,.013,bg,1,'light')
  b(x,y+.018,z+.009,W-.036,H-.036,.003,'#fffcf3',1,'light')
  for(let i of [-1,1])b(x+i*(W*.5-.004),y,z+.012,.012,H,.012,shop.trim,1,'metal')
 }
 function cosmeticWall(shop,W,D){
  const bw=W/3,back=-D/2,front=D*.5
  for(let bi=0;bi<3;bi++){
   const x=(bi-1)*bw
   luminous(shop,x,.879,back+.049,bw-.054,.991)
   if(bi===1){
    const w=min(.636,bw*.74)
    b(x,1.149,back+.072,w+.035,.69,.023,shop.trim,1,'metal')
    b(x,1.169,back+.089,w,.649,.011,'#93a8af',1,'metal')
    b(x,1.183,back+.098,w-.027,.621,.009,'#c3d0ce',1,'metal')
    for(let i of [-1,1])b(x+i*w*.54,1.144,back+.097,.016,.695,.015,warm,1,'light')
   }
   let plan=bi===0?[['lip','lip','cream'],['cream','dropper'],['tube19','box']]:bi===1?[['pact','cream'],['parfum','lip'],['toner','dropper']]:[['tube19','box'],['toner','dropper'],['box','parfum']]
   if(shop.brand==='ONYVÈRE')plan=[['parfum','box'],['dropper','parfum'],['parfum','toner']]
   if(shop.brand==='TALVÉO')plan=[['tube19','toner'],['cream','tube19'],['toner','dropper']]
   if(shop.brand==='QUIVELLE')plan=[['parfum','dropper'],['cream','tube19'],['dropper','tube19']]
   const levels=K.shelves
   for(let si=0;si<3;si++){
    const y=levels[si],w=bw-.053,depth=.237,z=bi===1?-.026:-.031
    b(x,y,z,w,.012,depth,'#aac1be',2,'glass')
    b(x,y-.006,z+.121,w,.019,.01,shop.trim,1,'metal')
    b(x,y-.008,z+.111,w-.018,.007,.006,warm,1,'light')
    if(bi===1&&si===1)plan[1]=['lip','cream','pact']
    const span=w-.044
    beautyRow(shop,x,y+.012,z+.045,span,bi*3+si,plan[si])
    if(bi!==1&&si!==2&&W>=2){
     b(x,y+.012,z-.063,span,.026,.089,shop.accent,1)
     beautyRow(shop,x,y+.038,z-.063,span,bi+si,si?['box','toner']:['dropper','box'],0,false)
    }
    if(bw>.45){ticket(x-.24*w,y-.041,z+.129,bi+si);ticket(x+.24*w,y-.041,z+.129,bi+si+3)}
   }
   // A wide counter for actual testers. Products touch the stone, never a decal.
   beautyRow(shop,x,.886,.103,bw-.15,bi+4,bi===0?['lip','pact']:bi===1?['pact','parfum','lip']:['dropper','toner','cream'])
   print('TESTER',x,.81,front+.008,.18,.043,cream,ink,0,1,'small')
   const title=shop.brand==='FERNOLÉ'?['SKIN','TESTER','SERUM'][bi]:shop.brand==='TALVÉO'?['GROOMING','TESTER','SKIN CARE'][bi]:shop.brand==='QUIVELLE'?['NAIL','TESTER','HAND CARE'][bi]:bi===0?(shop.brand==='ONYVÈRE'?'EAU DE PARFUM':'LIP & FACE'):bi===1?'TESTER':'SKIN CARE'
   print(title,x,1.823,front-.066,.32,.068,shop.bg,shop.dark?milk:ink,0,1,'small')
   b(x,1.819,front-.078,.329,.077,.017,shop.bg,1)
  }
 }
 function counter(shop,W,k,checkout){
  const D=f===1?.697:.799,base=shop.wall,trim=shop.trim,L=f===1?W-.005:W-.081
  b(0,0,0,L-.135,.083,D-.111,ink)
  b(0,.083,0,L-.045,.678,D-.056,base)
  b(0,.744,0,L-.044,.035,D-.052,trim,1,'metal')
  b(0,.779,0,L,.065,D,shop.category==='cos'?K.colors.counter:cream)
  for(let s of [-1,1]){
   b(s*(L*.5-.017),.09,0,.036,.684,D-.022,trim,1,'metal')
   b(0,.116,(f===1?.321:.374)*s,L-.14,.017,.005,trim,1,'metal')
   b(0,.679,(f===1?.321:.374)*s,L-.12,.009,.006,warm,1,'light')
  }
  if(f!==1)branding(shop,0,.355,.393,min(1.1,L-.12),.183)
  if(checkout){
   const x=-L*.286
   b(x,.844,-.035,.189,.018,.14,ink,1)
   b(x,.862,-.05,.062,.148,.05,steel,1,'metal')
   b(x,.986,-.05,.32,.21,.029,ink,2,'paint',0,-.12)
   b(x,.994,-.033,.296,.175,.004,'#30383a',1,'light',0,-.12)
   print(shop.brand,x,1.032,-.038,.217,.061,'#30383a',milk,0,1,'small')
   b(x,.844,-.184,.29,.024,.103,coal,1)
   b(x-.064,.844,.189,.112,.052,.171,ink,1)
   b(x-.064,.896,.179,.083,.004,.109,'#688b8b',1,'light')
   for(let i=0;i<2;i++)for(let j=0;j<3;j++)b(x-.096+.032*j,.896,.242+i*.014,.018,.004,.008,i?cream:silver,0)
   if(shop.category!=='cos'){
    bagPaper(shop,L*.29,.844,.018,.268)
    bagPaper(shop,L*.093,.844,.084,.22)
    b(0,.844,-.216,.377,.034,.192,paper,1)
    return
   }
  }
  const q=checkout?L*.144:0,A=checkout?L*.62:L-.083
  const samples=shop.brand==='ONYVÈRE'?['parfum','parfum','box']:['cream','lip','pact','dropper','tube19']
  b(q,.844,-.023,A,.031,.27,trim)
  b(q,.875,-.023,A-.026,.012,.246,linen,1)
  beautyRow(shop,q,.887,.033,A-.07,k,samples)
  beautyRow(shop,q,.887,-.076,A-.07,k+2,['dropper','box','lip','toner'],PI,false)
  roundMirror(shop,q-.19*A,.844,-.25,.132,.15)
  if(!checkout)roundMirror(shop,q+.25*A,.844,-.249,.107,-.21)
  b(q,.844,.246,A-.035,.058,.126,shop.bg)
  beautyRow(shop,q,.902,.243,A-.082,k+3,shop.brand==='TALVÉO'?['box','tube19']:['lip','lip','lip','pact'])
  for(let i of [-1,0,1])ticket(q+i*.282*A,.844,.318,k+i+2)
 }
 function bagPaper(shop,x,y,z,size){
  product('sack',x,y,z,size,size*1.22,size*.51,shop.bg)
  print(shop.brand,x,y+size*.365,z+size*.259,size*.83,size*.151,shop.bg,shop.dark?cream:ink,0,1,'small')
 }



 function plinth(shop,W,D,y,colour){
  b(0,0,0,W-.106,.075,D-.087,ink)
  b(0,.075,0,W-.042,y-.141,D-.038,colour||shop.wall)
  b(0,y-.079,0,W-.033,.025,D-.021,shop.trim,1,'metal')
  b(0,y-.054,0,W,.054,D,cream)
  for(let s of [-1,1])b(0,.079,s*(D*.5-.015),W-.105,.018,.009,warm,1,'light')
 }
 function cabinet(shop,W,D){
  const {category,trim,wall,stock,bg}=shop,cosme=category==='cos'
  const base=cosme?.886:.316,d=D*.5,bt=cosme?1.91:1.971,front=cosme?K.colors.counter:cream
  b(0,.052,-d+.02,W,2.155,.04,wall)
  b(0,.005,0,W-.105,.095,D-.044,ink)
  b(0,.09,0,W-.038,base-.131,D-.022,wall)
  b(0,base-.041,0,W,.041,D,front)
  for(let s of [-1,1]){
   b(s*(W*.5-.022),.09,-.031,.044,2.115,D-.062,wall)
   b(s*(W*.5-.023),.091,d-.058,.046,2.109,.008,trim,1,'metal')
  }
  b(0,bt,-.032,W-.063,2.19-bt,D-.084,wall)
  b(0,2.19,-.032,W,.029,D-.058,trim,1,'metal')
  b(0,bt-.008,.06,W-.082,.008,.16,warm,1,'light')
  b(0,.09,d-.006,W-.054,.024,.015,trim,1,'metal')
  const N=max(2,round(W/.633))
  for(let i=0;i<N;i++){
   const X=(W-.096)*((i+.5)/N-.5)
   b(X,.127,d-.008,(W-.096)/N-.009,base-.182,.012,wall,1)
   b(X,base-.118,d+.004,.092,.011,.012,trim,1,'metal')
  }
  if(category!=='play')branding(shop,0,(bt+2.19)/2-.095,d-.071,min(W-.115,1.26),.19)
  if(cosme){
   for(let j of [-1,1]){
    b(j*W/6,base,-.021,.03,bt-base,D-.084,wall,1)
    b(j*W/6,base,d-.05,.008,bt-base,.008,trim,1,'metal')
   }
   cosmeticWall(shop,W,D);return
  }
  const Nbay=W>=2.49?3:2,bw=(W-.092)/Nbay
  for(let i=1;i<Nbay;i++){
   const x=(i-Nbay/2)*bw
   b(x,base,.012,.022,bt-base,D-.045,trim,1,'metal')
  }
  for(let i=0;i<Nbay;i++){
   const x=(i+.5-Nbay*.5)*bw,w=bw-.04
   luminous(shop,x,base,-d+.047,w,bt-base-.014)
   if(category==='fashion'&&i===0){
    b(x,base+.072,-d+.061,w-.097,1.495,.016,trim,1,'metal')
    b(x,base+.096,-d+.074,w-.144,1.447,.011,'#b7c4c3',1,'metal')
    for(let dir of [-1,1])b(x+dir*(w-.169)/2,base+.113,-d+.082,.012,1.402,.009,warm,1,'light')
    const S=min(.73,w*1.31)
    model1910(shop,x,base,.015,S,toward197(shop,x,.032,true),stock[1],1)
    continue
   }
   const n=category==='shoe'?(f===2?4:6):category==='toy'||category==='play'?4:3
   for(let j=0;j<n;j++){
    const y=base+j*(bt-base)/n
    if(j){
     b(x,y-.032,.017,w,.032,D-.04,front)
     b(x,y-.031,d-.003,w,.027,.013,trim,1,'metal')
     b(x,y-.043,d-.044,w-.039,.011,.016,warm,1,'light')
    }
    if(category==='bag'){
     let count=w>.843?2:1
     for(let t=0;t<count;t++){
      const v=x+(t-(count-1)*.5)*w/count
      product((j+t+i)%4===2?'clutch':'bag',v,y,d-.11,.325,.323,.162,stock[(j*3+t+i)%stock.length],.10*(t?-1:1))
     }
    }else if(category==='jew'){
     for(let l of [-1,1])product((j+i)%2?'watch':'bust',x+l*w*.228,y,d-.11,.185,.247,.149,(j+i)%2?'#514e45':bg)
    }else if(category==='fashion'){
     for(let k=0;k<2;k++)for(let l=0;l<3;l++)
      product('fold',x+(k-.5)*w*.49,y+l*.069,max(.02,d-.166),min(.359,w*.442),.069,.278,stock[(i+2*j+k+l)%stock.length])
    }else if(category==='shoe'){
     const pairs=f===2?3:4;for(let k=0;k<pairs;k++)product(f===3?'heel':'shoe',x+((k+.5)/pairs-.5)*w,y,d-.115,min(.274,w*.86/pairs),.136,.116,stock[(i+j+k)%stock.length],-.24)
    }else{
     for(let k=0;k<2;k++)toy(shop,x+(k-.5)*w*.48,y,.015,i+j+k,min(w*.408,.287))
    }
    ticket(x+w*.245,y-.036,d+.005,i+j)
    report.rows++
   }
  }
 }
 function bagTable(shop,k){
  plinth(shop,1.887,.842,.599)
  const s=shop.stock
  b(0,.599,-.166,1.744,.253,.374,shop.wall)
  b(0,.852,-.166,1.758,.022,.379,shop.trim,1,'metal')
  b(0,.874,-.166,1.764,.022,.382,cream)
  for(let j=0;j<2;j++){
   for(let i=-1;i<=1;i++){
    const x=i*.558,y=j?.896:.599,z=j?-.165:.174
    const small=(i+j+k+2)%3===1,col=s[(i+1+2*k+j*3)%s.length]
    product(small?'clutch':'bag',x,y,z,small?.325:.342,small?.183:.314,.153,col,.16*i-.1)
    ticket(x+.137,y,z+.155,k+i+1+j)
   }
  }
 }
 function jewelTable(shop,k){
  plinth(shop,1.756,.779,.756,shop.bg)
  for(let i of [-1,1]){
   for(let j of [-1,1])b(i*.864,.756,j*.376,.014,.43,.014,brass,1,'metal')
   b(0,1.179,i*.376,1.74,.014,.014,brass,1,'metal')
   b(0,1.168,i*.346,1.699,.007,.017,warm,1,'light')
  }
  b(0,.756,0,1.74,.429,.766,'#c5d7dc',1,'glass')
  for(let j=-2;j<=2;j++){
   const x=.32*j,watch=(j+k)%2!==0
   b(x,.756,-.079,.246,.028,.238,shop.trim)
   b(x,.784,-.079,.233,.023,.225,ink)
   product(watch?'watch':'bust',x,.807,-.069,watch?.142:.206,watch?.177:.272,watch?.179:.153,watch?shop.bg:k%2?walnut:'#374349')
   const dir=((j+k)&1)
   b(x,.756,.21,.199,.023,.104,dir?shop.bg:walnut,1)
   for(let n of [-1,1])put('rim',x+n*.042,.775,.21,.057,.049,.08,brass,0,0,'metal',-.733)
   ticket(x,.756,.308,k+j+2)
  }
 }
 function stool(shop,x,z,size=.38,high=.451){
  c(x,0,z,size*.77,.028,size*.77,ink)
  c(x,.028,z,.064,high-.122,.064,shop.trim,1,'metal')
  c(x,high-.094,z,size-.027,.017,size-.027,bronze,1,'metal')
  c(x,high-.077,z,size,.077,size,shop.accent)
 }
 function salon(shop,k,small=false){
  const mat=shop.stock[(k+3)%shop.stock.length]
  b(-.278,0,-.09,1.173,.174,.568,walnut)
  b(-.278,.174,-.09,1.201,.119,.593,shop.trim)
  for(let i of [-1,1]){
   put('cushion',-.278+i*.287,.293,-.03,.565,.154,.535,mat)
   put('cushion',-.278+i*.287,.311,-.322,.564,.461,.162,mat,0,2,'paint',-.117)
   put('cushion',-.278+i*.611,.177,-.068,.061,.404,.578,mat)
  }
  put('cushion',-.686,.442,-.065,.202,.226,.139,shop.accent,.246,1,'paint',-.164,.17)
  const x=.658,z=.096
  c(x,0,z,.337,.045,.337,ink)
  c(x,.045,z,.067,.355,.067,brass,1,'metal')
  c(x,.4,z,.489,.041,.489,cream)
  b(x,.441,z,.184,.027,.237,shop.bg,1,'paint',.13)
  if(small){c(x,0,-.333,.239,.302,.239,kids[k%7]);c(x,.302,-.333,.265,.035,.265,cream)}
 }
 function folded(shop,k){
  const width=1.815
  for(let i of [-1,1]){
   b(i*.81,0,0,.068,.72,.679,shop.wall)
   b(i*.81,0,0,.146,.065,.711,bronze,1,'metal')
  }
  b(0,.181,0,1.584,.04,.619,walnut)
  b(0,.718,0,width,.061,.759,shop.wall)
  b(0,.709,0,width-.011,.01,.768,shop.trim,1,'metal')
  for(let i=-1;i<=1;i++){
   const sz=.425
   for(let j=0;j<4;j++){
    product('fold',.584*i,.779+.066*j,.014,sz,.066,.346,shop.stock[(k+3+j+2*i)%shop.stock.length],.035*cos(i+j))
   }
   bagPaper(shop,.467*i,.221,-.046,.209)
   ticket(i*.584+.112,.779,.28,k+i+1)
  }
 }

 // Each entry and signage belong to the same shop. Coordinates are local north.
 const frontSchedule197={"1_2":[14.5,53.95,1.570796],"1_3":[6,46,3.141592653589793],"1_4":[15.03,18.8,1.795],"1_5":[20.548,7.554,2.275],"1_8":[64.94,18.74,-1.806],"1_9":[59.505,7.573,-2.275],"1_10":[74,46,3.141592653589793],"1_11":[65.5,53.96,-1.570796],"2_0":[40,65.6,0],"2_1":[14.5,53.95,1.570796],"2_2":[6,46,3.141592653589793],"2_3":[15.03,18.8,1.795],"2_4":[38.87,-1.46,3.081593],"2_5":[44.43,-1.1,-2.97],"2_6":[64.94,18.74,-1.806],"2_7":[74,46,3.141592653589793],"2_8":[65.5,50.57,-1.570796],"3_0":[40,65.6,0],"3_1":[14.5,53.95,1.570796],"3_2":[6,46,3.141592653589793],"3_3":[15.03,18.8,1.795],"3_4":[39.54,-1.476,3.141593],"3_5":[44.43,-1.1,-2.97],"3_6":[64.94,18.74,-1.806],"3_7":[74,46,3.141592653589793],"3_8":[65.5,53.96,-1.570796],"4_0":[40,65.6,0],"4_1":[14.5,53.95,1.570796],"4_2":[6,46,3.141592653589793],"4_3":[15.03,18.8,1.795],"4_4":[39.54,-1.476,3.141593],"4_5":[44.43,-1.1,-2.97],"4_6":[64.94,18.74,-1.806],"4_7":[74,46,3.141592653589793],"4_8":[65.5,53.96,-1.570796],"5_0":[40,65.6,0],"5_1":[14.5,53.95,1.570796],"5_2":[6,46,3.141592653589793],"5_3":[15.03,18.8,1.795],"5_4":[39.54,-1.476,3.141593],"5_5":[44.43,-1.1,-2.97],"5_6":[64.94,18.74,-1.806],"5_7":[74,46,3.141592653589793],"5_8":[65.5,53.96,-1.570796],"6_0":[40,65.6,0],"6_1":[14.5,53.95,1.570796],"6_2":[6,46,3.141592653589793],"6_3":[15.03,18.8,1.795],"6_5":[44.43,-1.1,-2.97],"6_6":[64.94,18.74,-1.806],"6_7":[74,46,3.141592653589793],"6_8":[65.5,53.96,-1.570796]}
 function frontage197(shop){
  return frontSchedule197[f+'_'+shop.index]
 }
 function gallery197(shop,x,y){
  const [X,Y,A]=frontage197(shop)
  const u=(X-x)*sin(A)-(Y-y)*cos(A)
  const depth=(X-x)*cos(A)+(Y-y)*sin(A)
  // The wide gallery spans the opening. Merchandise here looks straight
  // down the principal aisle instead of converging on the two columns.
  // At the back of the escalators the last approach is from the north.
  // Orient the presentation toward that door, not the side display window.
  const northDoor198=(X===6||X===74)&&Y===46
  const straight=shop.index===0||u<(northDoor198?1.05:3.62)
  const angle=straight?A:A+max(-.79,min(.79,atan2(depth,max(.35,u))))
  return [angle,straight?'front':'entry',X,Y,u,depth]
 }
 function faceCase197(shop,p){
  // Countertops retain the same 2D envelope. Select the side facing visitors.
  const [direction]=gallery197(shop,p.x,p.y)
  return cos(p.a-direction)<-1e-3?p.a+PI:p.a
 }
 function windowLayout197(shop,live){
  const f0=frontage197(shop);if(!f0)return
  shop.record.front197=f0
  const slots=live.map((v,i)=>i)
  const {category}=shop
  if(category!=='fashion')return slots
  // Use the most visible runway approaches before any folded stock or rails.
  // The fitting bay, service counters and wall furniture keep their anchors.
  const good=slots.filter(i=>i>0&&i<live.length-1&&!live[i].back&&live[i].W>=1.91)
  const windows=good.filter(i=>i%4===3)
  const view=i=>{
   const r=live[i],[,,X,Y,u,d]=gallery197(shop,r.x,r.y)
   return max(u,0)+abs(d)*.33+(abs(cos(r.a-f0[2]))<.25?.52:0)
  }
  const ranked=[]
  const weight=i=>{
   const p=live[i],g=gallery197(shop,p.x,p.y)[5]
   const prior=ranked.some(j=>abs(gallery197(shop,live[j].x,live[j].y)[5]-g)<1.22)
   return view(i)+(prior?6.0:0)
  }
  const remaining=good.slice()
  while(remaining.length)ranked.push(remaining.sort((i,j)=>weight(i)-weight(j)).shift())
  const rest=good.filter(i=>!windows.includes(i))
  const order=[...windows,...rest]
  ranked.forEach((idx,j)=>slots[idx]=order[j])
  return slots
 }
 function toward197(shop,x,z,wall=false){
  const r=active.rec,[u,v]=at(r.x,r.y,r.a,x,-z)
  let [angle,rule,U,V]=gallery197(shop,u,v)
  if(wall){
   // A display inside a backed wall cabinet can only turn toward a visitor
   // standing in the open half-plane. Keep shoulders inside its return.
   const rel=atan2(sin(angle-r.a),cos(angle-r.a))
   angle=r.a+max(-.46,min(.46,rel));rule='alcove'
  }
  ;(report.mannequin197??=[]).push([shop.index+1,shop.name,u,v,r.a,angle,rule,U,V])
  return angle-r.a
 }

 function runway(shop,k){
  const scale=f===6?.68:1
  const r=active.rec,across=abs(cos(r.a-frontage197(shop)[2]))<.43&&r.D>1.065,depth=across?min(1.19,r.D-.032):.743
  b(0,0,0,1.874,.076,depth-.023,ink)
  b(0,.076,0,1.908,.039,depth,shop.wall)
  for(let i of [-1,1]){
   const x=(across?.125:.412)*i,z=across?i*(depth*.5-.274):0
   model1910(shop,x,.115,z,scale,toward197(shop,x,z),shop.stock[(i+1+k)%shop.stock.length],i)
  }
  bagPaper(shop,across?.623:.061,.115,.168,.202)
 }
 function hang(shop,k){
  const child=f===6,r=child?.734:1
  const L=1.832,H=child?1.264:1.347
  b(0,0,0,L+.07,.078,.726,shop.wall)
  b(0,.078,0,L+.031,.016,.706,shop.trim,1,'metal')
  for(let i of [-1,1]){
   c(.846*i,.094,0,.052,H-.094,.052,shop.trim,2,'metal')
   c(.846*i,.094,0,.086,.098,.086,walnut,1)
  }
  line(-.896,H,0,.896,H,0,.041,shop.trim,2)
  const count=round(1.558*(child?20:f===2?7:f===3||f===5&&!shop.name.includes('스포츠')?13:18))
  for(let j=0;j<count;j++){
   const x=(j-(count-1)/2)*(1.558/count),dress=f===3&&j%4<2
   const length=r*(dress?1.131:.874+.046*((j+k)%3))
   const col=shop.stock[(k+floor(j*.5))%shop.stock.length]
   product(dress?'dress':'shirt',x,H-length*1.027,0,.571*r,length,min(.091*r,1.44/count),col,(sin(frontage197(shop)[2]-active.rec.a)<-.001?-Q:Q)+.021*(j%3-1))
  }
  b(0,H+.021,0,.136,.077,.024,cream,1)
  print(shop.brand,0,H+.028,.014,.131,.06,cream,ink,0,0,'small')
 }
 function fittingRoom(shop){
  const L=1.685,D=.976
  b(0,0,-.462,L,2.184,.045,shop.wall)
  b(0,2.155,0,L,.083,D,shop.trim)
  for(let j of [-1,1]){
   b(.821*j,0,0,.049,2.171,D,shop.wall)
   b(.821*j,0,.479,.047,2.173,.014,shop.trim,1,'metal')
  }
  b(.195,0,0,.048,2.158,D,shop.wall)
  b(.51,.169,.294,.54,1.888,.063,shop.trim,2,'metal')
  b(.51,.19,.331,.501,1.847,.017,'#abc0c5',1,'metal')
  for(let j of [-1,1])b(.51+j*.251,.2,.358,.012,1.806,.013,warm,1,'light')
  line(-.79,2.079,.353,.174,2.079,.353,.025,brass)
  for(let i=0;i<13;i++){
   const x=-.761+i*.0655
   c(x,.076,.344+.017*cos(i*PI),.081,1.992,.085,i%2?shop.stock[2]:hex(shop.stock[2],.87),1)
   put('rim',x,2.03,.353,.075,.081,.1,brass,Q,0,'metal')
  }
  b(-.379,.071,.306,.856,1.985,.019,shop.stock[2])
 }
 function footwear(shop,k){
  if(k%3===2){
   b(-.26,0,0,1.112,.218,.581,shop.wall)
   put('cushion',-.26,.218,0,1.147,.132,.611,shop.stock[3])
   b(.632,0,.035,.349,.043,.491,walnut)
   b(.632,.043,.035,.312,.015,.446,linen)
   for(let i=0;i<11;i++)b(.517,.058,-.126+i*.032,.048,.002,.005,ink,0)
   product('shoe',.665,.058,.038,.238,.122,.1,shop.stock[k%shop.stock.length],Q)
   return
  }
  plinth(shop,1.883,.809,.465)
  b(0,.465,-.154,1.837,.227,.352,shop.wall)
  b(0,.692,-.154,1.848,.021,.355,shop.trim)
  for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){
   const x=i*.343,y=j?.713:.465,z=j?-.161:.147
   product(f===3?'heel':'shoe',x,y,z,f===6?.243:.276,.135,.109,shop.stock[(k+i+j*3+2)%shop.stock.length],-.41)
   if(!j)ticket(x+.12,y,.33,k+i+2)
  }
 }



 function furnish(shop,i,n,W){
  const {category:cat}=shop,k=i+shop.index+f
  const set=name=>{active.rec.style=name}
  if(cat==='family'){
   set('family seating')
   if(i%3)salon(shop,k,true)
   else kiddieTable(shop,k,true)
   return
  }
  if(i===0&&n>1&&cat!=='play'){
   set('checkout')
   counter(shop,W,k,true);return
  }
  if(cat==='cos'){
   set('consultation')
   const m=active.m
   active.m=m.clone().multiply(transform(-.255,0,0,1,1,1))
   counter(shop,W-.51,k,n===1)
   active.m=m
   stool(shop,W*.5-.259,-.05,.416,.568)
  }
  else if(cat==='jew'){set('jewellery');jewelTable(shop,k)}
  else if(cat==='bag'){
   if(n>3&&i%4===2){set('sofa');salon(shop,k)}
   else if(shop.bagLook1910&&shop.bagLook1910.id===active.rec.fixture197){
    const S=-shop.bagLook1910.side
    set('leather')
    // The outer half is a dressed window; the inner half retains the collection.
    plinth(shop,1.774,.75,.16)
    const yaw=toward197(shop,-.477*S,0)
    model1910(shop,-.477*S,.16,0,.978,yaw,couture[k%8],cos(yaw)<0?S:-S,true,true)
    b(.38*S,.16,0,.987,.398,.706,shop.wall)
    b(.38*S,.558,0,.995,.026,.713,cream)
    b(.38*S,.584,-.17,.981,.304,.292,shop.trim)
    b(.38*S,.888,-.17,.987,.016,.302,cream)
    for(let j=0;j<2;j++)for(let h=0;h<3;h++)product('bag',.38*S+(h-1)*.318,j?.904:.584,j?-.14:.172,.281,.264,.136,leather[(k+j*3+h)%8],.09*(h-1))
   }else{set('leather');bagTable(shop,k)}
  }else if(cat==='fashion'){
   if(i===n-1&&n>3){set('fitting');fittingRoom(shop)}
   else if(i%4===1||i%4===0){set('rail');hang(shop,k)}
   else if(i%4===2){set('folds');folded(shop,k)}
   else{set('mannequin');runway(shop,k)}
  }else if(cat==='shoe'){set('footwear');footwear(shop,i)}
  else if(cat==='toy'){
   if(i%4===2){set('train');train(shop,k)}
   else{set('toy');toyRack(shop,k)}
  }
  else if(cat==='play'){
   if(i%4===0){set('slide');slide(shop,k)}
   else if(i%4===1){set('train');train(shop,k)}
   else if(i%4===2){set('play');kiddieTable(shop,k)}
   else{set('toy');toyRack(shop,k)}
  }
 }



 function toy(shop,x,y,z,k,S){
  const bg=kids[k%7]
  if(k%4===1||k%4===3){
   const h=S*.8
   product('box',x,y,z,S,h,.49*S,bg)
   b(x,y+.15*h,z,S+.005,.003,.49*S+.003,milk,1)
   b(x,y+.874*h,z,S+.003,.018,.49*S+.003,shop.trim,1)
   print(shop.brand,x,y+.26*h,z+.246*S,S*.87,h*.406,bg,ink,0,1,'small')
  }else if(k%4===0)product('toycar',x,y,z,S,.483*S,.518*S,bg,-.18)
  else product('bear',x,y,z,.948*S,1.102*S,.839*S,['#b48252','#b6977a','#ce9656','#e0d6bf'][floor(k/2)%4])
 }
 function toyRack(shop,k){
  const w=1.902,d=.742
  plinth(shop,w,d,.23,shop.bg)
  b(0,.23,0,w-.041,1.003,.053,shop.wall)
  for(let i of [-1,1])b(i*(w*.5-.023),.23,0,.045,1.016,d,shop.trim)
  for(let j=0;j<3;j++){
   const y=.23+.336*j
   if(j)b(0,y-.027,0,w-.061,.027,d,shop.wall)
   for(let s of [-1,1]){
    b(0,y-.028,s*.369,w-.062,.026,.008,kids[(k+j)%7],1)
    for(let i=-3;i<=3;i++){
     const m=active.m
     if(s<0)active.m=m.clone().multiply(transform(0,0,0,1,1,1,PI))
     toy(shop,i*.25,y,.194,i+3+3*j+k,.229)
     if(i%2===0)ticket(i*.25,y-.043,.38,i+4+j)
     active.m=m
    }
   }
   report.rows+=2
  }
  b(0,1.212,0,w,.044,d+.017,shop.wall)
  for(let i=-2;i<=2;i++)toy(shop,i*.36,1.256,.108,k+i+2,.314)
 }
 function kiddieTable(shop,k,lounge=false){
  c(0,0,0,.337,.053,.337,shop.trim)
  c(0,.053,0,.117,.402,.117,walnut)
  c(0,.455,0,.839,.057,.839,cream)
  if(!lounge){
   for(let i=0;i<5;i++){
    const x=-.245+.12*i
    for(let j=0;j<1+i%3;j++)product('box',x,.512+.082*j,.121-.059*i,.103,.082,.103,kids[(k+j+i)%7])
   }
  }else{
   b(0,.512,0,.26,.026,.306,shop.trim)
   toy(shop,-.199,.512,.209,k,.154)
  }
  for(let i of [-1,1]) {
   const x=i*.688
   c(x,0,0,.319,.277,.319,kids[(k+i+1)%7])
   c(x,.277,0,.346,.046,.346,oak)
   put('cushion',x,.323,0,.341,.061,.344,kids[(k+i+1)%7])
  }
 }
 function slide(shop,k){
  put('cushion',0,0,0,1.932,.063,.957,'#839d9a')
  const view=kids[k%7]
  b(-.427,.063,0,.401,.677,.55,view)
  b(-.427,.74,0,.425,.055,.61,milk)
  for(let i of [-1,1]){
   for(let j of [-1,1])c(-.427+i*.198,.795,.28*j,.052,.352,.052,walnut)
   line(-.625,1.146,.28*i,-.229,1.146,.28*i,.053,walnut)
   line(-.897,.068,.254*i,-.626,.78,.254*i,.056,bronze,2)
   line(-.194,.856,.254*i,.754,.164,.254*i,.105,view,2)
   c(-.19,.776,.254*i,.076,.109,.076,view)
  }
  for(let i=0;i<4;i++)b(-.838+i*.063,.208+i*.153,0,.132,.046,.534,milk)
  b(.287,.399,0,1.207,.063,.524,'#d99857',2,'paint',0,0,-.623)
  b(.782,.068,0,.239,.062,.542,'#d99857')
 }
 function train(shop,k){
  plinth(shop,1.85,.94,.555,shop.trim)
  b(0,.555,0,1.809,.034,.893,'#a6b383')
  for(let j of [-1,1]){
   for(let i=0;i<17;i++)b(-.532+.0665*i,.589,j*.295,.024,.016,.13,walnut,1)
   for(let i of [-1,1])b(0,.605,j*(.295+.036*i),1.096,.013,.014,coal)
   for(let i=0;i<11;i++){
    const a=(i-5)*PI/11
    for(let s of [-1,1]){
     let r=.295+s*.036
     b((.533+r*cos(a))*j,.605,r*sin(a),r*.302,.013,.014,coal,1,'paint',-a*j-Q)
    }
   }
  }
  for(let j=-2;j<=2;j++){
   const x=.193*j
   for(let a of [-1,1])for(let z of [-1,1])c(x+.061*a,.645,.295+.035*z,.053,.015,.053,ink,1,'paint',0,Q*z)
   b(x,.662,.295,.174,.042,.117,walnut)
   product('box',x,.704,.295,.164,.089,.12,kids[(j+2+k)%7])
   if(j>0)b(x,.792,.295,.126,.044,.107,cream,1)
   if(j===-2)c(x-.044,.793,.295,.049,.097,.049,ink)
  }
  for(let i=-1;i<=1;i++){
   const x=i*.285
   product('box',x,.589,0,.16,.15,.161,cream)
   b(x-.059,.759,0,.15,.021,.208,kids[(i+1+k)%7],1,'paint',0,0,.643)
   b(x+.059,.759,0,.15,.021,.208,kids[(i+1+k)%7],1,'paint',0,0,-.643)
   b(x,.589,.081,.042,.092,.011,walnut,1)
  }
 }


// R19.9 • merchant rooms on the ground floor. Layout coordinates are site metres.
 // Fixtures retain the shared R19 bag, tablet, mirror, display, clothing and register models.
 const schedule199={"3":[["wall",268.385,-32.33,90,1.197,0.506],["wall",268.385,-33.53,90,1.197,0.506],["wall",268.385,-34.73,90,1.197,0.506],["wall",268.385,-35.93,90,1.197,0.506],["wall",268.385,-37.13,90,1.197,0.506],["wall",268.385,-38.33,90,1.197,0.506],["art",274.72,-37.8,90,1.237,0.104],["side",269.565,-44.19,0,1.188,0.48],["side",269.24,-31.39,180,1.2,0.48],["side",270.5,-31.39,180,1.18,0.48],["low",270.72,-44.19,0,1.05,0.6],["bag",271.195,-33.55,90,1.966,1.42],["bag",271.195,-35.519,90,1.966,1.42],["bag",271.195,-37.488,90,1.966,1.42],["bag",271.195,-39.457,90,1.966,1.42],["bag",271.195,-41.426,90,1.966,1.42],["leatherTall",274.22,-35.3186,-90,1.652,0.63],["leatherTall",274.22,-36.9729,-90,1.652,0.63],["leatherTall",274.22,-38.6271,-90,1.652,0.63],["leatherTall",274.22,-40.2814,-90,1.652,0.63],["figure",274.87,-39.184,90,0.713,0.59],["figure",274.87,-39.9,90,0.713,0.59],["figure",274.87,-40.616,90,0.713,0.59],["figure",274.87,-34.984,90,0.713,0.59],["figure",274.87,-35.7,90,0.713,0.59],["figure",274.87,-36.416,90,0.713,0.59]],"4":[["wall",331.615,-32.33,-90,1.197,0.506],["wall",331.615,-33.53,-90,1.197,0.506],["wall",331.615,-34.73,-90,1.197,0.506],["wall",331.615,-35.93,-90,1.197,0.506],["wall",331.615,-37.13,-90,1.197,0.506],["wall",331.615,-38.33,-90,1.197,0.506],["art",325.28,-37.8,-90,1.237,0.104],["side",330.435,-44.19,0,1.188,0.48],["side",330.76,-31.39,-180,1.2,0.48],["side",329.5,-31.39,-180,1.18,0.48],["low",329.28,-44.19,0,1.05,0.6],["bag",328.805,-33.55,-90,1.966,1.42],["bag",328.805,-35.519,-90,1.966,1.42],["bag",328.805,-37.488,-90,1.966,1.42],["bag",328.805,-39.457,-90,1.966,1.42],["bag",328.805,-41.426,-90,1.966,1.42],["leatherTall",325.78,-35.3186,90,1.652,0.63],["leatherTall",325.78,-36.9729,90,1.652,0.63],["leatherTall",325.78,-38.6271,90,1.652,0.63],["leatherTall",325.78,-40.2814,90,1.652,0.63],["figure",325.13,-39.184,-90,0.713,0.59],["figure",325.13,-39.9,-90,0.713,0.59],["figure",325.13,-40.616,-90,0.713,0.59],["figure",325.13,-34.984,-90,0.713,0.59],["figure",325.13,-35.7,-90,0.713,0.59],["figure",325.13,-36.416,-90,0.713,0.59]],"5":[["desk",269.82,-16.43,90,2.0,0.7],["wall",270.276,-23.23,0,0.897,0.44],["wall",265.805,-27.63,0,0.589,0.44],["wall",266.397,-27.63,0,0.589,0.44],["wall",266.989,-27.63,0,0.589,0.44],["wall",267.64,-26.87,-90,0.897,0.44],["wall",267.64,-25.97,-90,0.897,0.44],["wall",267.64,-25.07,-90,0.897,0.44],["wall",267.64,-24.17,-90,0.897,0.44],["wall",268.475,-23.23,0,0.897,0.44],["wall",269.375,-23.23,0,0.897,0.44],["wall",267.6385,-17.37,180,0.674,0.44],["wall",266.9615,-17.37,180,0.674,0.44],["art",268.57,-17.557,180,1.143,0.066],["island",269.853,-19.945,180,1.187,0.646],["island",268.663,-19.945,180,1.187,0.646],["island",267.473,-19.945,180,1.187,0.646],["island",267.473,-19.295,0,1.187,0.646],["island",268.663,-19.295,0,1.187,0.646],["island",269.853,-19.295,0,1.187,0.646]],"6":[["desk",330.18,-16.43,-90,2.0,0.7],["wall",329.724,-23.23,0,0.897,0.44],["wall",334.195,-27.63,0,0.589,0.44],["wall",333.603,-27.63,0,0.589,0.44],["wall",333.011,-27.63,0,0.589,0.44],["wall",332.36,-26.87,90,0.897,0.44],["wall",332.36,-25.97,90,0.897,0.44],["wall",332.36,-25.07,90,0.897,0.44],["wall",332.36,-24.17,90,0.897,0.44],["wall",331.525,-23.23,0,0.897,0.44],["wall",330.625,-23.23,0,0.897,0.44],["wall",332.3615,-17.37,-180,0.674,0.44],["wall",333.0385,-17.37,-180,0.674,0.44],["art",331.43,-17.557,-180,1.143,0.066],["island",330.147,-19.945,-180,1.187,0.646],["island",331.337,-19.945,-180,1.187,0.646],["island",332.527,-19.945,-180,1.187,0.646],["island",332.527,-19.295,0,1.187,0.646],["island",331.337,-19.295,0,1.187,0.646],["island",330.147,-19.295,0,1.187,0.646]],"7":[["desk",274.65,2.2,90,2,0.7],["wall",266.756,-5.623,0,0.801,0.445],["side",267.562,-5.623,0,0.801,0.445],["side",268.368,-5.623,0,0.801,0.445],["side",269.174,-5.623,0,0.801,0.445],["side",269.98,-5.623,0,0.801,0.445],["side",270.786,-5.623,0,0.801,0.445],["wall",265.95,-5.623,0,0.801,0.445],["art",273.06,1.47,90,1.066,0.076],["wall",265.038,1.13,102,0.898,0.415],["wall",265.23,2.03,103,0.898,0.415],["wall",265.45,2.93,104,0.898,0.415],["wall",265.685,3.83,106,0.898,0.415],["wall",265.95,4.73,108,0.898,0.415],["wall",266.255,5.62,109,0.898,0.415],["wall",266.565,6.5,111,0.898,0.415],["wall",275.98,-5.61,0,0.897,0.45],["side",275.08,-5.61,0,0.897,0.45],["side",276.4682,8.0412,-144.9,0.897,0.392],["side",275.7318,8.5588,-144.9,0.897,0.392],["side",271.29,11.69,-144.9,0.897,0.392],["low",274.18,-5.51,0,0.83,0.6],["low",275.35,6.35,90,1.05,0.6],["island",267.795,-3.56,270,1.187,0.646],["island",268.445,-3.56,90,1.187,0.646],["island",267.795,-1.165,270,1.187,0.646],["island",267.795,0.025,270,1.187,0.646],["island",267.795,1.215,270,1.187,0.646],["island",267.795,2.405,270,1.187,0.646],["island",267.795,3.595,270,1.187,0.646],["island",268.445,3.595,90,1.187,0.646],["island",268.445,2.405,90,1.187,0.646],["island",268.445,1.215,90,1.187,0.646],["island",268.445,0.025,90,1.187,0.646],["island",268.445,-1.165,90,1.187,0.646],["island",270.31,-3.295,270,1.187,0.646],["island",270.31,-2.105,270,1.187,0.646],["island",270.31,-0.915,270,1.187,0.646],["island",270.31,0.275,270,1.187,0.646],["island",270.96,0.275,90,1.187,0.646],["island",270.96,-0.915,90,1.187,0.646],["island",270.96,-2.105,90,1.187,0.646],["island",270.96,-3.295,90,1.187,0.646],["island",270.31,2.68,270,1.187,0.646],["island",270.31,3.87,270,1.187,0.646],["island",270.31,5.06,270,1.187,0.646],["island",270.31,6.25,270,1.187,0.646],["island",270.31,7.44,270,1.187,0.646],["island",270.96,7.44,90,1.187,0.646],["island",270.96,6.25,90,1.187,0.646],["island",270.96,5.06,90,1.187,0.646],["island",270.96,3.87,90,1.187,0.646],["island",270.96,2.68,90,1.187,0.646],["island",272.825,-3.295,270,1.187,0.646],["island",272.825,-2.105,270,1.187,0.646],["island",272.825,-0.915,270,1.187,0.646],["island",272.825,0.275,270,1.187,0.646],["island",273.475,0.275,90,1.187,0.646],["island",273.475,-0.915,90,1.187,0.646],["island",273.475,-2.105,90,1.187,0.646],["island",273.475,-3.295,90,1.187,0.646],["island",272.825,3.98,270,1.187,0.646],["island",272.825,5.17,270,1.187,0.646],["island",272.825,6.36,270,1.187,0.646],["island",272.825,7.55,270,1.187,0.646],["island",273.475,7.55,90,1.187,0.646],["island",273.475,6.36,90,1.187,0.646],["island",273.475,5.17,90,1.187,0.646],["island",273.475,3.98,90,1.187,0.646]],"8":[["desk",325.35,2.2,-90,2,0.7],["wall",333.244,-5.623,0,0.801,0.445],["side",332.438,-5.623,0,0.801,0.445],["side",331.632,-5.623,0,0.801,0.445],["side",330.826,-5.623,0,0.801,0.445],["side",330.02,-5.623,0,0.801,0.445],["side",329.214,-5.623,0,0.801,0.445],["wall",334.05,-5.623,0,0.801,0.445],["art",326.94,1.47,-90,1.066,0.076],["wall",334.962,1.13,-102,0.898,0.415],["wall",334.77,2.03,-103,0.898,0.415],["wall",334.55,2.93,-104,0.898,0.415],["wall",334.315,3.83,-106,0.898,0.415],["wall",334.05,4.73,-108,0.898,0.415],["wall",333.745,5.62,-109,0.898,0.415],["wall",333.435,6.5,-111,0.898,0.415],["wall",324.02,-5.61,0,0.897,0.45],["side",324.92,-5.61,0,0.897,0.45],["side",323.5318,8.0412,144.9,0.897,0.392],["side",324.2682,8.5588,144.9,0.897,0.392],["side",328.71,11.69,144.9,0.897,0.392],["low",325.82,-5.51,0,0.83,0.6],["low",324.65,6.35,-90,1.05,0.6],["island",332.205,-3.56,-270,1.187,0.646],["island",331.555,-3.56,-90,1.187,0.646],["island",332.205,-1.165,-270,1.187,0.646],["island",332.205,0.025,-270,1.187,0.646],["island",332.205,1.215,-270,1.187,0.646],["island",332.205,2.405,-270,1.187,0.646],["island",332.205,3.595,-270,1.187,0.646],["island",331.555,3.595,-90,1.187,0.646],["island",331.555,2.405,-90,1.187,0.646],["island",331.555,1.215,-90,1.187,0.646],["island",331.555,0.025,-90,1.187,0.646],["island",331.555,-1.165,-90,1.187,0.646],["island",329.69,-3.295,-270,1.187,0.646],["island",329.69,-2.105,-270,1.187,0.646],["island",329.69,-0.915,-270,1.187,0.646],["island",329.69,0.275,-270,1.187,0.646],["island",329.04,0.275,-90,1.187,0.646],["island",329.04,-0.915,-90,1.187,0.646],["island",329.04,-2.105,-90,1.187,0.646],["island",329.04,-3.295,-90,1.187,0.646],["island",329.69,2.68,-270,1.187,0.646],["island",329.69,3.87,-270,1.187,0.646],["island",329.69,5.06,-270,1.187,0.646],["island",329.69,6.25,-270,1.187,0.646],["island",329.69,7.44,-270,1.187,0.646],["island",329.04,7.44,-90,1.187,0.646],["island",329.04,6.25,-90,1.187,0.646],["island",329.04,5.06,-90,1.187,0.646],["island",329.04,3.87,-90,1.187,0.646],["island",329.04,2.68,-90,1.187,0.646],["island",327.175,-3.295,-270,1.187,0.646],["island",327.175,-2.105,-270,1.187,0.646],["island",327.175,-0.915,-270,1.187,0.646],["island",327.175,0.275,-270,1.187,0.646],["island",326.525,0.275,-90,1.187,0.646],["island",326.525,-0.915,-90,1.187,0.646],["island",326.525,-2.105,-90,1.187,0.646],["island",326.525,-3.295,-90,1.187,0.646],["island",327.175,3.98,-270,1.187,0.646],["island",327.175,5.17,-270,1.187,0.646],["island",327.175,6.36,-270,1.187,0.646],["island",327.175,7.55,-270,1.187,0.646],["island",326.525,7.55,-90,1.187,0.646],["island",326.525,6.36,-90,1.187,0.646],["island",326.525,5.17,-90,1.187,0.646],["island",326.525,3.98,-90,1.187,0.646]],"9":[["desk",278.575,13.75,180,1.5,0.7],["island",276.4336,15.5588,215,1.187,0.646],["island",276.8064,16.0912,35,1.187,0.646],["wall",279.123,16.605,-90,0.721,0.446],["wall",279.123,17.329,-90,0.721,0.446],["wall",279.123,18.053,-90,0.721,0.446],["wall",279.123,18.777,-90,0.721,0.446],["wall",279.123,19.501,-90,0.721,0.446],["wall",280.96,20.383,0,0.86,0.437],["wall",281.823,20.383,0,0.86,0.437],["wall",282.686,20.383,0,0.86,0.437],["wall",283.549,20.383,0,0.86,0.437],["wall",284.175,21.01,-90,0.784,0.37],["wall",285.01,21.793,0,0.572,0.437],["wall",285.585,21.793,0,0.572,0.437],["wall",286.16,21.793,0,0.572,0.437],["wall",286.735,21.793,0,0.572,0.437],["wall",287.37699999999995,22.427,-90,0.704,0.437],["wall",287.37699999999995,23.134,-90,0.704,0.437],["wall",287.37699999999995,23.841,-90,0.704,0.437],["wall",287.37699999999995,24.548,-90,0.704,0.437],["wall",287.37699999999995,25.255,-90,0.704,0.437],["wall",273.7805,17.7447,130,0.883,0.348],["wall",273.211,17.066,130,0.883,0.348],["wall",272.6415,16.3873,130,0.883,0.348],["wall",280.2981,23.5366,146,0.897,0.34],["wall",279.5519,23.0334,146,0.897,0.34],["art",275.612,16.531,-145,1.234,0.085]],"10":[["desk",321.425,13.75,-180,1.5,0.7],["island",323.5664,15.5588,-215,1.187,0.646],["island",323.1936,16.0912,-35,1.187,0.646],["wall",320.877,16.605,90,0.721,0.446],["wall",320.877,17.329,90,0.721,0.446],["wall",320.877,18.053,90,0.721,0.446],["wall",320.877,18.777,90,0.721,0.446],["wall",320.877,19.501,90,0.721,0.446],["wall",319.04,20.383,0,0.86,0.437],["wall",318.177,20.383,0,0.86,0.437],["wall",317.314,20.383,0,0.86,0.437],["wall",316.451,20.383,0,0.86,0.437],["wall",315.825,21.01,90,0.784,0.37],["wall",314.99,21.793,0,0.572,0.437],["wall",314.415,21.793,0,0.572,0.437],["wall",313.84,21.793,0,0.572,0.437],["wall",313.265,21.793,0,0.572,0.437],["wall",312.623,22.427,90,0.704,0.437],["wall",312.623,23.134,90,0.704,0.437],["wall",312.623,23.841,90,0.704,0.437],["wall",312.623,24.548,90,0.704,0.437],["wall",312.623,25.255,90,0.704,0.437],["wall",326.2195,17.7447,-130,0.883,0.348],["wall",326.789,17.066,-130,0.883,0.348],["wall",327.3585,16.3873,-130,0.883,0.348],["wall",319.7019,23.5366,-146,0.897,0.34],["wall",320.4481,23.0334,-146,0.897,0.34],["art",324.388,16.531,145,1.234,0.085]],"12":[["desk",319.11,14.185,-140,2,0.7],["wall",318.05,19.58,180,0.897,0.443],["wall",317.15,19.58,180,0.897,0.443],["wall",316.25,19.58,180,0.897,0.443],["wall",320.115,16.649,-90,0.751,0.443],["wall",320.115,17.403,-90,0.751,0.443],["wall",320.115,18.157,-90,0.751,0.443],["wall",320.115,18.911,-90,0.751,0.443],["wall",320.115,15.888,-90,0.751,0.443],["art",319.349,19.54,180,0.968,0.094],["low",316.26,16.83,90,1.2,0.8],["low",318.27,17.48,90,1.2,0.8]],"15":[["desk",289.785,-42.08,180,2,0.7],["wall",282.881,-41.21,90,0.897,0.45],["wall",282.881,-42.11,90,0.897,0.45],["wall",282.881,-43.01,90,0.897,0.45],["wall",283.61,-40.38,180,0.857,0.45],["wall",284.47,-40.38,180,0.857,0.45],["wall",285.33,-40.38,180,0.857,0.45],["wall",286.19,-40.38,180,0.857,0.45],["wall",287.05,-40.38,180,0.857,0.45],["art",287.93,-40.555,180,0.8,0.1],["figure",291.348,-40.82,180,0.68,0.57]],"16":[["desk",310.215,-42.08,-180,2,0.7],["wall",317.119,-41.21,-90,0.897,0.45],["wall",317.119,-42.11,-90,0.897,0.45],["wall",317.119,-43.01,-90,0.897,0.45],["wall",316.39,-40.38,-180,0.857,0.45],["wall",315.53,-40.38,-180,0.857,0.45],["wall",314.67,-40.38,-180,0.857,0.45],["wall",313.81,-40.38,-180,0.857,0.45],["wall",312.95,-40.38,-180,0.857,0.45],["art",312.07,-40.555,-180,0.8,0.1]]}, brands199={"3":[2,"VALDREN",144.8],"4":[11,"ORLAVIN",144.7],"5":[3,"paleyne",81.2],"6":[10,"HALVIQUE",81.2],"7":[4,"ONYVÈRE",197.1],"8":[8,"FERNOLÉ",196.4],"9":[5,"QUIVELLE",101.7],"10":[9,"TALVÉO",102.1],"12":[7,"ESKAVÉ",37.1],"15":[14,"VALDREN",38.0],"16":[15,"ONYVÈRE",38.0]}, crop199={"VALDREN_로고":[0.0026855,0.0063477,0.1040039,0.2080078],"ORLAVIN_로고":[0.1130371,0.0063477,0.1040039,0.2080078],"HALVIQUE_로고":[0.2233887,0.0063477,0.1040039,0.2080078],"QUIVELLE_로고":[0.3337402,0.0063477,0.1040039,0.2080078],"paleyne_로고":[0.4440918,0.0063477,0.1040039,0.2080078],"ONYVÈRE_로고":[0.5544434,0.0063477,0.1040039,0.2080078],"FERNOLÉ_로고":[0.6647949,0.0063477,0.1040039,0.2080078],"TALVÉO_로고":[0.7751465,0.0063477,0.1040039,0.2080078],"ANS_CAFÉ_로고":[0.885498,0.0063477,0.1040039,0.2080078],"VALDREN_캠페인포스터_모델":[0.0026855,0.6625977,0.1108398,0.3330078],"VALDREN_캠페인포스터":[0.0026855,0.3051758,0.0932617,0.2802734],"ORLAVIN_캠페인포스터_모델":[0.1179199,0.6625977,0.1108398,0.3330078],"ORLAVIN_캠페인포스터":[0.1003418,0.3051758,0.0932617,0.2802734],"HALVIQUE_캠페인포스터_모델":[0.2331543,0.6625977,0.1108398,0.3330078],"HALVIQUE_캠페인포스터":[0.197998,0.3051758,0.0932617,0.2802734],"QUIVELLE_캠페인포스터_모델":[0.3483887,0.6625977,0.1108398,0.3330078],"QUIVELLE_캠페인포스터":[0.2956543,0.3051758,0.0932617,0.2802734],"paleyne_제품사진":[0.4660645,0.6567383,0.1269531,0.3388672],"ONYVÈRE_제품사진":[0.5979004,0.6567383,0.1269531,0.3388672],"FERNOLÉ_제품사진":[0.7297363,0.6567383,0.1269531,0.3388672],"TALVÉO_제품사진":[0.8615723,0.6567383,0.1269531,0.3388672],"광고판1_VALDREN":[0.3962402,0.2299805,0.0820312,0.4111328],"광고판2_ONYVERE":[0.4846191,0.2299805,0.0820312,0.4111328],"팝업2_화장품":[0.5739746,0.2299805,0.1547852,0.4130859],"ANS_CAFÉ_음식사진":[0.7365723,0.2456055,0.2592773,0.3886719]}
 const photographs199=[],palette199={
   3:['#5B3F2A','#A88B5E'],4:['#2B2D30','#A88B5E'],5:['#F2EEEA','#B98A78'],
   6:['#8E8A84','#C9CCCF'],7:['#1F1F22','#B8964E'],8:['#B08B62','#8FA08A'],
   9:['#8C6F7A','#EDE3E6'],10:['#3A4148','#C9CCCF'],12:['#F0DAD3','#C78F82'],
   15:['#5B3F2A','#A88B5E'],16:['#1F1F22','#B8964E']
 }
 let dispose199
 function art199(key,x,y,z,w,H,yaw=0,tilt=0){
   const m=active.m.clone().multiply(transform(x,y,z,w,H,1,yaw,tilt,0))
   if(!crop199[key])throw new Error('1F art key '+key)
   photographs199.push([key,m])
 }
 // 25 supplied originals in one 2048 x 1024 WebP, rendered as a single draw call.
 function atlas199(){
   const pos=[],uv=[],idx=[],pt=new V()
   for(const [key,m] of photographs199){
     const [x,y,w,d]=crop199[key],i=pos.length/3
     for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
       pt.set(u-.5,v,0).applyMatrix4(m)
       pos.push(pt.x,pt.y,pt.z);uv.push(x+u*w,y+v*d)
     }
     idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
   const img=new Image(),tex=new T.Texture(img)
   tex.encoding=T.sRGBEncoding;tex.anisotropy=4;tex.name='1F gallery'
   const material=new T.MeshBasicMaterial({map:tex,toneMapped:false})
   const mesh=new T.Mesh(geo,material)
   mesh.name='1F • campaign and product photography';mesh.visible=false
   site.add(mesh)
   img.onload=()=>{if(img.naturalWidth===2048){tex.needsUpdate=true;mesh.visible=true;report.loaded199=true}}
   img.onerror=()=>{report.loaded199=false}
   img.src='data:image/webp;base64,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'
   report.gallery199={keys:[...new Set(photographs199.map(x=>x[0]))],instances:photographs199.length}
   dispose199=()=>{img.onload=img.onerror=null;geo.dispose();material.dispose();tex.dispose()}
 }
 // Staff at staffed registers; head, lapels, name tag, bun, relaxed hands, shoe lasts.
 form('attendant199',({L,shell,rod,box,sphere,cyl})=>{
   const skin='#dbab89',hair='#332822',n=L?5:9
   for(const s of [-1,1]){
     rod(.083*s,.06,.006,.085*s,.775,0,L?.107:.097,skin)
     sphere(.082*s,.056,.049,.105,.087,.204,'#27201e')
     if(!L){
       box(.082*s,.002,-.016,.067,.043,.067,coal)
       sphere(.086*s,.458,.018,.097,.139,.1,skin)
     }
   }
   shell([[.49,.34,.222],[.801,.352,.245],[.944,.262,.19]],n,'#302f35')
   shell([[.839,.364,.245],[1.02,.279,.196],[1.224,.36,.242,0,.021],[1.342,.395,.196],[1.398,.19,.166]],n)
   shell([[1.339,.108,.111],[1.44,.109,.108]],n,skin)
   sphere(0,1.515,.014,.18,.24,.19,skin)
   sphere(0,1.55,-.016,.19,.209,.197,hair)
   sphere(0,1.486,-.104,.113,.109,.105,hair)
   for(const s of [-1,1]){
     rod(.157*s,1.303,0,.205*s,1.076,.009,.09)
     rod(.205*s,1.077,.012,.087*s,1.011,.175,.078)
     rod(.084*s,1.009,.17,.023*s,1.01,.194,.046,skin)
     if(!L){
      box(.067*s,1.222,.13,.049,.175,.015,milk,0,0,-.435*s)
      sphere(.039*s,1.528,.104,.018,.011,.006,hair)
      sphere(.088*s,1.497,.028,.021,.047,.031,skin)
      rod(.038*s,1.544,.099,.054*s,1.54,.089,.006,hair)
     }
   }
   if(!L){
     sphere(0,1.498,.105,.024,.041,.018,skin)
     sphere(0,1.463,.1,.047,.009,.008,'#a4655f')
     box(.105,1.258,.134,.067,.028,.011,brass)
     for(let i=0;i<3;i++)sphere(0,1.065+i*.066,.126,.015,.015,.016,brass)
   }
 })
 form('silhouette199',({shell,box})=>{
   shell([[0,.241,.18],[.89,.315,.22],[1.3,.39,.182]],4)
   shell([[1.33,.186,.19],[1.61,.19,.18]],4,'#856d5d')
 })
 form('sprig199',({shell,rod})=>{
   rod(0,0,0,0,.148,0,.004,'#5c6f46')
   for(let i=0;i<4;i++){
     let s=i%2?1:-1,y=.012+i*.026
     shell([[y,.004,.003],[y+.026,.034,.009,s*.022],[y+.063,.003,.002,s*.048]],5,i%2?'#788653':'#91a66e',.8)
   }
 })
 const aux199={name:'1F service',trim:brass,accent:'#655443',record:{sets:[]}}
 function staff199(X,Z,a,chair=1,shop=aux199){
   const g=frame(X-260,18-Z,a,.494,.375,shop,'staff')
   b(0,.007,.017,.34,.009,.225,'#796e5f',1)
   const crew=(C.staff21??=[])
   const role=shop===aux199?(X<300?7:6):[11,14,12,13][(crew.length+f)%4]
   if(!globalThis.Model21?.staffOnly25)crew.push({role,x:X,y:h+.024,z:Z,yaw:a,shop:shop.name||'안내'})
   if(chair){
     const pad=shop.bid===3?.03:shop.bid===4?.04:0
     const x=X-260+pad*sin(a)+chair*.555*cos(a),y=18-Z-pad*cos(a)+chair*.555*sin(a)
     const q=frame(x,y,a,.44,.45,shop,'chair')
     stool(shop,0,0,.401,.448)
     for(const j of [-1,1])b(.161*j,.365,-.181,.025,.332,.023,steel,1,'metal')
     b(0,.631,-.186,.399,.162,.049,shop.wall||coal)
     far199(q,()=>{b(0,.028,0,.335,.416,.355,shop.wall||coal);b(0,.436,-.168,.389,.344,.043,coal)})
   }
 }
 function far199(g,fn){
   const regular=g.list
   g.list=[]
   fn()
   g.far199=g.list
   g.list=regular
 }
 // Counter, leather showcase and wall runs use the same mesh kit as floors 2–6.
 // For narrow modules use a single uninterrupted bay; brand codes select actual stock.
 function fill199(shop,style,W,D,k){
   const isBag=shop.category==='bag',s=shop.stock,skin=shop.bid===8
   const shades=shop.trim,carcass=shop.wall
   const recipe=shop.bid===9?['dropper','cream','tube19']:shop.bid===10?['toner','tube19','cream']:
    shop.brand==='ONYVÈRE'?['parfum','parfum','toner']:skin?['toner','dropper','cream']:['lip','pact','tube19','cream']
   const assortment=(y,z,w,n,a=0,hasLabels=false)=>{
    if(isBag){
     const bags=max(1,floor((w+.034)/.344))
     for(let i=0;i<bags;i++){
       const small=(n+i+k)%4===2,x=((i+.5)/bags-.5)*w
       product(small?'clutch':'bag',x,y,z,min(w/bags-.023,small?.284:.314),small?.183:.281,.12,s[(n+i+k)%s.length],a+.074*sin(i+3*n))
     }
     report.rows++
    }else beautyRow(shop,0,y,z,w,n+k,[...recipe.slice(n%recipe.length),...recipe.slice(0,n%recipe.length)],a,hasLabels)
   }
   if(shop.bid===6&&style==='island'&&(k===14||k===19)){
     // The two corridor-facing modules have low mannequin steps integrated into the same base.
     plinth(shop,W-.006,D-.006,.146)
     const side=k===14?1:-1
     model1910(shop,.296*side,.146,0,.935,0,couture[k%couture.length],side,true,true) // a24: 옆·서로 보기 대신 복도(앞) 정면
     b(-.283*side,.146,0,.547,.472,D-.038,carcass)
     b(-.283*side,.618,0,.553,.028,D-.027,cream)
     for(const t of [-1,1])product(t===1?'bag':'clutch',-.28*side,.646,t*.132,.299,t===1?.269:.177,.131,s[(k+t)%s.length])
     ticket(-.153*side,.646,.249,k)
   }else if(style==='figure'){
     b(0,0,0,W-.006,.072,D-.016,shades,1,'metal')
     b(0,.072,0,W-.006,.074,D-.016,cream)
     model1910(shop,0,.146,0,1,0,couture[(k+shop.bid)%couture.length],k%2?-1:1,true,true)
   }else if(style==='wall'){
     if(D<.13){
       // Slim return in front of the side of a campaign tower.
       b(0,.052,0,W-.036,2.070,D-.006,carcass)
       return
     }
     if(isBag&&W>=1.06&&D>.45){
       const n=(k+shop.bid)%s.length
       cabinet({...shop,stock:s.slice(n).concat(s.slice(0,n))},W-.005,D-.011);return
     }
     const roof=2.16,base=isBag?.297:.568,levels=isBag?4:5
     b(0,0,0,W-.044,.103,D-.052,coal)
     b(0,.091,0,W-.012,base-.091,D-.025,carcass)
     b(0,base,-D*.5+.018,W-.021,roof-base,.034,carcass)
     for(let s of [-1,1]){
       b(s*(W*.5-.02),.075,-.052,.037,roof-.075,D-.112,carcass)
       b(s*(W*.5-.02),.083,D*.5-.107,.015,roof-.083,.008,shades,1,'metal')
     }
     b(0,roof-.21,-.051,W-.006,.218,D-.109,carcass)
     b(0,roof-.213,.02,W-.094,.008,D*.42,warm,1,'light')
     b(0,base+.024,-D*.5+.039,W-.094,roof-base-.29,.011,'#f6ead3',1,'light')
     print(shop.brand,0,1.998,D*.5-.103,W-.086,.125,carcass,shop.dark?milk:ink,0,1)
     for(let j=0;j<levels;j++){
       const y=base+j*(roof-.224-base)/levels
       const lip=.5*D-.009-.012*j,reach=lip-(isBag?.084:.052)
       const left=-D*.5+.03
       b(0,y,(left+lip)*.5,W-.053,.016,lip-left,cream)
       b(0,y,lip,W-.043,.010,.006,shades,1,'metal')
       b(0,y-.007,lip-.018,W-.113,.006,.005,warm,1,'light')
       const twoRows=!isBag&&D>.323&&j%2===0
       if(twoRows){b(0,y+.016,reach-.11,W-.09,.027,.106,carcass,1);assortment(y+.043,reach-.11,W-.096,j+2,0,false)}
       assortment(y+.016,reach,W-.101,j,0,true)
       if(j!==0)ticket(W*.22,y-.042,lip+.002,k+j)
     }
   }else if(style==='side'){
     plinth(shop,W-.005,D-.005,isBag?.585:.745)
     const height=isBag?.585:.745
     b(0,height,0,W-.037,.064,.036,carcass)
     for(const s of [-1,1]){
       const a=s===1?0:PI
       assortment(height,D*.226*s,W-.072,k,a,true)
       ticket(s*.21,height,D*.426*s,k,a)
     }
   }else if(style==='leatherTall'){
     // All twelve bags now face the open aisle. The other side of this fixture
     // forms a tailored backdrop to the mannequin walkway and campaign lightbox.
     const back=-D/2
     b(0,0,0,W-.02,.128,D-.025,carcass)
     b(0,.127,back+.036,W-.008,1.784,.066,carcass)
     for(let l=0;l<4;l++){
       const h=.13+l*.426
       b(0,h,.009-.006*l,W-.017,.030,D-.033-.012*l,cream)
       b(0,h+.008,D*.5-.016-.012*l,W-.015,.010,.009,shades,1,'metal')
       b(0,h+.392,-.076,W-.09,.011,.092,warm,1,'light')
       for(let g=-1;g<=1;g++){
        const mini=(g+l+k)%3===0
        product(mini?'clutch':'bag',g*.598,h+.030,D*.5-.115-.012*l,.315,mini?.176:.306,.154,s[(g+2+l+k)%s.length],g*-.084)
        ticket(g*.598+.235,h+.030,D*.5-.032-.012*l,k+l+g)
       }
     }
     b(0,1.827,-.041,W-.01,.084,D-.096,carcass)
     for(let u of [-1,1])b(u*(W*.5-.02),.114,-.036,.032,1.796,D-.084,shades,1,'metal')
     for(let j=0;j<9;j++)b((j-4)*W*.103,.153,back+.001,.012,1.72,.008,shades,1,'metal')
   }else if(style==='bag'){
     // Front and rear faces of the island are complete on both aisle sides.
     plinth(shop,W-.01,D-.013,.505)
     const m=active.m
     for(let s of [-1,1]){
       active.m=m.clone().multiply(transform(0,.505,s*.337,.996,.78,.796,s===1?0:PI))
       bagTable(shop,k+(s+1)*4)
     }
     active.m=m
   }else if(style==='low'||style==='island'){
     const y=style==='low'?.712:.829
     plinth(shop,W-.006,D-.006,y)
     if(isBag){
       assortment(y,.036,W-.13,k)
       ticket(.177,y,.198,k)
       if(style==='island'){
         b(0,y,-.19,W-.126,.113,.162,shop.wall)
         assortment(y+.113,-.191,W-.154,k+1)
       }
     }else{
       b(0,y,-.051,W-.113,.018,D*.562,shades,1,'metal')
       b(0,y+.018,-.051,W-.126,.012,D*.545,cream)
       b(0,y+.03,-.132,W-.147,.065,.144,carcass)
       if(skin){
        put('sprig199',W*.387,y+.095,-.132,1,1,1,'#758456',0,1)
        const m=active.m;active.m=m.clone().multiply(transform(-.087,0,0,1,1,1))
        assortment(y+.095,-.132,W-.34,k+1)
        active.m=m
       }else assortment(y+.095,-.132,W-.157,k+1)
       assortment(y+.03,.014,W-.156,k,0,true)
       b(0,y,.174,W-.142,.036,.133,shop.bg)
       assortment(y+.036,.171,W-.151,k+2,0,true)
       if(shop.bid===5&&k%2===0)roundMirror(shop,.064,y,-.258,.121,.05)
       for(const s of [-1,1])ticket(.264*W*s,y,D*.5-.053,k+s+1)
     }
   }
 }
 function farFixture199(shop,style,W,D,k){
   const cabinet=style==='wall'||style==='leatherTall',bag=shop.category==='bag'
   const Y=style==='desk'?.844:style==='leatherTall'?1.911:cabinet?2.16:style==='bag'?.976:style==='side'?(bag?.585:.745):style==='low'?.712:.829
   if(style==='figure'||shop.bid===6&&style==='island'&&(k===14||k===19)){
     b(0,0,0,W,.146,D,cream)
     put('silhouette199',0,.146,0,1,1,1,couture[(k+shop.bid)%couture.length])
     return
   }
   if(style==='art'){const H=campaignProfile1910(shop.bid,W).top;b(0,.04,0,W-.01,H-.04,D-.008,shop.trim);return}
   if(cabinet&&D<.133){b(0,.045,0,W,2.07,D,shop.wall);return}
   b(0,.005,0,W-.008,Y-.046,D-.011,shop.wall)
   b(0,Y-.041,0,W-.002,.041,D-.004,cabinet?shop.trim:cream)
   if(style==='desk'){b(-W*.286,Y,-.077,.288,.293,.092,coal);return}
   if(cabinet){
     // Two runs of separated product silhouettes in the whole-floor LOD.
     // Keep the fronts inside the same footprint as the shelves at eye level.
     const sw=(W-.098)/3
     for(let level=0;level<2;level++){
       const y=(Y-.28)*(.33+.385*level)
       b(0,y-.027,D*.5-.004,W-.075,.028,.011,'#ffebce')
       for(let j=-1;j<=1;j++){
        const shade=bag?leather:shop.bid===8?['#c3b289','#6b8a84','#faf0c8']:['#aa7b57','#e7c284','#c49481','#e2cfbb']
        b(j*sw,y,D*.5-.003,sw*.78,bag?.215:.17,.014,shade[(k+j+level+2)%shade.length])
       }
     }
   }else{
     const shelf=bag?leather:shop.bid===7?['#6C4522','#E0B880','#382B22']:shop.bid===8?['#5a745d','#d5c9a5','#b69e7d']:['#d1ae9c','#935453','#806456','#c7827a']
     for(let i=-1;i<=1;i++)b(i*W*.303,Y,0,W*.24,bag?.219:.117,D*.626,shelf[(i+1+k)%shelf.length])
   }
 }
 function campaignProfile1910(id,W){
   const ratio=(id===15||id===16)?.4:[3,4,6,9].includes(id)?2/3:.75
   const height=min(1.8,(W-.032)/ratio),width=height*ratio
   const center=({5:2.064,6:2.064,7:2.04,8:2.04,9:2.08,10:2.08,12:1.683})[id]||1.359
   const yy=center-height*.5
   return {yy,width,height,top:.037+max(2.212,yy+height+.009)}
 }
 function campaign199(shop,W,D){
   const id=shop.bid,creative=id===12?'팝업2_화장품':id===15?'광고판1_VALDREN':id===16?'광고판2_ONYVERE':shop.brand+([3,4,6,9].includes(id)?'_캠페인포스터_모델':'_제품사진')
   const {yy,width,height,top}=campaignProfile1910(id,W)
   b(0,.037,0,W-.012,top-.037,D-.012,shop.trim,2,'metal')
   b(0,yy-.013,D*.5-.004,width+.022,height+.029,.009,warm,2,'light')
   art199(creative,0,yy,D*.5+.006,width,height)
   b(0,.06,0,W-.013,.081,D-.009,shop.wall)
 }
 function closeCard199(shop,style,W,D){
   const bag=style==='bag',H=bag||shop.bid===6||shop.bid===9?.45:.40
   const key=shop.brand+([3,4,6,9].includes(shop.bid)?'_캠페인포스터':'_제품사진')
   const x=0,y=bag?1.206:shop.category==='bag'?.944:.928,z=bag?0:-D*.5+.016
   const w=.30
   b(x,y,z,w+.017,H+.016,.022,shop.trim,1,'metal')
   b(x,y-(bag?.272:.224),z,.026,bag?.272:.224,.021,shop.trim,1,'metal')
   art199(key,x,y+.008,z+.014,w,H)
   art199(key,x,y+.008,z-.014,w,H,PI)
 }
 // The side opposite the till chair is a genuine walk-through hatch.
 // Hinge, oak edge, pulls and stone top rotate as a single assembly.
 function exit1911(id,x,y,a,W,D,hand,shop){
   const axis=hand*(W/2-.71),span=.694,parts=[]
   const hinge=.844
   const part=(l,d,z,w,dep,t,col)=>{
    const mesh=C.box(x,y,0,w,dep,t,col,a)
    mesh.userData.articulated=true;parts.push({mesh,l,d,z})
   }
   part(.357,0,-.031,span,D-.03,.062,shop.category==='cos'?K.colors.counter:cream)
   part(.683,0,-.065,.034,D-.06,.018,shop.trim)
   for(const d of [-.236,.236])part(.021,d,.007,.045,.084,.014,steel)
   function pose(t){
     const ang=PI*.5*t,cs=cos(ang),sn=sin(ang)
     for(const {mesh,l,d,z} of parts){
       const u=axis+hand*(l*cs-z*sn)
       mesh.position.set(x+u*cos(a)+d*sin(a),hinge+l*sn+z*cs,-y-u*sin(a)+d*cos(a))
       mesh.rotation.set(0,a,hand*ang,'YXZ');mesh.updateMatrix();mesh.userData.rewrite?.()
     }
   }
   const hatch={id,x,y,a,axis,hand,width:.695,open:0,pose}
   ;(C.retailHatches1911??=[]).push(hatch)
   ;(report.hatches1911??=[]).push({id,hand,width:.695,world:[x+260,18-y],axis})
   return hatch
 }
 function finish199(details){
   const block=C.navBlocks||(C.navBlocks=[]),totals=[]
   const before=groups.length
   for(const [bid,[index,brand,area]]of Object.entries(brands199)){
     const id=+bid,shop=shops.find(s=>s.index===index)
     if(!shop)throw new Error('Missing store B'+id)
     const [wall,trim]=palette199[id],category=[3,4,6,15].includes(id)?'bag':'cos'
     Object.assign(shop,{bid:id,category,brand,wall,trim,stock:category==='bag'?leather:couture})
     if(id>=12){shop.bg=wall;shop.accent=trim;shop.dark=new T.Color(wall).getHSL({}).l<.57}
     const r=shop.record,slots=schedule199[id]
     Object.assign(r,{brand,category,bid:'B'+id,area,count:slots.length,layout195:[],after:0})
     const flyer=id===9||id===10?2:id===6?15:slots.findIndex(v=>v[0]===(id<5?'bag':'island'))
     for(let k=0;k<slots.length;k++){
       const [style,X,Z,angle,W,D]=slots[k],a=angle*PI/180,x=X-260,y=18-Z
       const side1911=[3,5,7,9,15].includes(id)?-1:1
       const dx1911=style==='desk'?side1911*.355:0
       const shopW1911=style==='desk'?W-.71:W
       const g=frame(x+dx1911*cos(a),y+dx1911*sin(a),a,shopW1911,D,shop,style)
       if(style==='desk'){
         exit1911(id,x,y,a,W,D,-side1911,shop)
         ;(report.seats1911??=[]).push({id,angle:a,desk:[X,Z],offset:side1911*.555})
       }
       r.after+=W*D
       r.layout195.push([x,y,a,W,D,+['wall','art'].includes(style)])
       stamp(g.rec.x,g.rec.y,shopW1911-.015,D-.012,a,'rgba(47,31,23,.165)')
       if(style==='desk'){
         counter(shop,shopW1911,1,true)
         if(id!==12)art199(brand+'_로고',0,.187,.339,.446,.446)
         if(id===12){
           // The pop-up has its own beauty creative. The atrium café is advertised only on this separate card.
           art199('팝업2_화장품',0,.176,.339,.334,.445)
           b(.43,.844,-.263,.324,.375,.027,shop.trim,1,'metal')
           art199('ANS_CAFÉ_로고',.43,1.104,-.244,.108,.108)
           art199('ANS_CAFÉ_음식사진',.43,.857,-.244,.30,.225)
         }
       }else if(style==='art')campaign199(shop,W,D)
       else{
         fill199(shop,style,W,D,k)
         if(id<=10&&k===flyer)closeCard199(shop,style,W,D)
       }
       far199(g,()=>farFixture199(shop,style,shopW1911,D,k))
       if(style==='desk'){
         const c=floor(a/PI),side=id===9?-1:id===10?1:id===12?1:id===5?-1:id===6?1:id%2?-1:1
         const back=(id===3||id===4) ? .64 : id===9||id===10?.96:.80
         staff199(X-back*sin(a),Z-back*cos(a),a,side,shop)
       }
     }
     r.after=+r.after.toFixed(3);r.percent=+(100*r.after/area).toFixed(1)
     r.islands=slots.filter(v=>['island','bag','low','figure'].includes(v[0])).length
     const dt=details.find(v=>v[0]===shop.name)
     if(dt)dt[1]=slots.length
     else details.push([shop.name,slots.length])
     info.fixtures+=slots.length
     totals.push([shop.name,r.count,r.percent])
   }
   C.setRetailHatch1911=(id,amount)=>{
     const h=C.retailHatches1911.find(p=>p.id===id)
     if(!h)return false
     h.open=Math.min(1,Math.max(0,Number(amount)||0));h.pose(h.open);return true
   }
   for(const hatch of C.retailHatches1911)C.setRetailHatch1911(hatch.id,1)
   const plan=groups.slice(before).map(g=>g.rec)
   report.hatchBlocked1911=[]
   for(const h of C.retailHatches1911){
    const [x,y]=at(h.x,h.y,h.a,h.axis+h.hand*.36)
    const path={x,y,a:h.a,W:.63,D:1.4}
    for(const p of plan)if(collide(path,p,.003))report.hatchBlocked1911.push([h.id,p.shop,p.style])
   }
   for(let i=0;i<plan.length;i++){
     const p=plan[i]
     for(let j=0;j<i;j++)if(collide(p,plan[j],-.001))report.pairs.push([i,j])
     block.push({...p,id:'retail1-'+i,w:p.W,d:p.D,h:p.style==='wall'||p.style==='art'?2.215:p.style==='staff'?1.66:1.25,role:'display',space:'plan',type:'retail'})
   }
   report.serviceClips=plan.filter(p=>access.some(c=>collide(p,c,.022))).length
   report.stockTotal=Object.values(report.stock).reduce((v,n)=>v+n,0)
   report.schedule199=totals
   info.fashion19=report
 }

 // A20 uses measured fixture records. All furniture lives in the same instance
 // pools as R19, with one immutable local frame per plan record.
 function install20(list){
  // R20.7. A display is profiled in its own local frame. The surveyed aisle
  // clearance, staff point and drawer/hatch position are invariant.
  const audits=C.goodsAudit20=[],palette20=['#9F643A','#53666D','#B4A476','#804D54','#596649','#A47467','#274458','#E0CCAF','#442F32','#B68761']
  const variant=(root,k,cb)=>{let name=root+k;if(!geomDef[name])form(name,cb);return name}
  form('satchel20',({L,shell,box,arc})=>{
   shell([[0,.82,.76],[.1,1,1],[.56,.95,.89],[.71,.69,.75]],L?4:9,null,.68)
   box(0,.28,.45,.78,.34,.087);box(0,.255,.506,.162,.16,.036,brass)
   arc(0,.68,.02,.27,.299,.052,walnut,L?4:10)
  })
  form('cuff20',({L,shell,box,cyl,arc})=>{
   shell([[0,.93,.92],[.13,1,1],[.197,.89,.92]],L?4:8,walnut)
   arc(0,.52,0,.36,.35,.135,null,L?6:14,0,t2);box(0,.79,.021,.31,.205,.292,brass)
  })
  form('boot20',({L,shell,box})=>{
   box(0,0,0,.97,.109,.92,walnut)
   shell([[.105,.98,1],[.25,.98,.96],[.42,.642,.91,-.141],[.57,.445,.78,-.251],[1,.48,.864,-.242]],L?4:8)
  })
  form('coat20',({L,shell,box})=>{
   shell([[0,.784,.98],[.56,.69,.8],[.84,.953,.973],[.94,.83,.71],[1,.36,.59]],L?4:7)
   box(0,.109,.42,.031,.745,.07,brass)
   for(const u of [-1,1])box(.352*u,.26,.019,.19,.601,.658,null,0,0,u*.084)
  })
  form('pleat20',({shell,box})=>{shell([[0,.92,.93],[.43,1,1],[1,.87,.87]],6);box(-.05,.705,.41,.39,.144,.154,cream)})
  form('pouch20',({shell,box})=>{shell([[0,.93,.74],[.3,1,.89],[.8,.95,.83],[1,.71,.66]],6);box(.24,.64,.359,.18,.21,.045,brass)})
  form('folio20',({box})=>{box(0,0,0,.92,.95,.94);box(-.402,.12,.456,.102,.618,.049,cream);box(0,.844,.46,.88,.077,.06,brass)})
  form('globe20',({L,shell,box})=>{box(0,0,0,.54,.108,.54,walnut);shell([[.106,.39,.39],[.35,.88,.88],[.62,1,1],[.895,.68,.68],[.998,.352,.352]],L?4:8)})
  form('lowpot20',({L,shell,box})=>{shell([[0,.54,.54],[.35,1,1],[.61,.8,.8],[.85,.52,.52],[.99,.73,.73]],L?5:8);box(0,.06,0,.5,.042,.5,brass)})
  form('stack20',({box})=>{box(-.032,0,.02,.907,.45,.83);box(.04,.45,-.02,.84,.52,.82,cream)})
  form('device20',({box})=>{box(0,.012,0,.96,.943,.934);box(0,.085,.46,.845,.793,.072,ink);box(.14,.733,.488,.393,.065,.047,silver)})

  // a24 시범(광수 블라인드 비교용): 브랜드 카드 상품 모델을 브랜드마다 따로 — 2층 CASTELVÉ·ISQUELLE 두 곳만.
  // 모든 모양은 바닥 가운데 기준, 1×1×1 칸 안, +Z = 손님 쪽. 색 없는 부품(null) = 상품 색.
  const gold24='#C9A45C',rose24='#C99A86',strap24='#3A2A20',canvas24='#E8DCC4'
  form('cv_trunk',({L,shell,box,arc})=>{ // 둥근 모서리 하드 트렁크 + 띠 2줄 + 성문 아치 잠금 + 모서리 황동
   shell([[0,.94,.92],[.04,1,1],[.96,1,1],[1,.94,.92]],L?6:12,null,.16)
   for(const s of [-.27,.27]){box(s,-.005,0,.07,1.01,1.012,strap24);if(!L)box(s,.5,.507,.09,.12,.012,gold24)}
   if(!L)for(const x of [-.47,.47])for(const y of [.03,.97])for(const z of [-.46,.46])box(x,y-.03,z,.07,.07,.07,gold24)
   box(0,.62,.505,.13,.1,.02,gold24);arc(0,.67,.515,.065,.07,.022,gold24,L?3:6)
   if(!L)for(const s of [-1,1])arc(s*.505,.55,0,.02,.06,.025,strap24,4,0,PI)
  })
  form('cv_satchel',({L,shell,box,arc})=>{ // 아치 지붕 하드 사첼
   box(0,0,0,1,.62,.5)
   shell([[.62,1,.5],[.75,.93,.48],[.86,.72,.44],[.93,.42,.38],[.96,.12,.3]],L?6:10,null,.9)
   box(0,.56,.255,.16,.14,.02,gold24);if(!L)arc(0,.64,.262,.06,.06,.018,gold24,5)
   arc(0,.95,0,.22,.2,.04,strap24,L?4:8)
  })
  form('cv_hatbox',({L,cyl,box})=>{ // 원통 모자 트렁크
   cyl(0,0,0,1,.82,1);cyl(0,.8,0,1.03,.2,1.03,strap24)
   box(0,.4,.5,.1,.3,.02,gold24);if(!L)box(0,.35,0,.06,.6,1.04,strap24)
  })
  form('cv_beauty',({L,shell,box,arc})=>{ // 사다리꼴 뷰티 케이스
   shell([[0,1,1],[.85,.82,.86],[1,.78,.82]],4,null,.12)
   arc(0,1,0,.25,.26,.05,strap24,L?4:8);box(0,.7,.43,.14,.12,.02,gold24)
   if(!L)for(const x of [-.45,.45])box(x,0,.45,.08,.06,.08,gold24)
  })
  form('cv_doc',({L,box})=>{ // 납작 서류 트렁크, 잠금 2개
   box(0,0,0,1,1,.95);box(0,.86,0,1.01,.03,.97,strap24)
   for(const x of [-.3,.3])box(x,.74,.48,.1,.1,.03,gold24)
   if(!L)for(const x of [-.47,.47])for(const y of [0,.94])box(x,y,.46,.06,.06,.06,gold24)
  })
  form('cv_carry',({L,box,cyl,rod,arc})=>{ // 하드 기내 캐리어 + 띠 + 손잡이 + 바퀴
   box(0,.06,0,1,.86,1);for(const y of [.3,.6])box(0,.06+y*.86,0,1.012,.04,1.012,strap24)
   rod(-.25,.92,-.35,-.25,1,-.35,.05,'#8D9096');rod(.25,.92,-.35,.25,1,-.35,.05,'#8D9096');rod(-.25,1,-.35,.25,1,-.35,.06,'#2B2B2B')
   for(const x of [-.4,.4])for(const z of [-.4,.4])cyl(x,0,z,.12,.07,.12,'#2B2B2B')
   if(!L)box(0,.55,.505,.12,.1,.02,gold24)
  })
  form('cv_jewel',({L,box,arc})=>{ // 작은 보석 트렁크(정육면체)
   box(0,0,0,1,1,1);box(0,.7,0,1.02,.06,1.02,strap24);box(0,.55,.51,.18,.16,.02,gold24)
   if(!L)arc(0,1,0,.2,.15,.06,strap24,5)
  })
  form('is_scarf_roll',({L,cyl,box})=>{ // 둘둘 만 스카프
   cyl(0,0,0,.8,1,.8);if(!L){cyl(0,.62,0,.82,.08,.82,canvas24);box(0,.9,.38,.12,.1,.06,rose24)} // 원통 꽂이에 세워 둘둘
  })
  form('is_scarf_fold',({L,box})=>{ // 접은 정사각 실크 + 반원 비늘 무늬 띠
   box(0,0,0,1,.7,1);box(0,.7,0,.96,.3,.96,canvas24);if(!L)for(let i=0;i<4;i++)box(-.36+i*.24,.72,.49,.16,.22,.02,null)
  })
  form('is_fan',({L,shell,box})=>{ // 펼친 부채꼴 지갑(아래 꼭짓점, 위 넓은 곡선)
   shell([[0,.12,.6],[.25,.5,.9],[.55,.88,1],[.82,1,.95],[.93,.86,.8],[1,.5,.5]],L?5:9,null,.5)
   box(0,.82,.45,.16,.12,.04,rose24);if(!L)box(.12,.84,.45,.14,.1,.04,rose24)
  })
  form('is_fancross',({L,shell,box,arc})=>{ // 부채꼴 미니 크로스 + 세로 주름 + 가는 줄
   shell([[0,.14,.6],[.22,.55,.9],[.5,.9,1],[.72,1,.95],[.8,.6,.6]],L?5:9,null,.5)
   if(!L)for(let i=-3;i<=3;i++)box(i*.11,.1+.05*abs(i),.47,.015,.6-.08*abs(i),.03,null)
   arc(0,.78,0,.45,.22,.02,rose24,L?4:10);box(0,.62,.48,.14,.1,.03,rose24)
  })
  form('is_glove',({L,box,rod})=>{ // 짧은 가죽 장갑(손바닥 + 손가락 4 + 엄지)
   box(0,0,0,.8,.48,.6);box(0,-.0,0,.86,.12,.62,rose24)
   for(let i=0;i<4;i++)rod(-.3+i*.2,.46,0,-.33+i*.22,.92-.08*abs(i-1.5),0,.16,null)
   rod(.4,.3,0,.6,.55,0,.17,null)
  })
  form('is_ring',({L,arc,box})=>{ // 반원 겹침 스카프 링
   box(0,0,0,.7,.1,.5,canvas24);arc(-.12,.1,0,.32,.44,.12,rose24,L?5:10,0,PI);arc(.12,.1,0,.32,.44,.12,rose24,L?5:10,0,PI)
  })

  // a24: 브랜드 카드(docs/dept/브랜드정체성) 색만 씀 — 공용 10색(palette20) 덮어쓰기 없앰.
  const cardPal24={"paleyne":["#B98A78","#EAD3CC","#F2EEEA","#C4566A"],"VALDREN":["#5B3F2A","#A88B5E","#E8DCC8","#2E211A"],"도롱 분식":["#B5654A","#F6E7D8","#F2B33D","#2F7D4F"],"NÉOLISSE":["#8E6671","#F4F0E8","#6F7D5A","#D9B6BE"],"SACQUELLE":["#3D3431","#C7AE8A","#7E1F2B","#F0E6D6"],"새곳간 그로서리":["#5E5953","#E8E2D6","#9C6B3F","#2F2B27"],"ORBYNEX":["#414854","#F4F0E8","#C9A86A","#8C9AA8"],"ISQUELLE":["#6B4F58","#E6D8CF","#C7907A","#3E5A6B"],"CASTELVÉ":["#4A3A2E","#C2A878","#8B5A3C","#1F3A33"],"들녘 쌈밥":["#6B7B4E","#F1ECDD","#9DB35C","#7A4E2D"],"참숯마루 한우":["#3A2E2A","#C9A46A","#9A3B2B","#E8DCC8"],"페이지뜰":["#4A4038","#EFE7D8","#7E2F2A","#B39B6C"],"BRYNKELD":["#684A35","#F4F0E8","#A0623A","#2F2520"],"HUMMIO":["#4A5560","#E3E7EA","#E8A87C","#9DB8A8"],"TAVIRUM":["#5A6558","#F4F0E8","#2B2B2B","#A68A5B"],"하늘결 냉면":["#3E5866","#EDF0F0","#9FB5BF","#C7A260"],"MAUVERIN":["#2E2A28","#A88B5E","#E3D6C2","#7B2E2A"],"보리꼬순":["#875349","#F4F0E8","#D9B97A","#5E6B45"],"사테라 쌀국수":["#4F6A4A","#EFE9DE","#A9C08C","#E9A23B"],"KELVARA":["#2A3138","#A7B3BC","#E9ECEE","#5B6670"],"숲창 카페":["#4F6A4A","#F2EFE6","#A3B18A","#2E3B2C"],"HALVIQUE":["#8E8A84","#C9CCCF","#D8D6D2","#1E1E1E"],"RIPPLO":["#2F4157","#D5DCE3","#8FB3D1","#F2EEE4"],"하루멘 라멘":["#33363B","#E07A3F","#F3C9A6","#1B1C1F"],"PLAINWAVE":["#7A7F6E","#ECEDE5","#D9A66B","#B9C3C9"],"말랑 플레이랩":["#7FB3A6","#F0C75E"],"HEDMERE":["#C46A3C","#8A8F7A"],"꼬리구름 펫라운지":["#8C7A66","#F2ECE2","#C9B8A3","#7A8C99"],"노을 마당":["#A0704E","#F1E6D6","#D98E5A","#5A3E2B"],"무쇠솥 곰탕":["#2B2D30","#E8DCC8","#B48A4A","#F5EFE2"],"CAVELIAN":["#4A2A30","#B8964E","#8E2F3A","#1C1416"],"뭉게토이":["#F2B5A0","#A8C69F"],"OAKSTEDT":["#6B5440","#E6DCCB","#D9CBB0","#3B3D3A"],"BRISTMORE":["#7A1F2B","#D9D4CC"],"운해루 딤섬":["#6E3A34","#E8D7B8","#C9A04A","#2B1D1A"],"AN'S CAFÉ":["#F4F0E8","#B89B6A","#2B2A28","#9BA88E"],"TREKKORN":["#E07B2E","#3A3A38"],"LETHOIR":["#795B44","#F4F0E8","#C49A5A","#2E2620"],"하늘 정원 테라스":["#5E6E58","#EFEBE0","#B9A57A","#3A4637"],"BUN & BRICK":["#5B3F2A","#E7C48A","#B5452D","#1E1E1E"],"DUNELLE":["#3F4A52","#D6D9DB","#1F2428","#A9B3B8"],"PIOLÉ":["#7B5E6A","#EADFE3","#C98E9B","#2E2A35"],"율솔마루":["#584335","#F4F0E8","#C7A16B","#9C3D2E"],"포실 디저트":["#B9968A","#F7F0EA","#E8B7A8","#7A5A50"],"SELVORN":["#354E69","#F4F0E8","#B5532F","#E2D7C1"],"하프라인 커피":["#C8B79A","#FFFFFF"],"밀결 베이커리":["#8B6B47","#F4ECDD","#C69C5F","#2E2A26"],"OHRIN":["#6E6A63","#E9E4DC","#2F2E2B","#B7AFA2"],"붉은등 반점":["#7A3B32","#EADCC6","#C8A050","#2A1E1A"],"오후뜰":["#6F5B45","#F2EADF","#C8784E","#8C9A6B"],"든든 직원식당":["#6A645C","#F2F1EE","#D9D4CC","#3E3A35"],"VOTRIXEN":["#855A43","#F4F0E8","#E9DCC3","#8FA38A"],"MOLLÉA":["#9C7B7F","#F1E6E6","#5A4A5E","#E9D8C4"],"OSTRÉVAL":["#5A2F2B","#D8C4A4","#1E1A19","#C98E7A"],"TALVÉO":["#3A4148","#C9CCCF","#1C1F22","#6E7F8D"],"NESTRIVA":["#336071","#F4F0E8","#C96F4A","#A9B7B0"],"ONYVÈRE":["#1F1F22","#B8964E","#2A2A2E","#7A1E2C"],"해돋이 마당":["#B08B4F","#F4EEDD","#F0C25E","#6B5537"],"LISSANDE":["#8A6B5C","#F0E4DA","#C9A894","#FFF8F1"],"VEXHOLM":["#22303A","#A88B5E","#D9DCDF","#0F1A22"],"HARTGROVE":["#6B4A2F","#E6DCC8"],"유즈나미 라멘":["#3B3A36","#D8B65A","#F1E6B8","#8C7A3B"],"몽글자두":["#E8B7C8","#5E6B3E"],"면가락 칼국수":["#8A6A48","#F2EADB","#D8C3A5","#4E3B2A"],"NUAGEL":["#8A8F9A","#F2F0EC","#D8DCE2","#C8B9A2"],"보드레 과자점":["#B98A78","#F6EEE8","#E7CFC4","#6E4E43"],"SOLEVANT":["#5B4636","#E3D3C0","#9A7350","#1E1A17"],"트라토리아 루첼로":["#6B3B2E","#EADFC8","#7C8B4E","#F2C14E"],"HERVINOX":["#40474E","#F4F0E8","#C9C3B6","#7E8B7A"],"BRENZAIRE":["#3B3B3D","#B9A27C","#F2EEE6","#55607A"],"VELRIQUE":["#654032","#F4F0E8","#A6705A","#3E4C59"],"스시 우미카제":["#2C3A45","#D8CBB0","#B5452D","#F4F0E8"],"포옹정원":["#53734F","#F4F0E8","#E3A63B","#6E6A63"],"Puffin & Pip":["#E06B3A","#2C3440"],"LIORAND":["#1F2A33","#D7C9A8","#E8EEF2","#24497A"],"CALIENNE":["#4A4440","#D9CBB8","#B9A27E","#F3EEE6"],"솜비숲":["#6E7F4E","#E3B04B"],"GREENHALO":["#F2F2EE","#C4E04E"],"AUVRENN":["#405460","#F4F0E8","#7A6A4F","#2C3339"],"CRÉMOLLE":["#6E5446","#EAD3CC","#C9B08A","#3E2E26"],"한상마루 푸드홀":["#3A3330","#C9A46A","#E9E1D3","#7B6A58"],"KILNMERE":["#5C6A72","#EEE8DE","#9AA7A4","#B5764A"],"도토리옷장":["#C9B27A","#7F8C6A"],"깡총발":["#9EB7C9","#F2D27A"],"SOMNÉREL":["#646687","#F4F0E8","#B9BCCF","#2E3048"],"물비늘 수산":["#2F4A5C","#D9E2E4","#9DB4BF","#F7F9F9"],"FERNOLÉ":["#4F6A4A","#F4F0E8","#B08B62","#8FA08A"],"WENFOLD":["#55715B","#F4F0E8","#C8A15A","#2E3B33"],"QUIVELLE":["#8C6F7A","#EDE3E6","#B9A5AC","#C9CCCF"],"ORLAVIN":["#2B2D30","#A88B5E","#EFE9DE","#6B1F2A"],"LUMITREN":["#526C7A","#F4F0E8","#D96A3B","#2A2F33"],"한소반 솥밥":["#5A4632","#EFE6D6","#8C6B4A","#D7C6A3"],"오늘찬 델리":["#6B7B5A","#F2EFE6","#C6CDB4","#A0522D"],"FAIRLOFT":["#8C2F2F","#B79E73"],"푸른장 신선마켓":["#4F6A4A","#EEF1E8","#C0392B","#E8B04A"],"다온뜰 패밀리 라운지":["#D9A066","#B8C4B0"]}
  const mixc24=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()
  function brandPal24(name,fallback){
   const c=cardPal24[name];if(!c)return fallback
   const out=c.slice();for(const x of c){out.push(mixc24(x,'#F4F0E8',.35));out.push(mixc24(x,'#1E1C1A',.3))}
   return out
  }
  // a24 L: 휑한 매장(목표표 덮음 25 % 미달 X·한계, /home/claude/ws/a24_G/목표표.txt) — 바닥 통로는 그대로 두고 선반·평대·행거 위 상품 수만 늘림(모양 고르기 fit24 그대로)
  const sparse24=new Set(['2F-02','2F-04','2F-07','2F-09','2F-31','2F-36','2F-39','3F-02','3F-04','3F-10','3F-19','3F-33','3F-35','3F-38','4F-02','4F-04','4F-07','4F-10','4F-19','4F-30','4F-33','4F-35','4F-38','4F-39','5F-02','5F-04','5F-07','5F-10','5F-19','5F-30','5F-33','5F-35','5F-38','5F-39','6F-01','6F-03','6F-03·안','6F-06','6F-09','6F-18','6F-18·안','6F-29','6F-32','8F-03','8F-06','8F-08','8F-15','8F-18','8F-25','8F-28','9F-02','9F-04','9F-06','9F-13','9F-16','9F-26','10F-02','10F-04','10F-11','10F-14','10F-21','10F-23'])
  const denseKind24=/^(벽선반|신발벽|신발평대|벽곤도라|양면곤도라|벽장\(유리\)|진열장\(유리\)|평대|이단평대|책장벽|낮은책장|책평대|벽타공판|인형벽)/
  function dense24(id,k,sku,n){
   if(!n||!sparse24.has(id))return n
   if(/좌석|마네킹|가전|TV|모형|유모차|소파|침구|악기|디저트|상자/.test(sku))return n
   if(k.includes('행거'))return Math.round(n*1.25)
   return denseKind24.test(k)?Math.round(n*1.4):n
  }
  // a24: 업종에 맞는 모양만(그릇 가게에 화장품 병·문구점에 가방 금지).
  function fit24(name,sku,dept,shopName){
   const t=dept+' '+shopName
   if(/^(mannequin|silhouette)/.test(name)||/마네킹|좌석/.test(sku))return null
   if(/그릇|부엌|주방|KILNMERE|TAVIRUM/.test(t))return ['lowpot20','stack20','globe20']
   if(/시계|주얼리|VEXHOLM|LIORAND/.test(t))return ['watch','cuff20','bust'] // a24 H: 시계·보석 가게에 지갑(파우치) 안 섞임
   if(/반려/.test(t))return ['sack','box','round']
   if(/악기/.test(t))return ['folio20','box']
   if(/키링|피규어/.test(t))return ['round','bear']
   if(/문구|책|서점/.test(t))return ['folio20','pleat20','box']
   if(/욕실|수납/.test(t))return ['box','folio20']
   if(/가구|침구|이불/.test(t))return ['cushion','pleat20','lowpot20']
   return null
  }
  // a24 가격표: 층·업종 급에 맞게(원). 명품 백만 원대, 문구 몇천 원대.
  function price24(seed){
   const R={2:[890,5900],3:[190,890],4:[29,159],5:[49,429],6:[19,129],7:[9,39],8:[15,390],9:[99,2990],10:[3,49]}[f]||[10,99]
   const v=R[0]+((seed*37)%97)/96*(R[1]-R[0]),k=v>=100?Math.round(v/10)*10:Math.round(v)
   return (k*1000).toLocaleString('en-US')
  }
  // 매장 id → 브랜드 모양 세트(시범 2곳). 다른 매장도 이 표에 id를 넣으면 같은 틀로 붙음.
  const shopForms24={
   '2F-31':{lists:{big:['cv_trunk','cv_carry','cv_hatbox'],mid:['cv_satchel','cv_beauty','cv_doc','cv_jewel']},palette:['#4A3A2E','#8B5A3C','#C2A878','#1F3A33','#5E3B2A','#A0714A']},
   '2F-09':{lists:{big:['is_fancross','is_scarf_fold'],mid:['is_scarf_roll','is_fan','is_scarf_fold','is_glove','is_ring','is_fancross']},palette:['#6B4F58','#E6D8CF','#C7907A','#3E5A6B','#9B6B78','#D9B8A8']}
  }
  const groups20={
   toycar:['toycar','bear','globe20'],
   shoe:['shoe','boot20','heel'],heel:['heel','shoe','boot20'],bag:['bag','satchel20','clutch','pouch20'],clutch:['clutch','satchel20','pouch20','bag'],
   shirt:['shirt','coat20','dress'],dress:['dress','shirt','coat20'],fold:['fold','pleat20','stack20'],
   bust:['bust','cuff20','watch'],watch:['watch','cuff20','bust'],cushion:['cushion','pleat20','stack20'],
   cream:['cream','lowpot20','globe20'],bear:['bear','toycar','globe20'],round:['round','lowpot20','globe20']
  }
  function merchandise(name,x,y,z,w,H,d,col,ry,far){
   const line=active.plan7
   if(!line)return [name,x,y,z,w,H,d,col,ry,far]
   const {sku,k,seed,rec,mode}=line,j=line.serial++,i=seed+j;y+=line.up||0
   let varieties=groups20[name]
   if(name==='box'){
    varieties=/책|서적/.test(sku+k)?['folio20','box','pleat20']:/TV|기기|가전/.test(sku+k)?['device20','box','folio20']:/부품|상자|펜대/.test(sku+k)?['box','folio20','pleat20']:['box','folio20','stack20']
   }
   if(line.olive&&/립|걸이|색조|소품|화장/.test(sku)){
    varieties=name==='lip'?['lip','tube19','toner']:['tube19','toner','parfum','dropper','lip','cream']
   }
   if(name==='shoe'||name==='heel')varieties=f===5||f===6?['shoe','boot20']:varieties
   if((f===4||f===5)&&name==='shirt')varieties=['coat20','shirt']
   if(f===2&&/VEXHOLM|LIORAND/.test(rec.name)&&['watch','bust','clutch'].includes(name))varieties=['watch','bust','cuff20']
   if(k==='쇼케이스'&&sku==='디저트')varieties=['cream','globe20','lowpot20']
   const B24=shopForms24[rec.id];let own24=false
   if(B24&&!/마네킹|좌석/.test(sku)&&!/^(mannequin|silhouette)/.test(name)&&!/^(cv_|is_)/.test(name)){
    varieties=(w>.45||H>.45)?B24.lists.big:B24.lists.mid;own24=true
   }else if(/^(cv_|is_)/.test(name))own24=true
   if(!own24){const fit=fit24(name,sku,line.dept||'',rec.name);if(fit){varieties=fit;own24=true}}
   if(varieties){
    let m=(i+mode)%varieties.length
    if(varieties[m]===line.prev)m=(m+1)%varieties.length
    name=varieties[m]
   }
   if(!own24&&line.prev===name)name=name==='toycar'?'bear':name==='cushion'?'pleat20':name==='silhouette199'?'mannequinL':name==='tube19'?'toner':name==='lip'?'pact':'pouch20'
   const modeCol=palette20[(i*7+mode)%palette20.length]
   if(own24&&B24&&!/마네킹|좌석/.test(sku))col=B24.palette[(i*5+j)%B24.palette.length]
   if(!/마네킹|좌석/.test(sku)){
    const P24=line.pal||palette20
    if(i%4===0||line.last===col)col=P24[(i*7+mode)%P24.length]
    if(col===line.last)col=P24[(i*3+4)%P24.length]===col?P24[(i*3+5)%P24.length]:P24[(i*3+4)%P24.length]
    const hanging=/행거/.test(k),stack=/접은옷|책|TV|좌석|가전|상자|기기/.test(sku)
    const scale=.79+.209*(.5+.5*cos(i*2.3))
    if(!stack){
     if(hanging)y+=H*(1-scale)
     H*=scale
    }
    w*=.91+.089*(.5+.5*sin(i*3.7))
    if(!stack&&!hanging&&d<.4)ry+=(i%3-1)*.052
   }
   line.run=line.prev===name?line.run+1:1;line.prev=name;line.last=col
   rec.run=max(rec.run,line.run);rec.forms[name]=(rec.forms[name]||0)+1;rec.count++
   return [name,x,y,z,w,H,d,col,ry,far]
  }

  const status=info.schedule20={shops:[],staff:0,chairs:0,closed:0,signs:0,wallSigns:0,campaigns:0,overlays:0,loads:[],failures:[],stock:0,fixtures:0}
  C.media20=[]
  const load20=new Map(),images=new Map(),maps=new Set(),faces=[],shapes=[],jobs=[]
  C.disposeRetail20=()=>{for(const m of maps)m.dispose();for(const m of faces)m.dispose();for(const g of shapes)g.dispose()}
  const getImg=path=>{
   if(!load20.has(path)){
    load20.set(path,(async()=>{
     const src='retail/'+path+'?a20e'
     const i=new Image();i.src=src
     try{await i.decode()}
     catch(e){
      // Chrome can reject decode() under pressure while a valid image is still loading.
      if(!i.complete)await new Promise(done=>{i.onload=i.onerror=done})
      i.onload=i.onerror=null
      if(!i.naturalWidth)throw e
     }
     status.loads.push(path);return i
    })())
   }
   return load20.get(path)
  }
  function canvas(w,d){const node=document.createElement('canvas');node.width=w;node.height=d;return node}
  function board(map,x,y,z,w,H,r,flat=false){
   let mat=images.get(map)
   if(!mat){
    const tex=new T.CanvasTexture(map);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;maps.add(tex)
    mat=new T.MeshBasicMaterial({map:tex,alphaTest:.31,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false})
    images.set(map,mat);faces.push(mat)
   }
   const ratio=map.width/map.height,width=min(w,H*ratio),ht=width/ratio
   const geo=new T.PlaneGeometry(width,ht);shapes.push(geo)
   const m=new T.Mesh(geo,mat);m.position.set(x,h+z,-y);m.rotation.order='YXZ';m.rotation.y=r
   if(flat)m.rotation.x=-Q
   m.name='R20 · '+(flat?'문턱':'표식')
   site.add(m);C.media20.push(m)
  }
  // Extrude the edges of an alpha silhouette once. A shop has no carrier panel.
  // Rasterising the cap independently keeps small typography crisp on phones.
  const rims20=[]
  function raised(img,x,y,z,w,H,r){
   const AR=img.width/img.height,W=min(w,H*AR),ht=W/AR,N=151,M=max(14,round(N/AR))
   const g=canvas(N,M).getContext('2d',{willReadFrequently:true})
   g.drawImage(img,0,0,N,M)
   const a=g.getImageData(0,0,N,M).data
   const occ=(i,j)=>i>=0&&i<N&&j>=0&&j<M&&a[(j*N+i)*4+3]>112
   function quad(i,j,p,q){
    for(const [U,V,D]of [[i,j,0],[p,q,0],[p,q,1],[i,j,0],[p,q,1],[i,j,1]]){
     const dx=(U/N-.5)*W,depth=.091+D*.020
     rims20.push(x+dx*cos(r)+depth*sin(r),h+z+(.5-V/M)*ht,-y-dx*sin(r)+depth*cos(r))
    }
   }
   for(let j=0;j<=M;j++){
    let run=-1
    for(let i=0;i<=N;i++){
     if(occ(i,j)!==occ(i,j-1)){if(run<0)run=i}
     else if(run>=0){quad(run,j,i,j);run=-1}
    }
   }
   for(let i=0;i<=N;i++){
    let run=-1
    for(let j=0;j<=M;j++){
     if(occ(i,j)!==occ(i-1,j)){if(run<0)run=j}
     else if(run>=0){quad(i,run,i,j);run=-1}
    }
   }
   board(img,x+.112*sin(r),y-.112*cos(r),z,W,ht,r)
  }
  function finishRims20(){
   if(!rims20.length)return
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(rims20,3));geo.computeVertexNormals()
   const metal=new T.MeshStandardMaterial({color:0x86562b,metalness:.41,roughness:.39,side:T.DoubleSide})
   const m=new T.Mesh(geo,metal);shapes.push(geo);faces.push(metal);m.name='AN’s · 금속 글자 옆면';site.add(m)
   status.letterEdges=rims20.length/18
  }
  // 6F-37은 도면 이름이 '서쪽 칸'(가족 휴게실의 서쪽 칸). 간판에는 손님이 아는 이름을 쓴다.
  const shown20=s=>s.id==='6F-37'?'가족 휴게실':s.name
  function nameplate(s){
   const c=canvas(896,136),g=c.getContext('2d',{willReadFrequently:true})
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=g.strokeStyle=s.bg
   const n=Array.from(s.name).reduce((i,c)=>i*17%977+c.charCodeAt(0),0)
   const families=['Georgia,serif','Arial,sans-serif','Verdana,sans-serif','monospace','Times New Roman,serif','Trebuchet MS,sans-serif','Palatino,serif']
   const style=(n%4===1?'italic ':'')+(n%3===0?'400 ':n%3===1?'650 ':'800 ')+(104+n%13)+'px '+families[n%7]
   g.font=style;g.letterSpacing=(2+n%10)+'px'
   const metal=g.createLinearGradient(0,12,0,123)
   metal.addColorStop(0,s.bg);metal.addColorStop(.48,n%2?'#846341':s.bg);metal.addColorStop(.56,s.bg);metal.addColorStop(1,n%3?'#291C16':'#565452')
   g.fillStyle=metal
   g.fillText(shown20(s),498,69,765);g.lineWidth=6;g.save();g.translate(59,68)
   if(s.mark.includes('마름모'))g.rotate(.785)
   if(s.mark.includes('점')){for(let i=-1;i<2;i++){g.beginPath();g.arc(i*30,0,9,0,t2);g.fill()}}
   else if(s.mark.includes('아치')){g.beginPath();g.arc(0,-3,34,PI,t2);g.lineTo(34,36);g.lineTo(-34,36);g.closePath();g.stroke()}
   else if(s.mark.includes('마름모'))g.strokeRect(-26,-26,52,52)
   else if(/파도|물결|언덕/.test(s.mark)){g.beginPath();g.moveTo(-46,3);g.bezierCurveTo(-16,-43,18,42,46,-4);g.stroke()}
   else {g.beginPath();g.ellipse(0,0,41,s.mark.includes('타원')?23:41,0,0,t2);g.stroke()
    if(s.mark.includes('바늘')){g.beginPath();g.moveTo(-24,-16);g.lineTo(0,0);g.lineTo(10,-32);g.stroke()}
    else if(s.mark.includes('이중')){g.beginPath();g.arc(0,0,29,0,t2);g.stroke()}
    else{g.font='bold 56px Georgia';g.fillText(shown20(s)[0],0,2,49)}}
   g.restore();return c
  }
  // 옆으로 튀어나온 간판 그림. 로고 문양과 이름 사이가 넓으면 두 줄로 나눠 이름을 크게 넣는다.
  const blades20=[],SPLIT20=/borikkosun|kkorigureum|pageteul|poongjeongwon|yulsolmaru|hummio|kelvara|lumitren|nestriva|orbynex|votrixen|lgbest|brynkeld|hervinox|oakstedt|somnerel|tavirum|harumen|hansoban|monggeuljadu|sombisup|hedmere|trekkorn|adidas|newbalance|uniqlo|musinsa/
  function crop20(c,x0=0,x1=c.width){
   const w=x1-x0,a=c.getContext('2d').getImageData(x0,0,w,c.height).data
   let l=w,t=c.height,r=-1,d=-1
   for(let j=0;j<c.height;j++)for(let i=0;i<w;i++)if(a[(j*w+i)*4+3]>60){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>d)d=j}
   return r<l?null:{c,x:x0+l,y:t,w:r-l+1,h:d-t+1}
  }
  function blade20(g,X,Y,W,D,s,img){
   // 바탕이 옅으면 흰 글자가 읽힐 만큼만 짙게
   const lum=v=>v.reduce((t,u,i)=>{u/=255;return t+[.2126,.7152,.0722][i]*(u<=.04045?u/12.92:((u+.055)/1.055)**2.4)},0)
   const deep=v=>{while(1.05/(lum(v)+.05)<4.8)v=v.map(u=>u*.96);return 'rgb('+v.map(round)+')'}
   let parts,bg=deep([1,3,5].map(i=>parseInt(s.bg.slice(i,i+2),16))),ink='#FFFFFF',keep=false
   if(img){
    const c=canvas(img.width,img.height),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0)
    const a=q.getImageData(0,0,c.width,c.height).data,sum=[0,0,0],sq=[0,0,0],empty=[];let n=0
    for(let i=0;i<c.width;i++){
     let hit=false
     for(let j=0;j<c.height;j++){const k=(j*c.width+i)*4;if(a[k+3]>112){hit=true;n++;for(let m=0;m<3;m++){sum[m]+=a[k+m];sq[m]+=a[k+m]**2}}}
     empty.push(!hit)
    }
    const mean=sum.map(v=>v/n),spread=max(...sq.map((v,i)=>sqrt(max(0,v/n-mean[i]**2))))
    keep=spread>34 // 여러 색 로고는 흰 바탕에 원래 색으로
    const box=crop20(c)
    if(keep)bg=box.w*box.h<n*1.03?'rgb('+[...a.slice((box.y+3)*c.width*4+(box.x+3)*4,(box.y+3)*c.width*4+(box.x+3)*4+3)]+')':'#FFFFFF'
    else{
     // 한 가지 색 로고는 그 색 바탕에 흰 글자.
     bg=deep(mean)
     q.globalCompositeOperation='source-in';q.fillStyle=ink;q.fillRect(0,0,c.width,c.height)
    }
    let gap=[0,0],from=-1
    if(SPLIT20.test(s.logo))for(let i=box.x;i<box.x+box.w*(/musinsa/.test(s.logo)?.75:.35);i++){if(empty[i]){if(from<0)from=i;if(i-from>gap[1]-gap[0])gap=[from,i]}else from=-1}
    parts=gap[1]>gap[0]?[crop20(c,0,gap[0]),crop20(c,gap[1])]:[box]
   }else{
    // 로고 그림이 없는 매장은 이름 전체. 띄어쓴 이름은 두 줄.
    const name=shown20(s),words=name.split(' '),half=Math.ceil(words.length/2),lines=words.length<2?words:/&/.test(name)?[words[0],words.slice(1).join(' ')]:[words.slice(0,half).join(' '),words.slice(half).join(' ')]
    parts=lines.map(t=>{
     const c=canvas(900,170),q=c.getContext('2d',{willReadFrequently:true})
     q.font='700 112px '+(/[가-힣]/.test(t)?'Pretendard,"Malgun Gothic",sans-serif':'Georgia,serif');q.textAlign='center';q.textBaseline='middle';q.fillStyle=ink;q.fillText(t,450,88,860)
     return crop20(c)
    })
   }
   g.fillStyle=bg;g.fillRect(X,Y,W,D);g.strokeStyle=keep?s.bg:'rgba(255,255,255,.55)';g.lineWidth=2.5;g.strokeRect(X+7,Y+7,W-14,D-14)
   const w=W*.86,d=D*.76
   if(parts.length===1){
    const p=parts[0],k=min(w/p.w,d/p.h);g.drawImage(p.c,p.x,p.y,p.w,p.h,X+(W-p.w*k)/2,Y+(D-p.h*k)/2,p.w*k,p.h*k)
   }else{
    const [p,q]=parts,same=!img||/musinsa/.test(s.logo),room=D*.07
    let kq=min(w/q.w,(d-room)*(same?.5:.56)/q.h),kp=same?min(w/p.w,kq):min(w/p.w,(d-room-q.h*kq)/p.h)
    if(same)kq=min(kq,kp),kp=kq
    let y=Y+(D-(p.h*kp+room+q.h*kq))/2
    for(const [e,k]of[[p,kp],[q,kq]]){g.drawImage(e.c,e.x,e.y,e.w,e.h,X+(W-e.w*k)/2,y,e.w*k,e.h*k);y+=e.h*k+room}
   }
  }
  async function finishBlades20(){
   if(!blades20.length)return
   const cols=5,cw=400,ch=282,rows=Math.ceil(blades20.length/cols),sheet=canvas(2048,rows>3?2048:1024),g=sheet.getContext('2d',{willReadFrequently:true})
   const pos=[],uv=[],idx=[]
   for(const [i,{s,x,y,z,r}]of blades20.entries()){
    const X=(i%cols)*(cw+8)+4,Y=floor(i/cols)*(ch+8)+4
    let img=null;if(s.logo)try{img=await getImg('logos20/'+s.logo)}catch{}
    blade20(g,X,Y,cw,ch,s,img)
    // 두 면 모두 앞에서 바로 읽힘. 오른쪽 방향 = 위쪽 × 면이 보는 쪽.
    for(const a of[-1,1]){
     const nx=a*cos(r),nz=-a*sin(r),rx=nz,rz=-nx,n=pos.length/3
     for(const [u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(x+.026*nx+u*.312*rx,h+z+v*.22,y+.026*nz+u*.312*rz)
      uv.push((X+(u+1)/2*cw)/sheet.width,1-(Y+(1-v)/2*ch)/sheet.height)
     }
     idx.push(n,n+1,n+2,n,n+2,n+3)
    }
   }
   const tex=new T.CanvasTexture(sheet);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;maps.add(tex)
   const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false});faces.push(mat)
   const geo=new T.BufferGeometry();shapes.push(geo)
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
   const m=new T.Mesh(geo,mat);m.name='AN’s · 옆 간판';site.add(m);status.blades=blades20.map(b=>shown20(b.s))
  }
  function signage(s){
   // 6·7층은 문 위 유도등(2.54 m)이 글자에 가리지 않게 다른 층과 같은 3.0 m에 단다.
   const [x,y,h0,W,r]=s.door,H=f===6||f===7?Math.max(3,h0):h0,v=sin(r),u=cos(r),size=f===2?.15:s.id==='4F-02'?.18:.30
   // The plan records the reveal, not the outer face of the shutter housing.
   // Bring lettering over the 175 mm lintel without changing the entry axis.
   const header=frame(x,y,r,W+.26,.14,s,'entry')
   b(0,.011,-.35,min(W,1.8),.009,.30,cream)
   b(0,.021,-.21,min(W,1.8),.004,.014,s.trim,1,'metal')
   if(f>=3){
    const side=W*.5+.04
    // 옆 간판: 첫 글자가 아니라 로고(없으면 매장 이름) 전체. 그림은 층마다 한 장에 모아 한 번에 그린다.
    b(side,2.71,.35,.035,.04,.80,s.trim,1,'metal')
    b(side,2.225,.41,.045,.45,.64,s.wall)
    blades20.push({s,x:x+side*cos(r)+.41*sin(r),y:-y-side*sin(r)+.41*cos(r),z:2.45,r})
   }
   field(x,y,3.1,2.2,r,.13)
   jobs.push((async()=>{
    const logo=s.logo?await getImg('logos20/'+s.logo):nameplate(s)
    const logoH=s.logo?min(.396,max(size,W*logo.height/logo.width)):f===2?.216:.28
    raised(logo,x,y,H,W,logoH,r);status.signs++
    board(logo,x-v*.35,y+u*.35,.027,min(1.34,W*.8),.215,r,true)
    if(!s.wallLoc)return
    const [X,Y,Z,A,B,R]=s.wallLoc
    board(logo,X+sin(R)*.011,Y-cos(R)*.011,s.logoZ||Z,A,B,R);status.wallSigns++
    if(s.back26)board(logo,X-sin(R)*(s.face+.021),Y+cos(R)*(s.face+.021),Z,A,B,R+PI) // 9층 삼성·LG: 벽 위로 올라온 간판 상자의 뒷면이 빈 판이라 뒤에도 로고
    for(let i=0;i<s.posters.length;i++){
     const [path,roi,lum]=s.posters[i],im=await getImg('posters20/'+path),img=canvas(im.width,im.height),ctx=img.getContext('2d',{willReadFrequently:true})
     ctx.drawImage(im,0,0)
     if(roi){
      const [l,t,w,d]=roi,fw=w*im.width,fh=d*im.height,scale=min(fw/logo.width,fh/logo.height)
      ctx.save();if(lum<.45&&!['4F-30','4F-35'].includes(s.id))ctx.filter='brightness(0) invert(1)'
      ctx.drawImage(logo,l*im.width+(fw-logo.width*scale)/2,t*im.height+(fh-logo.height*scale)/2,logo.width*scale,logo.height*scale)
      ctx.restore();status.overlays++
     }
     const U=(s.side|| (s.posters.length===1?(X>40?-1:1):i?-1:1))*(A*.5+(s.id==='4F-30'||s.posters.length===1?.32:.474))
     board(img,X+U*cos(R)+.019*sin(R),Y+U*sin(R)-.019*cos(R),Z-.016,s.id==='4F-30'||s.posters.length===1?.547:.762,s.id==='4F-30'||s.posters.length===1?.8:1.09,R);status.campaigns++
    }
   })().catch(e=>status.failures.push(s.id+' '+e.message)))
   if(s.wallLoc){
    const [X,Y,Z,A,B,R]=s.wallLoc
    frame(X,Y,R,A,.06,s,'brand')
<<<<<<< HEAD
    if(s.face>.19)b(0,Z-.66,-s.face/2-.012,A+1.85,1.32,s.face+.008,linen)
    if(s.id==='4F-35'&&!s.logoZ)b(0,Z-.68,-.191,3.21,1.36,.36,'#DFD4BB')
    b(0,(s.logoZ||Z)-B*.67,-.048,A+.1,B*1.34,.107,cream)
=======
    // 뒤판은 벽 속 가운데까지만: 벽 두께만큼 깊어서 8~10층 북쪽 매장 바깥벽에 옅은 네모 판이 비쳐 나왔음(12/25 눈검사 I2)
    if(s.face>.19){const t=s.back26?s.face+.008:.15;b(0,Z-.66,-t/2-.008,A+1.85,1.32,t,linen)}
    if(s.id==='4F-35')b(0,Z-.68,-.191,3.21,1.36,.36,'#DFD4BB')
    b(0,Z-B*.67,-.048,A+.1,B*1.34,.107,cream)
>>>>>>> 9d646e791569fcdad86b5dbfe084b4f4131dad55
    for(let i=0;i<s.posters.length;i++){
     const U=(s.side|| (s.posters.length===1?(X>40?-1:1):i?-1:1))*(A*.5+(s.id==='4F-30'||s.posters.length===1?.32:.474))
     const pw=s.id==='4F-30'||s.posters.length===1?.584:.811,ph=s.id==='4F-30'||s.posters.length===1?.882:1.166
     b(U,Z-.5*ph-.015,-.065,pw,ph,.118,s.trim,1,'metal')
     b(U,Z-.5*ph+.008,-.004,pw-.039,ph-.046,.038,cream)
    }
   }
  }
  for(const [index,row] of list.entries()){
   const [bg,accent,floorCol,wall,temp]=row.style
   const olive=row.id==='4F-02',basic=row.id==='4F-19',denim=row.id==='4F-30',casual=row.id==='4F-35'
   const design7=(index*7+f*5)%13
   const natural7=['#81523A','#735F52','#D4B889','#8F6243','#72726C','#8E7C71','#B5946D','#70412B','#4C5D57','#D4C6B1','#845D43','#946551','#594640'][design7]
   const mix7=(a,b,c)=>'#'+new T.Color(a).lerp(new T.Color(b),c).getHexString()
   const trim=denim||basic?bg:casual?'#A9A8A0':olive?'#C2C8C1':f===2?mix7(accent,natural7,.49):mix7(accent,natural7,.27)
   const linen20=olive||casual?'#FAF9F3':basic?'#CBCAC7':denim?'#B98556':mix7(design7%2?floorCol:wall,natural7,.31+design7%4*.127)
   const palette=f===6?['#C19060','#A2B9B7','#D86B50','#80ACD6','#E8C966','#8F9E6C','#C89188','#FFDAA5']:f===5?[bg,accent,...leisure]:f===7?[bg,'#A48760','#BCA578','#A45043','#58764C','#DEBD75']:f===8?[bg,'#E2CBB2','#8D9D9B','#D6B796','#704837','#525955','#7A5B43','#D2D2B9']:f===9?['#737C89','#DDDAD1','#1A2530','#5F6E76','#ABBAB7','#CBCBCB']:f===10?[bg,'#E2956A','#DA9FA3','#E1D7A0','#586097','#AEABA6','#AC5F48','#6C9971']:denim?['#2E414F','#2B3542','#849FB3','#314868','#AABECB','#667884','#435065']:basic?['#22252A','#616264','#BBBAB3','#2C374C','#F5F3EE','#BFB5A6']:casual?['#FBF6EE','#355471','#B34139','#6D7764','#E0B76B','#D5D1C6','#3C3941']:olive?['#F2D0CC','#FAF3D9','#779190','#F2FCF9','#D1C3A5','#CEA89C','#769552','#ECD3E9']:f===2?[bg,accent,...leather]:[bg,accent,...couture]
   {const p24=brandPal24(row.name,null);if(p24)palette.splice(0,palette.length,...p24)} // a24 브랜드 카드 색만
   const rec={id:row.id,name:row.name,items:{},fixtures:0,stock:0,byType:{},cashiers:0,self:0}
   status.shops.push(rec)
   const shop={...row,bid:index+1,brand:row.name,index,wallLoc:row.wall,wall,bg,trim,accent,stock:palette,record:{sets:[]}}
   if(row.wall){
    const [X,Y,Z,A,B,R]=row.wall
    // x,y are referenced to the counter survey. Each wall type has a different thickness.
    const offset=row.face?row.face:row.id==='4F-35'&&!row.logoZ?.335:row.id==='4F-30'||row.id==='4F-19'||olive?.067:.162
    shop.wallLoc=[X+offset*sin(R),Y-offset*cos(R),Z,A,B,R]
    rec.wallFace=shop.wallLoc
   }
   shop.design7=design7
   const audit={id:row.id,name:row.name,design:design7,forms:{},count:0,run:0,mannequins:0,layout:[],material:[bg,trim,linen20,wall]}
   audits.push(audit)
   if(!row.back20)signage(shop) // a24: 창고·뒷공간 묶음은 간판 없음
   for(const [i,fixture] of row.fixtures.entries()){
    const [id,k,x,y,r,w,d,H,sku,n0,dept,spec]=fixture,n=dense24(row.id,k,sku,n0),margin=row.joint?.[id]||0,W=w-2*margin,D=d-2*margin
    const g=frame(x,y,r,W,D,shop,k),seed=i*19+index*43+f*13
    if(row.arc24?.[id])g.bend24=row.arc24[id]
    const plan7=g.plan7={sku,seed,mode:design7,rec:audit,k,olive,serial:0,run:0,choose:merchandise,dept,pal:cardPal24[row.name]?palette:null}
    const shade=j=>palette[(seed+j)%palette.length]
    const shape21=row.shape21?.[id]??0,variant21=shape21%5
    const card24=k==='신발평대'&&cardPal24[row.name] // a24 L: 신발 평대 = 브랜드 카드 색·도형(흰 평대 반복 X)
    const leg7=row.shape21?.[id]==null?(seed+design7)%4:shape21%4
    const stone21=[linen20,natural7,mix7(accent,wall,.54),mix7(bg,wall,.21),mix7(wood21(),wall,.33)][variant21]
    function wood21(){return '#805541'}
    const case21=f===2&&(k==='진열장(유리)'||k==='시계진열장')
    const watch21=/주얼리/.test(dept),stand21=k==='전시대'
    const deck21=H-(variant21===4?.426:variant21===1?.362:.29)
    const dark21=mix7(bg,'#132926',.4)
    function body21(far){
     const v=stand21?H:deck21
     if(stand21||variant21===2||variant21===4){
      c(0,.012,0,W*.803,.072,D*.82,trim)
      c(0,.084,0,W*.637,v-.159,D*.66,variant21===4?dark21:stone21)
      c(0,v-.075,0,W,.075,D,stone21)
      if(!far)for(let j=0;j<12;j++)b(.32*W*cos(j*PI/6),.087,.333*D*sin(j*PI/6),.014,v-.17,.014,trim)
     }else if(variant21===1){
      b(0,.013,0,W*.873,.064,D*.78,trim)
      for(let s of [-1,1])b(s*W*.31,.076,0,W*.152,v-.125,D*.711,dark21)
      b(0,v-.093,0,W,.093,D,stone21)
     }else{
      b(0,.009,0,W*.852,.089,D*.77,trim)
      b(0,.098,0,W*(variant21===3?.975:.792),v-.162,D*.91,variant21===3?stone21:bg)
      b(0,v-.064,0,W,.064,D,trim)
     }
     if(stand21)return
     b(0,v-.012,0,W*.959,.021,D*.929,watch21?dark21:linen20)
     if(!far){
      b(0,H-.015,0,W,.015,D,'#BCE4ED',1,'glass')
      for(let s of [-1,1]){
       b(0,v,s*(D/2-.009),W,H-v-.015,.013,'#C8E9F4',1,'glass')
       b(s*(W/2-.009),v,0,.013,H-v-.015,D,'#C8E9F4',1,'glass')
       b(0,H-.025,s*(D/2-.013),W,.021,.022,trim)
       b(0,H-.031,s*(D/2-.024),W*.962,.008,.014,lamp,1,'light')
       for(let e of [-1,1])b(s*(W/2-.017),v,e*(D/2-.017),.017,H-v,.017,trim)
      }
     }else if(variant21===1||variant21===4){
      for(let s of [-1,1])b(s*W*.471,v,-D*.433,.024,H-v,.024,trim)
      b(0,H-.021,-D*.433,W,.022,.024,trim)
     }
    }
    audit.layout.push([k,x,y,r,w,d,leg7,n])
    const garment=j=>j%3?shade(j+design7):palette20[(j+seed)%10]
    const t=(j,count,span)=>span*((j+.5)/count-.5)
    const lamp=temp>4500?'#EDF9FF':temp>=3900?'#FFF6E8':'#FFEBBD'
    const shelf=(v,dep=D,depth=.035,z=0)=>{b(0,v-depth,z,W,depth,dep,linen20);b(0,v-.018,z+dep/2-.006,W,.012,.013,trim,1,'metal')}
    const base=(height=.11)=>{b(0,.006,0,W-.035,height-.01,D-.031,hex(trim,.77));shelf(height+.024)}
    const back=()=>{b(0,.014,-D/2+.023,W,H-.014,.044,wall);b(0,H-.098,-D/2-.001,W,.05,.009,trim,1,'metal')}
    const posts=(lo,hi,a=.021,v=0)=>{for(const dx of [-1,1])b(dx*(W/2-a*.5),lo,v,a,hi-lo,a,trim,1,'metal')}
    const tag=(v,x=0,delta=0)=>{b(x,v,D/2+.004,.116,.058,.005,milk,1);print(price24(seed),x,v+.007,D/2+.009,.11,.046,milk,ink,0,0,'price')}
    field(x,y,W+.78,D+.69,r,.31,true)
    field(x+.36*sin(r),y-.36*cos(r),W+.55,D+1.12,r,.11,false,temp>4500?'213,234,255':null)
    // Navigation obstacles use the same finished envelope as the display.
    ;(C.navBlocks??=[]).push({id:row.id+'-'+id,x,y,a:r,w:W,d:D,h:k.includes('받침')?1.86:H,role:'display',space:'plan',type:k})
    let cashier=false,farColor=shade(1),farTop=H
    // AN’S retail programme. The shelf envelope and merchandising totals stay separate.
    const oak='#AA7850',wood='#71503E',silver='#ADB4BC',black='#262B32',lime='#648759'
    function chair20(px,pz,backward,tint,track=true,Ht=.43,wi=.412){
     const dir=backward?-1:1
     for(const s of [-1,1])for(const t of [-1,1])b(px+wi*.379*s,0,pz+t*wi*.34,.033,Ht-.05,.034,wood,1)
     if(track)product('cushion',px,Ht-.064,pz,wi,.077,wi*.95,tint)
     else b(px,Ht-.062,pz,wi,.069,wi,tint)
     b(px,Ht-.013,pz-dir*wi*.437,wi,.366,.063,tint)
     b(px,Ht+.32,pz-dir*wi*.437,wi,.035,.069,oak,1)
    }
    function table20(width,depth,ht,tracked=false){
     for(const a of [-1,1])for(const q of [-1,1])b(a*(width*.43),.018,q*depth*.42,.053,ht-.044,.054,wood)
     if(tracked)product('box',0,ht-.058,0,width,.058,depth,oak)
     else b(0,ht-.058,0,width,.058,depth,index%3===2?'#B8936E':'#D9BB94')
     b(0,ht-.115,0,width*.92,.068,depth*.91,wood,1)
    }
    function plate20(x,z,y,j){
     c(x,y,z,.193,.013,.193,cream,1);c(x,y+.012,z,.153,.012,.153,j%2?'#D2A463':'#F6DBAD',1)
     c(x+.008,y+.022,z,.091,.018,.063,j%2?'#77915C':'#BF704F',1)
     b(x-.127,y+.002,z,.012,.011,.163,trim,1,'metal')
     c(x+.114,y,z-.08,.049,.087,.049,'#D6E0DF',0,'glass')
    }
    function screen20(px,yy,pz,sw,sh,tracked=true){
     if(tracked)product('box',px,yy,pz,sw,sh,.065,black)
     else b(px,yy,pz,sw,sh,.065,black)
     b(px,yy+.022,pz+.036,sw-.047,sh-.044,.009,index%2?'#244565':'#173B46',1,'light')
     for(let u=0;u<6;u++){
      const fh=(.21+.08*sin(seed+u)+.33*u/6)*sh
      b(px+t(u,6,sw*.83),yy+.104*sh,pz+.043,.117*sw,fh,.005,['#5AA995','#DF9E65','#83A8DA','#EBC484','#D17059','#DB827C'][u],1,'light')
     }
     b(px-.26*sw,yy+sh*.805,pz+.043,.31*sw,.043*sh,.008,'#F4F0D3',1,'light')
     b(px-.14*sw,yy+sh*.71,pz+.043,.55*sw,.018*sh,.007,'#D4F1EB',1,'light')
    }
    function appliance20(px,z,width,depth,ht,washer){
     product('box',px,.009,z,width,ht-.012,depth,washer?'#D1D3D4':seed%2?'#887E74':'#B6B4AB')
     const face=z+depth*.5-.011
     if(washer)for(let j=0;j<2;j++){
      const v=ht*j*.5
      b(px,v+.016,face,width-.026,ht*.5-.024,.042,'#E1E3E4')
      b(px,v+.413*ht,face+.034,width-.051,.063,.018,black)
      b(px+.1,v+.413*ht+.017,face+.044,.11,.029,.008,'#8BB9C3',1,'light')
      for(let k=0;k<3;k++)c(px,v+.221*ht,face+.014+k*.025,width*(.782-k*.083),.032,width*(.782-k*.083),[black,silver,'#314054'][k],2,k===1?'metal':'paint',0,Q)
     }else{
      for(const side of [-1,1])for(let j=0;j<2;j++){
       const yy=j?.403*ht:.025
       b(px+side*width*.247,yy,face,width*.482,(j?.581:.375)*ht,.04,[['#BDBFBE','#D7D6D0'],['#B5C3C0','#EEE7DC'],['#939795','#C2C5C2']][seed%3][j],2,'metal')
      }
      b(px,.395*ht,face+.018,width*.986,.024,.03,black)
      b(px,ht*.41,face+.017,.012,.56*ht,.017,black)
      b(px-.166,ht*.55,face+.027,.17,.247,.012,'#343F46',1)
     }
    }
    function seat20(){
     for(let a of [-1,1])for(let j of [-1,1])b(a*(W*.435),.01,j*D*.34,.064,.132,.055,wood)
     if(sku==='소파')product('box',0,.121,0,W,.236,D,bg)
     else b(0,.121,0,W,.236,D,bg)
     const count=sku==='좌석'?n:3
     for(let j=0;j<count;j++){
      const px=t(j,count,W-.214)
      if(sku==='좌석')product('cushion',px,.328,.083,(W-.23)/count,.137,D-.235,shade(j))
      else put('cushion',px,.328,.083,(W-.23)/count,.137,D-.235,shade(j))
      if(H>.5)b(px,.35,-D*.405,(W-.217)/count,.443,.176,bg)
     }
     if(H>.5)for(const a of [-1,1])b(a*(W*.5-.057),.244,0,.114,.38,D-.024,bg)
    }
    if(case21||stand21){
     body21(false)
     const rows=stand21?1:watch21?3:Math.ceil(n/7),columns=Math.ceil(n/rows)
     for(let j=0;j<n;j++){
      const row=floor(j/columns),col=j%columns,dx=W*.89/columns,dz=D*.866/rows
      const px=t(col,columns,dx*columns),pz=t(row,rows,rows*dz)
      const riser=stand21?.068*(j%2):(.017+.018*(rows-row-1)+.013*((j+variant21)%2))
      const z=stand21?H:deck21+.012
      if(riser)b(px,z,pz,dx*.917,riser,dz*.835,watch21?((row+variant21)%2?walnut:stone21):stone21)
      const kind=watch21?['watch','bust','cuff20'][(col+row+variant21)%3]:['clutch','bag','satchel20'][(j+variant21)%3]
      const sw=min(dx*.78,stand21?.315:watch21?.105:.217),sd=min(dz*.728,stand21?.16:.118)
      product(kind,px,z+riser,pz,sw,stand21?.256:watch21?min(.126,.071+dx*.47):.169,sd,watch21?['#C69350','#DBCAA5','#899C99','#BAA17B'][j%4]:shade(j),.084*sin(j+seed))
     }
    }else if(/^(2인탁자|4인탁자|벽쪽2인석|식탁세트|놀이탁자|러닝상담대|상담탁자)$/.test(k)){
     const kids=k==='놀이탁자',biz=k.includes('상담'),w0=W*(biz?.97:.76),d0=biz?D*.91:kids?.829:D*.476
     if(variant21===1&&!biz&&!kids&&k!=='식탁세트'){
      c(0,.014,0,w0*.6,.041,d0*.72,trim);c(0,.055,0,.1,H-.105,.1,wood);c(0,H-.05,0,w0,.05,d0,stone21)
     }else table20(w0,d0,H,k==='식탁세트')
     if(!biz&&!kids){
      const count=n===2?1:2
      for(let a of [-1,1])for(let j=0;j<count;j++){
       const xx=t(j,count,w0*.91)
       chair20(xx,a*(D/2-.209),a>0,variant21%2?bg:stone21,sku==='좌석',.437,.4)
       plate20(xx,a*d0*.247,H,seed+j+a)
      }
      c(0,H,0,.086,.146,.086,'#828C79',1);c(0,H+.136,0,.14,.089,.14,lime,1)
     }else if(kids)for(let j=0;j<10;j++)b(t(j%4,4,.72),H,t(floor(j/4),3,.62),.108,.063,.16,shade(j))
     else{b(-.153,H,0,.274,.028,.206,black);b(-.153,H+.021,-.098,.27,.192,.028,silver);b(.23,H+.006,0,.182,.011,.227,milk);print(shop.name,0,H-.148,d0*.5+.015,W*.57,.105,cream,bg)}
     farTop=H+.081;farColor=oak
    }else if(k==='소파세트'||k==='앉는자리'){seat20();farColor=bg}
    else if(k==='화면'||k==='TV벽'){
     b(0,0,-D*.4,W,H,D*.18,wall)
     if(k==='화면')screen20(0,.014,0,W*.985,H*.965,false)
     else for(let j=0;j<n;j++)screen20(0,.105+j*(H-.11)/n,0,W*.91,(H-.14)/n-.032)
     farColor=black
    }else if(k==='화분'){
     c(0,0,0,.414,.608,.414,linen20)
     for(let j=0;j<7;j++){const a=j*2.4;put('round',.142*sin(a),.59,.142*cos(a),.215,.79-.07*(j%3),.165,j%2?'#689452':'#456347',a,2,'paint',.29)}
     farColor=lime
    }else if(k==='발측정기'||k==='유니폼새김대'){
     b(0,0,0,W,.088,D,black)
     if(k==='발측정기'){b(0,.09,-.27,.259,.905,.174,silver);screen20(0,.88,-.199,.479,.315,false);for(const s of [-1,1])put('round',s*.119,.086,.055,.149,.028,.327,'#CBDEAD')}
     else{b(0,.08,0,W,H-.094,D,'#A89C92');b(0,H,0,.592,.073,.47,cream);b(0,H+.066,-.15,.061,.249,.101,black);b(0,H+.275,0,.535,.084,.447,black)}
    }else if(k==='가림벽'){b(0,0,0,W,H,D,linen20);for(let j=0;j<19;j++)b(t(j,19,W-.051),.01,D*.5,.028,H-.021,.016,oak,1)}
    else if(k.includes('수유칸')){
     back()
     for(const q of [-1,1])b(q*(W/2-.032),.021,0,.053,H-.03,D,wall)
     for(let j=0;j<14;j++)b(t(j,14,W-.079),.049,D*.443+.015*(j%2),(W-.065)/14,H-.063,.043,j%2?'#B2B8A6':'#CED3C3')
     chair20(-.14,-.201,false,'#B09A82',true,.462,.64)
     c(.39,.01,-.209,.342,.459,.342,linen20)
    }else if(k==='손씻는대·정수기'||k==='기저귀갈이대'){
     b(0,0,0,W-.023,H-.045,D-.015,'#B89571');shelf(H)
     if(k==='기저귀갈이대')put('cushion',0,H,0,W*.94,.086,D*.922,'#E9D9C9')
     else{c(-.238,H,0,.348,.073,.348,milk);c(-.238,H+.059,-.179,.028,.247,.027,steel,1,'metal');b(.37,H,0,.292,.493,.31,milk);b(.37,H+.08,.163,.175,.22,.015,'#669AA4')}
    }else if(k==='유모차자리'){
     product('cushion',0,.365,0,.49,.258,.69,shade(2))
     b(0,.473,-.26,.511,.285,.153,shade(2))
     put('round',0,.601,-.223,.556,.227,.493,bg)
     for(const s of [-1,1]){
      for(const j of [-1,1])c(.269*s,.119,j*.333,.213,.058,.213,black,1,'paint',0,0,Q)
      b(s*.207,.13,0,.052,.345,.049,silver);b(s*.21,.41,-.445,.023,.55,.026,coal)
     }
     b(0,.944,-.445,.457,.033,.034,coal)
    }else if(k==='놀이매트'){
     for(let i=0;i<16;i++)b(t(i%4,4,W),0,t(floor(i/4),4,D),W/4-.007,.051,D/4-.007,shade(i*7))
     for(let j=0;j<4;j++)put('round',t(j,4,W*.67),.051,.27*sin(j*2),.37,.37,.37,shade(j+4))
    }else if(k==='부엌장면'){
     b(0,0,-D/2+.026,W,H,.053,linen20)
     appliance20(-1.282,-.781,.947,.734,1.863,false);appliance20(-.411,-.781,.711,.745,1.872,true)
     b(.864,.024,-.831,1.651,.817,.608,oak);b(.864,.842,-.83,1.713,.064,.683,'#EFEBD9')
     for(let j=0;j<4;j++)b(.867+t(j,4,1.629),1.389,-.93,.397,.739,.43,wall)
     product('box',.426,.908,-.842,.481,.315,.429,black);b(.426,.961,-.623,.338,.2,.012,silver)
     product('box',1.224,.907,-.854,.635,.043,.452,black)
     for(const q of [-1,1])c(1.224+.136*q,.951,-.88,.194,.009,.194,silver)
     b(0,.055,.793,2.122,.816,.57,wood);b(0,.871,.793,2.23,.053,.628,cream)
    }else if(k==='거실장면'){
     b(0,.012,0,W,.027,D,'#BDB3A4');b(0,.039,-1.155,2.411,.353,.505,oak)
     screen20(0,.394,-1.274,1.831,1.003)
     b(0,.142,.912,2.27,.293,.88,'#8C9498');b(0,.331,1.298,2.27,.449,.159,'#758084')
     for(let j=0;j<3;j++)product('cushion',t(j,3,2.21),.402,1.011,.711,.14,.661,shade(j))
     c(0,.042,-.12,.831,.374,.831,wood)
     for(let j=0;j<3;j++)product('toner',t(j,3,.443),.421,-.12,.09,.193,.095,shade(j+3))
    }else if(k==='냉장고줄'||k==='세탁건조탑'){
     appliance20(0,-.018,W,D-.036,H,k==='세탁건조탑');farColor=silver
    }else if(k==='청소기시험바닥'){
     b(0,0,0,W,.023,D,oak);b(.24,.024,0,W*.322,.01,D*.84,'#A99D83')
     for(let j=0;j<n;j++){
      const px=t(j,n,W*.96);product('box',px,.035,-.468,.336,.114,.257,shade(j))
      c(px,.128,-.466,.038,.864,.038,silver,1,'metal');b(px,.814,-.429,.112,.271,.184,black)
      b(px,.934,-.548,.09,.092,.232,trim)
     }
     farTop=.225
    }else if(k==='체험대'){
     table20(W,D,H)
     for(let j=0;j<n;j++){
      const X=t(j%5,5,W*.959),Z=t(floor(j/5),2,D*.842),scale=j%3?.133:.212
      product('box',X,H+.014,Z,scale,.018,scale*1.545,silver)
      b(X,H+.032,Z,scale-.013,.009,scale*1.54-.013,['#193E58','#684D73','#317979'][j%3],1,'light')
      c(X,H,Z,.081,.024,.081,black)
      b(X+.125,H,Z+.042,.081,.003,.113,cream,1)
     }
    }else if(k==='침대전시'){
     b(0,.044,0,W,.214,D,oak);b(0,.251,0,W-.024,.239,D-.024,cream);b(-W/2+.068,.252,0,.126,.519,D,wood)
     product('cushion',.328,.477,0,W*.676,.128,D,shade(1))
     for(const q of [-1,1])product('cushion',-.706,.497,q*.406,.532,.164,.748,q>0?cream:shade(3))
     product('box',.649,.603,0,.382,.028,D,shade(0))
     for(let j=0;j<2;j++)product('cushion',-.418,.524,t(j,2,1.115),.316,.192,.439,shade(3+j))
    }else if(k==='악기벽'){
     back();shelf(H)
     for(let j=0;j<n;j++){
      const xx=t(j%4,4,W*.933),yy=.064+floor(j/4)*1.08
      product('round',xx,yy,0,W*.204,.364,.113,shade(j))
      put('round',xx,yy+.24,0,W*.183,.282,.102,shade(j))
      b(xx,yy+.432,0,.058,.512,.061,wood);b(xx,yy+.921,0,.095,.15,.072,oak)
      c(xx,yy+.239,.066,.091,.013,.091,black,1,'paint',0,Q)
      for(let t0 of [-1,1])b(xx+t0*.012,yy+.131,.078,.007,.827,.008,cream,0)
     }
    }else if(k==='책장벽'||k==='책평대'||k==='낮은책장'){
     const full=k==='책장벽',lo=k==='낮은책장',N=full?6:lo?2:1
     if(full||lo){back();shelf(H)}
     else table20(W,D,H)
     const count=full||lo?Math.ceil(n/N):Math.ceil(n/6)
     for(let j=0;j<N;j++){
      const h0=.072+j*(H-.075)/N
      if(full||lo)shelf(h0)
      for(let q0=0;q0<count&&q0+j*count<n;q0++){
       const width=(W-.063)/count,tall=(.76+sin(seed+q0)*.064)*(H-.083)/N
       if(full||lo)product('box',t(q0,count,W-.063),h0,.024,width*.926,tall,D*.724,shade((q0+2)*3+j))
      }
     }
     if(!lo&&!full)for(let q0=0;q0<n;q0++){
      const pos=floor(q0/6),lanes=Math.ceil(count/2)
      product('box',t(pos%lanes,lanes,W*.957),H+.034*(q0%6),t(floor(pos/lanes),2,D*.834),W*.873/lanes,.033,D*.367,shade(pos))
     }
    }else if(k==='펜대'){
     base();back()
     for(let j=0;j<5;j++){
      const level0=.073+.209*j;shelf(level0)
      for(let q0=0;q0<n/5;q0++)product('box',t(q0%24,24,W*.92),level0,t(floor(q0/24),4,D*.77),.017,.162,.017,shade(floor(q0/3)))
     }
    }else if(k==='사람조립대'||k==='벌크브릭벽'||k==='쇼케이스'||k==='인형벽'){
     const build=k==='사람조립대',brick=k==='벌크브릭벽',toy=k==='인형벽',cake=k==='쇼케이스'
     base(cake?.208:build?H-.043:.102)
     if(brick||toy)back()
     const num=build?1:cake?2:5,level0=build?H:cake?.291:.132
     posts(.032,H,.026,-D*.435);posts(.032,H,.026,D*.435)
     for(let l=0;l<num;l++){
      const z0=level0+(H-level0)*l/num;shelf(z0)
      const cols=brick?8:toy?6:cake?10:8
      for(let j=0;j<n/num;j++){
       const xx=t(j%cols,cols,W*.932),zz=t(floor(j/cols),n/num/cols,D*.806)
       if(toy)product('bear',xx,z0,zz,.167,.243,.168,shade(j+l))
       if(cake){product('cream',xx,z0,zz,.143,.113,.145,j%2?'#E5BBA5':'#6A4230');c(xx,z0+.109,zz,.051,.043,.051,'#AF4241',1)}
       if(brick||build){
        product('box',xx,z0,zz,W*.81/cols,brick?.259:.081,brick?.28:.138,shade(j+l))
        for(let s of [-1,1])c(xx+s*.028,z0+(brick?.259:.081),zz,.037,.022,.037,shade(j+l),1)
        if(brick)b(xx,z0+.002,D*.405,W*.867/cols,.295,.014,'#DCFEFF',1,'glass')
       }
      }
     }
     if(!build)shelf(H)
     if(cake){b(0,.33,D*.48,W,.838,.012,'#CEEAEE',1,'glass');b(0,H-.061,0,W,.027,D,cream,1,'light')}
    }else if(k==='모형받침'){
     base(H-.023);farTop=H+.91
     if(f===9)screen20(0,H,0,W*.793,.835)
     else if(f===7){c(0,H,0,.801,.372,.801,oak);product('cream',0,H+.368,0,.572,.276,.572,cream);for(let q0=0;q0<7;q0++)put('round',.133*cos(q0),H+.602,.147*sin(q0),.147,.095,.151,shade(q0))}
     else if(f===6||f===10)product('bear',0,H,0,.817,1.197,.739,bg)
     else{product('toner',0,H,0,.541,.841,.561,bg);c(0,H+.841,0,.421,.066,.421,trim,1,'metal')}
    }else if(k.includes('계산대')||k==='주문대'||k==='포스대'||k==='수선대'||k==='꾸미기대'){
     const self=k==='셀프계산대',small=W<1.4
     cashier=!self&&(k==='계산대'||k==='포스대'||k==='주문대')
     const L=cashier&&!small&&row.hatch20?.includes(id)?.64:0,off=-L*.5,z0=W-L
     b(off,.006,0,z0-.065,.096,D-.082,trim)
     if(leg7===0){
      // The rounded cheeks flank a continuous, full-height modesty panel.
      // Keep the operator's side and any adjacent hinged leaf independent.
      for(const s of [-1,1])c(off+s*z0*.294,.089,0,z0*.36,H-.15,D-.06,linen20)
      b(off,.092,D*.5-.014,z0-.05,H-.156,.024,linen20)
      b(off,.117,D*.5-.002,z0-.09,.023,.004,trim,1,'metal')
     }else{
      b(off,.09,0,z0-.043,H-.152,D-.052,leg7===3?bg:linen20)
      if(leg7===1)for(let m=0;m<12;m++)b(off+t(m,12,z0-.078),.104,D*.5-.021,.019,H-.195,.028,trim,1,'metal')
      if(leg7===2)b(off+(z0-.16)*.35,.09,D*.5-.011,z0*.22,H-.167,.019,natural7)
     }
     b(off,H-.064,0,z0,.064,D,wall);b(off,H-.079,D*.48,z0,.023,.021,trim,1,'metal')
     if(L){
      b(z0/2, H-.064,0,L-.008,.064,D,wall)
      for(let j of [-1,1])b((W*.5-L),H-.028,D*.34*j,.043,.031,.073,trim,1,'metal')
      status.closed++
     }
     if(self||cashier){
      const dx=off+(small?0:-.245)
      b(dx,H,0,.075,.242,.07,coal);b(dx,H+.19,.001,.368,.264,.047,coal)
      for(let sign of [-1,1])b(dx,H+.207,.026*sign,.331,.226,.012,'#354D59',1,'light')
      for(let j=0;j<3;j++)b(dx-.051,H+.239+j*.035,.035,.19-j*.03,.009,.009,'#B9DEC9',0,'light')
      b(dx+.23,H+.006,.204,.125,.064,.166,coal,1);b(dx+.23,H+.071,.204,.111,.005,.115,'#9BB2B1',1)
      b(off+.15,H+.001,-.12,small?.32:.44,.011,.251,'#B1A587')
      if(self){rec.self++;print('SELF',0,H*.52,D/2+.005,.50,.107,cream,bg)}
      else{rec.cashiers++;status.staff++;status.chairs++}
     }else{
      b(0,H,0,.38,.22,.16,cream);c(.27,H,.08,.14,.12,.14,trim);b(-.42,H,.02,.32,.092,.232,shade(4))
     }
     farColor=wall
    }else if(k==='도난방지기둥'){
     b(0,0,0,W,.104,D,coal);posts(.08,H,.038)
     b(0,H-.04,0,W,.04,D*.68,trim,1,'metal');b(0,.12,0,W-.052,H-.19,.019,'#C5DAE1',1,'glass')
     b(0,H-.028,D*.31,W*.58,.022,.013,'#8FDAC6',1,'light');farColor=trim
    }else if(k.includes('탈의실')){
     back()
     for(const j of [-1,1])b(j*(W*.5-.023),.005,0,.046,H,D,linen20)
     b(0,H-.136,D/2-.034,W,.122,.068,trim)
     for(let q=0;q<14;q++)b(t(q,14,W-.096),.077,D/2-.062+(q%2)*.019,(W-.096)/14,H-.245,.052,q%2?bg:hex(bg,1.2))
     b(0,.142,-D/2+.044,W*.71+.057,1.819,.026,'#544E43',2,'metal')
     b(0,.163,-D/2+.061,W*.71,1.77,.022,'#B8C6C8',2,'metal')
     for(const j of [-1,1])b(j*W*.332,.174,-D/2+.074,.024,1.747,.005,'#F8F2ED',2,'glass')
     print(k.includes('휠체어')?'♿  FITTING':'FITTING',0,H-.128,D/2+.01,.64,.098,trim,cream)
     farColor=bg
    }else if(k==='상담석'||k==='신는의자'){
     if(k==='상담석'){
      c(0,0,0,.49,.05,.49,trim);c(0,.023,0,.103,H-.073,.103,trim,1,'metal')
      c(0,H-.05,0,.78,.05,.78,linen20);b(.095,H,0,.25,.017,.21,bg)
      for(let q of [-1,1]){c(q*.56,0,0,.291,.42,.291,trim);put('cushion',q*.56,.394,0,.434,.099,.43,bg);b(q*.747,.413,0,.068,.404,.38,bg)}
     }else{
      b(0,.008,0,W*.91,H-.127,D*.91,trim);put('cushion',0,H-.138,0,W,.138,D,bg)
     }
     farColor=bg
    }else if(k.includes('받침')){
     base(H-.023);farTop=H+1.51
     if(sku==='마네킹'){
      const models=max(1,n-(design7+i)%min(n,3));audit.mannequins+=models
      for(let j=0;j<n;j++){
       const dx=t(j,n,W*.951),A=(j+design7)%3,ht=.884+.055*A
       if(j<models)product((j+index)%2?'mannequinL':'mannequin',dx,H,0,.886,ht,.877,garment(j*7),0) // a24: 한 무리는 같은 쪽(받침 정면)
       else{
        const ht=.43+.13*(j%2)
        c(dx,H,0,.377,ht,.363,natural7);c(dx,H+ht,0,.422,.028,.406,trim)
        product(f===2&&index===0?'heel':j%2?'satchel20':'bag',dx,H+ht+.028,0,.287,.255,.155,shade(j),-.25)
       }
      }
     }else if(sku==='트렁크'){ // a24 CASTELVÉ 트렁크 단: 낮은 단 위 트렁크 2~3개 쌓음(아래 큰 것)
      let y0=H
      for(let j=0;j<max(2,n);j++){const sc=1-.16*j,tw=min(.8,W*.5)*sc,th=.42*sc,td=min(.5,D*.6)*sc
       product(j===2?'cv_jewel':'cv_trunk',(j%2?.05:-.03)*W,y0,.02*j,tw,th,td,shade(j),j?.08*(j%2?1:-1):0);y0+=th+.004}
     }else product(olive?'parfum':'bag',0,H,0,.95,.922,.524,shade(3),.16)
    }else if(k.includes('행거')){
     const tall=k.startsWith('벽행거'),four=k==='사방행거',L=tall?2:1
     if(tall){back();base();shelf(H)}else{
      for(const j of [-1,1])b(j*(W*.5-.048),.007,0,.075,.064,D*.93,trim,1,'metal')
      b(0,.037,0,W,.029,.065,trim)
     }
     if(!four&&variant21===1){shelf(.122);b(0,.01,0,W*.84,.084,D*.82,natural7)}
     if(!four&&variant21===2)b(0,H-.047,0,W,.045,D*.89,stone21)
     if(!four&&variant21===3)b(0,.114,-D*.46,W*.988,H-.139,.033,stone21)
     if(!four&&variant21===4){b(.31*W,.018,0,.031,H-.056,.041,trim);b(0,.017,0,W,.063,D*.9,stone21)}
     posts(.052,H-.044,.034)
     const levels=four?4:L
     let pos=0
     for(let l=0;l<levels;l++){
      const count=floor((n+l)/levels),bar=tall?1.21+l*1.057:H-.044
      const m=active.m
      if(four)active.m=m.clone().multiply(transform(0,0,0,1,1,1,l*Q))
      const width=four?.308:W-.089,Z=four?.276:tall?.025:0
      b(0,bar,Z,four?.36:W,.032,.031,trim,1,'metal')
      if(four){b(0,bar-.005,.143,.023,.024,.295,trim);b(0,.014,0,.03,bar,.03,trim)}
      for(let j=0;j<count;j++,pos++){
       const dx=t(j,count,width),H0=(tall?.81:four?.75:.929)+sin(pos*7+seed)*.027
       const dy=bar-.050-H0,angle=Q+.019*sin(pos*11)
       product(f===3&&pos%4===1?'dress':'shirt',dx,dy,Z,min(four?.27:.454,D*.84),H0,min(.048,width/count*.903),garment(pos),angle)
       if(j%2===0)b(dx,bar-.072,Z,.009,.082,.009,trim,0,'metal')
      }
      active.m=m
     }
     farColor=garment(2)
    }else if(k.endsWith('창고칸')){
     back();posts(0,H,.05,D/2-.05)
     for(let l=0;l<5;l++){
      const v=.12+l*.446;shelf(v);for(let j=0;j<n/5;j++){
       product('box',t(j%4,4,W*.91),v,t(floor(j/4),n/20,D*.88),W*.203,.344,D*(n===20?.73:.384),j%3?'#C19766':'#D4B17C')
      }
     }
     farColor='#B18E6C'
    }else{
     const shelfWall=k.startsWith('벽')||k==='신발벽',dual=k==='양면곤도라',tray=k==='진열장(유리)'||k==='시계진열장'
     const clear=k.includes('유리')||k==='시계진열장',counter=k==='시연대',low=!shelfWall&&!dual&&!k.startsWith('끝')&&!tray
     const garmentWall=sku==='접은옷',shoe=sku==='신발한짝',bag=sku==='가방',watch=sku==='시계',peg=sku==='걸이소품'
     const rows=tray?1:shelfWall?(bag?3+leg7%2:shoe?5+leg7%2:peg?8:4+leg7%3):dual?4:k.startsWith('끝')?4:k.startsWith('이단')?2:1
     const tiers=garmentWall?(shelfWall?6:rows===2?6:8):1
     const faces=dual?2:1,L=rows*faces
     if(shelfWall){
      b(0,.012,-D/2+.023,W,H-.012,.043,mix7(wall,design7%2?bg:natural7,leg7===1?.55:.29))
      if(leg7!==2)posts(.064,H,.024,D/2-.014)
      if(leg7===1||leg7===3)for(let v=0;v<(leg7===1?1:2);v++)b((v===0?-.243:.28)*W,.12,-D*.299,.032,H-.174,D*.307,trim,1,'metal')
      shelf(H);b(0,H-.089,0,W*.956,.017,D*.87,lamp,1,'light')}
     if(dual){b(0,.014,0,W,H-.014,.039,wall);posts(0,H-.012)}
     if(tray){b(0,.008,0,W-.044,.655,D-.037,walnut);b(0,.077,0,W-.035,.516,D-.021,linen20);b(0,.594,0,W-.015,.041,D-.011,trim,2,'metal');posts(.637,H,.018,D*.48);posts(.637,H,.018,-D*.48)}
     else if(low&&card24){const [c0,c1,c2,c3]=card24 // 진한 받침 + 브랜드 색 몸통 + 밝은 가죽색 윗판 + 양 끝 사선(하이힐 굽) 다리 + 금색 선
      b(0,0,0,W*.8,.07,D*.74,c3)
      b(0,.07,0,W*.72,H-.125,D*.8,c0)
      for(const s of [-1,1])b(s*W*.43,.012,0,.075,H-.07,D*.7,c3,2,'paint',0,0,-s*.32)
      b(0,H-.055,0,W,.055,D,mix7(c2,c1,.3));b(0,H-.003,0,W*.94,.004,D*.88,mix7(c2,c3,.18))
      b(0,H-.07,D*.4,W*.8,.012,.012,'#B89B6A',1,'metal');b(0,H-.07,-D*.4,W*.8,.012,.012,'#B89B6A',1,'metal')
     }
     else if(low){const v=rows===2?.304:H-.043
      if(leg7===0){for(const dir of [-1,1])c(dir*W*.264,.009,0,.304*W,v,D*.766,natural7)}
      else if(leg7===1){b(0,.009,0,W*.635,v,D*.826,bg);b(0,.06,0,W*.96,.032,D*.94,trim,1,'metal')}
      else if(leg7===2){for(let j of [-1,1])b(j*W*.362,.009,0,.147*W,v,D*.92,trim);b(0,.012,0,W*.829,.076,D*.758,linen20)}
      else {b(0,.009,0,W-.081,v,D-.083,linen20);b(0,.109,D/2-.039,W-.081,.028,.022,trim,1,'metal')}
     }
     else base()
     if(clear){
      b(0,H-.024,0,W,.024,D,'#D3EBF0',1,'glass')
      b(0,tray?.683:.117,D/2-.013,W,H-(tray?.704:.144),.014,'#D9EDF6',1,'glass')
      for(let q of [-1,1])b(q*(W/2-.007),tray?.684:.13,0,.013,H-(tray?.69:.14),D,'#DAE5EA',1,'glass')
     }
     if((olive||f>=5&&sku==='소품')&&(shelfWall||dual))for(let side=0;side<faces;side++){
      const s=side?-1:1
      b(0,H-.133,s*(D*.5-.013),W-.006,.133,.021,accent)
      print(dept,0,H-.12,s*(D*.5+.004),W*.89,.102,milk,bg,side?PI:0,1,'sign')
     }
     let serial=0
     for(let q=0;q<L;q++){
      const l=q%rows,S=q>=rows?-1:1
      const v=tray?.704:shelfWall||dual||!low?.168+l*(H-.204)/rows:rows===2?.34+l*(H-.34):H
      if(S>0){if(!card24)shelf(v);if(!tray&&(l%2===0||shelfWall))tag(v-.031,W*.21)}
      const weights=Array.from({length:L},(_,i)=>L<3?1:[1.05,.78,1.17,1][(i+seed)%4])
      const fillAt=j=>round(n*weights.slice(0,j).reduce((a,v)=>a+v,0)/weights.reduce((a,v)=>a+v,0))
      const qty=fillAt(q+1)-fillAt(q),depth=dual?D*.5-.03:D-(shelfWall?.053:.018)
      const cols=f>=5&&sku==='소품'?(dual||shelfWall?9:10):bag?3:shoe?(shelfWall?5:6):watch?10:garmentWall?(shelfWall?4:rows===2?3:5):peg?10:olive?(dual||shelfWall?9:10):tray?8:shelfWall?6:10
      const stacks=garmentWall?tiers:1,lanes=Math.ceil(qty/(cols*stacks)),dx=(W-.04)*.95/cols,dz=.906*depth/lanes
      const rowHeight=shelfWall||dual||!low&&!tray?(H-.204)/rows-.052:tray?.23:rows===2?.397:.48
      for(let i=0;i<qty;i++,serial++){
       const j=floor(i/stacks),col=j%cols,line=floor(j/cols)
       const px=t(col,cols,dx*cols),pz=(dual?S*D*.25:shelfWall?.022:0)+t(line,lanes,dz*lanes)
       const angle=S<0?PI:0,wig=.023*sin(seed+serial*9.1)
       const riser7=shoe?(.008+.032*((col+leg7)%3)):(bag||watch||f===2&&sku==='소품')?.018*((col+q+design7)%3):0
       if(riser7)b(px,v,pz,dx*.918,riser7,dz*.89,leg7%2?natural7:trim)
       plan7.up=riser7
       if(garmentWall){
        const ht=min(.058,rowHeight*.91/tiers)
        product('fold',px,v+(i%tiers)*ht,pz,dx*.91,ht*.96,min(.311,dz*.93),shade(j+floor(i*.11)),angle+wig)
       }else if(shoe)product(f===3?'heel':'shoe',px,v,pz,min(.252,dz*.96),.145,min(.149,dx*.86),shade(floor(serial/2)),Q+wig)
       else if(bag)product(serial%4===0?'clutch':'bag',px,v,pz,dx*.875,min(rowHeight*.85,.33),.146,shade(serial),wig*4)
       else if(watch)product('watch',px,v+.005,pz,.081,.124,.09,serial%3?trim:steel,wig)
       else if(olive){
        const type=peg?'tube19':/립|색조/.test(dept)?'lip':/향수/.test(dept)?'parfum':['toner','cream','dropper','tube19','pact'][(seed+col+l)%5]
        const h1=(type==='cream'||type==='pact'?.079:.171)+.021*sin(col+seed)
        product(type,px,v,pz,min(.082,dx*.88),min(h1,rowHeight*.81),min(.079,dz*.91),shade(col+l),angle+wig)
       }else if(f>=5){
        const sw=min(dx*.822,.124),st=min(.17,rowHeight*.68),sd=min(.165,dz*.836),colr=shade(col+l*3+floor(j/cols))
        const typ=f===8?(dept.includes('부엌')||dept.includes('그릇')||row.id==='8F-03'?(col%3?'cream':'toner'):'cushion'):f===9?'box':f===6?(col%5===0?'toycar':'box'):peg?'clutch':(serial%3?'box':'toner')
        product(typ,px,v,pz,sw,st*(typ==='cream'?.52:.91),sd,colr,angle+wig)
       }else if(f===2){
        const code=(serial+2*l+index)%7,jew=dept.includes('주얼리'),gold=serial%3===1?'#DCB85F':serial%3?'#E7C99B':'#B0B9BE'
        if(!jew){
         product(code%3?'bag':'clutch',px,v,pz,min(dx*.92,.271),min(rowHeight*.78,code%3?.215:.136),min(dz*.74,.12),['#352A2B','#B67C58','#27443D','#651F2B','#9A8672','#27232B'][serial%6],angle+wig)
        }else if(code===3||code===6){
         product('bust',px,v,pz,dx*.77,min(.198,rowHeight*.72),min(.122,dz*.72),code===3?'#3D3832':'#E1CAAB',angle+wig)
        }else if(code===0||code===4||code===1){
         product('watch',px,v,pz,min(.096,dx*.76),min(rowHeight*.68,.152),min(.104,dz*.83),gold,angle+wig)
        }else{
         product('clutch',px,v,pz,min(.128,dx*.91),.064,min(.072,dz*.81),code===2?'#41635C':'#603B37',angle+wig)
         b(px,v+.066,pz,.041,.026,.037,gold,1,'metal')
        }
       }
       else product(f===4||serial%3?'fold':'clutch',px,v,pz,dx*.856,.093,dz*.875,shade(floor(serial*.34)),angle+wig)
      }
     }
     farTop=low?H+(garmentWall?.29:.115):H;farColor=shelfWall?wall:linen20
    }
    const drawn=g.list.filter(it=>it.stock).length
    if(n!==drawn)status.failures.push([row.id,id,'수량',drawn,n])
    rec.fixtures++;status.fixtures++;status.stock+=drawn;rec.stock+=drawn
    if(fixture[12]){for(const [key,num]of Object.entries(fixture[12]))rec.items[key]=(rec.items[key]||0)+num}
    else if(sku)rec.items[sku]=(rec.items[sku]||0)+drawn
    rec.byType[k]=(rec.byType[k]||0)+1
    const regular7=g.list
    const merchandise7=g.list.filter(q=>q.stock)
    const selection=merchandise7.map(q=>({...q,m:q.m.clone()}))
    far199(g,()=>{
     const tall=k.startsWith('벽')||k==='신발벽'||k.includes('곤도라')||k==='책장벽',stands=k.includes('받침'),rail=k.includes('행거')
     const trays=k.includes('유리')||k.includes('시계'),leather=sku==='가방'
     const plan=shop.design7
     if(case21||stand21){
      body21(true)
      const count=stand21?selection.length:min(6,selection.length)
      for(let j=0;j<count;j++){
       const it=selection[floor((j+.5)*selection.length/count)]
       if(!stand21)it.m=g.m.clone().multiply(transform(t(j,count,.91*W),deck21+.012,.05*cos(j*3),min(.224,W*.81/count),min(H-deck21-.02,.131+.049*(j%3)),min(.156,D*.647),.15*sin(j)))
       g.list.push(it)
      }
      return
     }
     if(cashier||!n||f===7&&/좌석/.test(sku)||/침대|가전|쇼파|소파|식탁|체험대|TV|창고|편의/.test(k)){
      const count=regular7.length
      if(count<=60){for(const it of regular7)if(!it.minor&&it.kind!=='label'&&it.kind!=='glass')g.list.push(it);return}
     }
     if(stands){
      b(0,.008,0,W,H,D,linen20)
      for(let j=0;j<selection.length;j++)g.list.push({...selection[j],name:/^mannequin/.test(selection[j].name)?'silhouette199':selection[j].name})
      return
     }
     if(tall){
      b(0,.006,-D*.398,W,H-.008,D*.185,stone21)
      for(let j of [-1,1])b(j*(W-.049)/2,0,0,.045,H,D,trim)
      for(let i=0;i<=3;i++)b(0,i*(H-.08)/3,0,W,.042,D,variant21%2?trim:linen20)
      if(variant21===2||variant21===4)b((variant21===2?.19:-.19)*W,0,.01,.021,H,D,trim)
      if(variant21===1||variant21===3)b(0,H-.141,0,W,.131,D,trim)
     }else if(rail){
      for(let j of [-1,1])b(j*W*.45,0,0,.031,H,.031,trim)
      b(0,H-.034,0,W,.034,variant21===2?D*.89:.042,trim)
      if(variant21===1||variant21===4)b(0,0,0,W,.082,D*.91,stone21)
      if(variant21===3)b(0,.114,-D*.46,W*.988,H-.139,.033,stone21)
     }else if(trays){
      b(0,0,0,W*.79,.611,D*.791,bg);b(0,.605,0,W,.083,D,trim)
      for(const j of [-1,1])b(0,.952,j*D*.43,W,.024,.023,trim)
     }else if(card24){
      b(0,0,0,W*.8,max(.04,H-.055),D*.8,card24[0]);b(0,H-.055,0,W,.055,D,mix7(card24[2],card24[1],.3))
     }else{
      if(leather||variant21===1||variant21===4){
       for(let j of [-1,1])c(W*.285*j,.01,0,W*.215,max(.041,H-.079),D*.555,trim)
      }else b(0,0,0,W*(plan%2?.781:.912),max(.04,H-.066),D*.79,plan%2?bg:linen20)
      b(0,max(.031,H-.065),0,W,.064,D,stone21)
     }
     if(merchandise7.length){
      const amount=min(Math.round((tall?10:rail?8:trays?7:5)*(n!==n0?1.6:1)),selection.length) // a24 L: 휑한 매장은 멀리서도 상품 더
      for(let j=0;j<amount;j++){
       const it=selection[floor((j+.5)*selection.length/amount)]
       const mn=it.m.elements
       if(it.name==='box')it.name=f===9?'device20':f===10?'folio20':'pouch20'
       if((tall&&!rail||trays)&&it.name!=='fold'){
        const y0=tall?.065+floor(j*3/amount)*(H-.088)/3:.701
        const u=t(j%(tall?Math.ceil(amount/3):amount),tall?Math.ceil(amount/3):amount,W*.93)
        it.m=g.m.clone().multiply(transform(u,y0,.043,min(W/(tall?4:amount)*.827,.346),min(.327,tall?H*.263:.231),min(.218,D*.79),0))
       }else if(!rail&&!tall&&/가방|신발|소품|디저트|접은옷|책/.test(sku)){
        const dH=sku==='신발한짝'?.166:sku==='접은옷'?.138:.246
        it.m=g.m.clone().multiply(transform(t(j,amount,W*.919),H,.046*(j%2?1:-1),min(W*.846/amount,.343),dH*(.78+.22*(j%2)),min(.217,D*.77),.12*sin(j)))
       }
       g.list.push(it)
      }
     }else if(cashier)b(-.12,H,0,.326,.333,.063,coal)
    })
    if(cashier){
     const [sx,sy,j]=row.staff[id]
     staff199(260+sx,18-sy,r,j,shop)
    }
   }
   info.shops++;info.fixtures+=rec.fixtures
  }
  C.retailReady20=Promise.all(jobs).then(finishRims20).then(finishBlades20)
  report.stockTotal=Object.values(report.stock).reduce((v,n)=>v+n,0)
  info.fashion19=report
 }

 return {init,dispose,update,finish,fixture,report,staff199,install20}
}
})()
