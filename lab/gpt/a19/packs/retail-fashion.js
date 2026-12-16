// AN'S R19.7 A |   Retail merchandising • 1F to 6F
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
  stockTex197.minFilter=T.LinearMipmapLinearFilter;stockTex197.magFilter=T.LinearFilter
  stockTex197.generateMipmaps=true;stockTex197.needsUpdate=true
  const geo=stockGeometry197=kit.geo('box',0).clone(),q=geo.attributes,p=q.position,n=q.normal,uv=q.uv
  for(let j=0;j<p.count;j++){
   const side=abs(n.getX(j))>.5,top=abs(n.getY(j))>.5
   const t=top?2:side?1:0
   uv.setXY(j,(t*U+2.5+(S-1)*(.5+(side?p.getZ(j):p.getX(j))))/W,(2.5+(S-1)*(top?.5-p.getZ(j):p.getY(j)))/H)
  }
  // The prototype bounds are reused in local space to avoid changing the
  // dimensions of small items such as the heel of a shoe or a jacket sleeve.
  for(const g of groups)for(const i of g.list)if(i.stock){
   const {lo:l,hi:r}=profiles.get(i.name)
   i.imprint={m:i.m.clone().multiply(transform((l[0]+r[0])*.5,l[1],(l[2]+r[2])*.5,r[0]-l[0],r[1]-l[1],r[2]-l[2])),c:color('#ffffff'),slot:i.tile}
  }
  stockTex197.userData={cols,H,W,U}
  report.imprint197={swatches:variants.size,prototypes:profiles.size,width:W,height:H,angles:['front','side','top']}
 }
 function stockMat197(kind,special){
  if(materials.has(kind))return materials.get(kind)
  let mm
  if(kind==='s3'){
   bake197()
   const {cols,H,W,U}=stockTex197.userData
   mm=new T.MeshLambertMaterial({map:stockTex197,alphaTest:.29})
   mm.onBeforeCompile=s=>{
    s.vertexShader='attribute float aSlot;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vUv += vec2(mod(aSlot,'+cols+'.0)*'+3*U/W+',floor(aSlot/'+cols+'.0)*'+U/H+');')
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
    ' float rank197=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));',
    ' if(r197alpha>=0.? rank197>=r197alpha : (1.-rank197)>=-r197alpha)discard;',
    '}'].join('\n'))
  }
  mm.customProgramCacheKey=()=>kind+' merch197 '+(kind==='s3'?stockTex197.image.height:special)
  materials.set(kind,mm)
  return mm
 }
 const transition197={s0:{value:1},s1:{value:1},s3:{value:1}}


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
  shell([[.8,.47,.53],[.96,.58,.6],[1,.49,.49]],8,ink,.33)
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
 form('mannequin',({L,shell,rod,sphere,cyl})=>{
  const stone='#e7dacc',pants=f===4||f===5
  for(let s of [-1,1]){
   if(pants)shell([[.094,.124,.148,s*.095],[.517,.146,.176,s*.081],[.891,.172,.207,s*.079]],L?6:8,f===5?'#31363b':'#506479')
   else rod(s*.097,.057,.014,s*.084,.834,0,.109,stone)
   sphere(s*.095,.052,.05,.113,.104,.212,coal)
   rod(s*.176,1.32,0,s*.246,1.035,.036,.092)
   rod(s*.246,1.035,.036,s*.235,.852,.093,.076)
   sphere(s*.235,.807,.10,.055,.113,.057,stone)
  }
  shell([[pants?.809:.637,pants?.355:.379,.257],[.869,.328,.24],[1.037,pants?.316:.258,.211],[1.258,.335,.236],[1.34,.37,.179],[1.392,.169,.139]],L?6:10)
  cyl(0,1.37,0,.108,.111,.095,stone);sphere(0,1.537,.01,.165,.232,.178,stone)
  if(!L){
   if(!pants)shell([[1.02,.27,.213],[1.054,.268,.216]],10,walnut)
   if(pants)rod(0,.824,.136,0,1.179,.134,.012,brass)
   for(let s of [-1,1])rod(0,1.153,.126,s*.065,1.383,.096,pants?.034:.021,cream)
  }
 })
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
 function put(name,x,y,z,w,H,d,col,ry=0,lim=2,kind='paint',rx=0,rz=0,slot=0,far='box'){
  const M=active.m.clone().multiply(transform(x,y,z,w,H,d,ry,rx,rz))
  active.list.push({name,m:M,c:color(col),slot,lim,kind,far,minor:max(w,H,d)<.066})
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
  for(const [key,m,w,H] of arts){
   const t=vec(0,0,0).applyMatrix4(m),a=atan2(m.elements[8],m.elements[10])
   window.R19Art.plane(site,key,t.x,t.y,t.z,w,H,a)
  }
  report.art=arts.map(([key])=>key)
 }
 function createPool(key,n,kind,name,L){
  const g=kind==='s3'?stockGeometry197:shape(name,L),special=!!g.attributes.pigment19
  const slotted=kind==='label'||kind==='s3'
  const geom=slotted?g.clone():g
  if(slotted)geom.setAttribute('aSlot',new T.InstancedBufferAttribute(new Float32Array(n),1))
  const mesh=new T.InstancedMesh(geom,kind[0]==='s'?stockMat197(kind,special):mat(kind,special),n)
  mesh.name='R19 '+key;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  site.add(mesh)
  const q={mesh,capacity:n,tri:(geom.index?geom.index.count:geom.attributes.position.count)/3}
  pool.set(key,q);return q
 }
 const frustum=new T.Frustum(),proj=new M(),focus=new V(),eye=new V(),diff=new V()
 let previous=''
 function update(p,camera){
  if(!camera||!p)return
  if(!site.parent)init()
  const id=p.join(',')+camera.near+':'+camera.right+':'+camera.zoom
  if(id===previous)return
  previous=id
  const span=p[5],near=span<9,mid=span<34
  frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld))
  focus.set(p[0]-260,p[1],p[2]-18)
  camera.getWorldDirection(eye).negate()
  const ease=t=>{const x=max(0,min(1,t));return x*x*(3-2*x)}
  const a=ease((span-7.85)/1.15),z=ease((span-30)/4)
  transition197.s0.value=1-a;transition197.s1.value=a<1?-a:1-z;transition197.s3.value=-z
  if(z>0)bake197()
  const bins=new Map(),stock=[]
  function stamp197(it,name,L,kind){
   const k=name+':'+kind+L
   let bin=bins.get(k)
   if(!bin){bin={name,L,kind,parts:[]};bins.set(k,bin)}
   bin.parts.push(it)
  }
  const rooms197={},uu=report.focus197=[]
  for(const g of groups){
   if(!frustum.intersectsSphere(g.s))continue
   let count=0
   // Keep every item in frustum at every zoom. Furniture, shelf fronts,
   // actual tester mirrors and trays stay in their own common pools.
   for(const i of g.list){
    if(i.stock){
     if(!frustum.intersectsSphere(i.bounds))continue
     stock.push(i);count++
     continue
    }
    if(i.lim===0&&span>8.6)continue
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
  let remaining=111000
  const triangles=(name,L)=>{
   const g=shape(name,L)
   return (g.index?g.index.count:g.attributes.position.count)/3
  }
  if(a<1){
   for(const bin of bins.values())remaining-=triangles(bin.name,bin.L)*bin.parts.length
   for(const it of stock)remaining-=it.name==='box'?12:triangles(it.name,1)
  }
  let limited=0
  const heavy=a<1&&stock.length>130
  if(heavy)stock.sort((l,r)=>l.bounds.center.distanceToSquared(focus)-r.bounds.center.distanceToSquared(focus))
  for(const it of stock){
   const name=it.name
   if(name==='box'){stamp197(it,'box',0,'paint');continue}
   if(a<1){
    const tr=triangles(name,0),delta=tr-(a===0?triangles(name,1):0)
    if(remaining<delta){stamp197(it,name,1,'paint');limited++;continue}
    remaining-=delta;stamp197(it,name,0,'s0')
   }
   if(a>0&&z<1)stamp197(it,name,1,'s1')
   if(z>0)stamp197(it.imprint,'stock197',0,'s3')
  }
  report.calls=report.visible=report.triangles=0
  for(const [k,q]of pool)q.mesh.visible=false
  for(const [k,{name,L,kind,parts}]of bins){
   let q=pool.get(k)
   if(!q||parts.length>q.capacity){
    if(q){q.mesh.removeFromParent();q.mesh.dispose();if(kind==='label'||kind==='s3')q.mesh.geometry.dispose()}
    q=createPool(k,2**Math.ceil(Math.log2(max(16,parts.length))),kind,name,L)
   }
   const mesh=q.mesh,slot=mesh.geometry.attributes.aSlot
   for(let i=0;i<parts.length;i++){
    const it=parts[i];mesh.setMatrixAt(i,it.m);mesh.setColorAt(i,it.c);if(slot)slot.setX(i,it.slot)
   }
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   if(slot)slot.needsUpdate=true
   mesh.count=parts.length;mesh.visible=true
   report.triangles+=q.tri*parts.length;report.visible+=parts.length;report.calls++
  }
  report.lod={near,mid,span,stock:stock.length,blend:[1-a,a-z,z],limited,byStore:rooms197}
  report.pool=pool.size
 }

 function dispose(){
  for(const {mesh} of pool.values()){
   mesh.dispose()
   if(mesh.geometry.attributes.aSlot)mesh.geometry.dispose()
  }
  for(const g of geometry.values())g.dispose()
  for(const g of Object.values(support))g.dispose()
  for(const m of materials.values())m.dispose()
  stockGeometry197?.dispose();stockTex197?.dispose();kit.dispose()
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
  if(!make.has(type)&&name!=='패밀리 라운지')return null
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
 function detail197(shop,{x,y,a,W,D,side},n){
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
  if(cosm&&D<.34){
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
  const D=.799,base=shop.wall,trim=shop.trim,L=W-.081
  b(0,0,0,L-.135,.083,D-.111,ink)
  b(0,.083,0,L-.045,.678,D-.056,base)
  b(0,.744,0,L-.044,.035,D-.052,trim,1,'metal')
  b(0,.779,0,L,.065,D,shop.category==='cos'?K.colors.counter:cream)
  for(let s of [-1,1]){
   b(s*(L*.5-.017),.09,0,.036,.684,D-.022,trim,1,'metal')
   b(0,.116,.374*s,L-.14,.017,.005,trim,1,'metal')
   b(0,.679,.374*s,L-.12,.009,.006,warm,1,'light')
  }
  branding(shop,0,.355,.393,min(1.1,L-.12),.183)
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
   b(s*(W*.5-.022),.09,0,.044,2.115,D,wall)
   b(s*(W*.5-.023),.091,d+.004,.046,2.109,.008,trim,1,'metal')
  }
  b(0,bt,0,W-.063,2.19-bt,D-.025,wall)
  b(0,2.19,0,W,.029,D+.006,trim,1,'metal')
  b(0,bt-.008,.06,W-.082,.008,.16,warm,1,'light')
  b(0,.09,d-.006,W-.054,.024,.015,trim,1,'metal')
  const N=max(2,round(W/.633))
  for(let i=0;i<N;i++){
   const X=(W-.096)*((i+.5)/N-.5)
   b(X,.127,d-.008,(W-.096)/N-.009,base-.182,.012,wall,1)
   b(X,base-.118,d+.004,.092,.011,.012,trim,1,'metal')
  }
  if(category!=='play')branding(shop,0,(bt+2.19)/2-.095,d+.006,min(W-.115,1.26),.19)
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
    product('mannequin',x,base,.032,S,S,S,stock[1],toward197(shop,x,.032,true))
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
      product((j+t+i)%4===2?'clutch':'bag',v,y,.02,.325,.323,.162,stock[(j*3+t+i)%stock.length],.10*(t?-1:1))
     }
    }else if(category==='jew'){
     for(let l of [-1,1])product((j+i)%2?'watch':'bust',x+l*w*.228,y,.029,.185,.247,.149,(j+i)%2?'#514e45':bg)
    }else if(category==='fashion'){
     for(let k=0;k<2;k++)for(let l=0;l<3;l++)
      product('fold',x+(k-.5)*w*.49,y+l*.069,.024,min(.359,w*.442),.069,.278,stock[(i+2*j+k+l)%stock.length])
    }else if(category==='shoe'){
     const pairs=f===2?3:4;for(let k=0;k<pairs;k++)product(f===3?'heel':'shoe',x+((k+.5)/pairs-.5)*w,y,.024,min(.274,w*.86/pairs),.136,.116,stock[(i+j+k)%stock.length],-.24)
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
   c(x,.115,z,.424,.037,.424,shop.trim,1,'metal')
   product('mannequin',x,.152,z,scale,scale,scale,shop.stock[(i+1+k)%shop.stock.length],toward197(shop,x,z))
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
   else{set('leather');bagTable(shop,k)}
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


 return {init,dispose,update,finish,fixture,report}
}
})()
