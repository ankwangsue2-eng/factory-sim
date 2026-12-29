/* AN'S · 1–4F product finishes. Switch off with ?goods40A=0.
   Fixed in object space, using the same stock and support surfaces at any zoom. */
;(function(G){
'use strict'
if(new URLSearchParams(G.location?.search||'').get('goods40A')==='0')return
const {min,max,abs,sin,cos}=Math
const stats={}
function hash(s){
 let h=2166136261
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)
 return h>>>0
}
function mix(a,b,w){
 const i=Math.round(((a>>16)&255)*(1-w)+((b>>16)&255)*w)
 const j=Math.round(((a>>8)&255)*(1-w)+((b>>8)&255)*w)
 const k=Math.round((a&255)*(1-w)+(b&255)*w)
 return i*65536+j*256+k
}
function tint(a,b,w){
 return '#'+mix(parseInt(a.slice(1),16),b,w).toString(16).padStart(6,'0')
}

// Only the display form has this material. Positions / IDs / seasonal updates
// remain owned by the original mannequin. Keep the plaster and metal unmodified.
function form(T,unit,key){
 if(!unit||!(/^[1-4]F$/.test(key)||key==='street'))return unit
 const mat=unit.mesh.material
 if(mat.isMeshBasicMaterial&&mat.vertexColors){
  const ceramic=new T.Color(0xe2d7c7)
  mat.customProgramCacheKey=()=> 'goods40A-form-v1'
  mat.onBeforeCompile=shader=>{
   shader.uniforms.plaster40={value:ceramic}
   shader.vertexShader='varying vec3 yarnP40; varying float woven40; uniform vec3 plaster40;\n'+shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
    yarnP40=position;
    float baked40=.82+.16*normal.y+.08*normal.z-.07*normal.x;
    woven40=step(.004,length(color.rgb-plaster40*baked40));`)
   shader.fragmentShader='varying vec3 yarnP40; varying float woven40;\n'+fabric+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 cb40=diffuseColor.rgb;
    float twill40=step(cb40.r*1.26,cb40.b);
    float wool40=step(.58,max(cb40.r,max(cb40.g,cb40.b)));
    vec3 drape40=drape(yarnP40,cb40,twill40,wool40);
    diffuseColor.rgb=mix(cb40,drape40,woven40);`)
  }
  mat.needsUpdate=true
 }else if(mat.isShaderMaterial&&mat.fragmentShader.includes('float weave=')){
  mat.fragmentShader=fabric+mat.fragmentShader.replace('vec3 col=vC*light*weave;',`vec3 col=vC*light*weave;
   vec3 drape40=drape(vP,col,step(7.5,design),1.-step(2.5,design));
   if(finish<.5||abs(finish-5.)<.2)col=mix(col,drape40,.66);`)
  mat.needsUpdate=true
 }
 return unit
}
const fabric=`
vec3 drape(vec3 p,vec3 c,float twill,float wool){
 vec2 uv=vec2(p.x+.83*p.z,p.y);
 vec2 dx=fwidth(uv);
 float cloth=1.-smoothstep(.008,.029,max(dx.x,dx.y));
 float fibre=1.-smoothstep(.001,.0045,max(dx.x,dx.y));
 float bias=uv.x+.017*sin(uv.y*11.+uv.x*4.);
 float pleat=sin(97.*bias+1.4*sin(uv.y*15.))+ .44*sin(177.*bias+uv.y*14.);
 float fold=sin(uv.y*75.+sin(bias*32.)*.92+2.8*sin(bias*12.));
 float cable=cos(580.*bias+.68*sin(uv.y*244.));
 float warp=sin(uv.x*1548.+cos(uv.y*733.))*cos(uv.y*1238.);
 float yarn=mix(mix(warp,cable,wool),cos((uv.x+uv.y*.68)*1228.),twill);
 vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(1.e-12));
 float velvet=pow(clamp(1.-abs(dot(n,vec3(.27,.84,.47))),0.,1.),3.);
 float shade=1.+cloth*(.056*pleat+.028*fold-.033*max(0.,-fold))+.092*fibre*yarn;
 return c*shade+(.009+.016*wool)*velvet*sqrt(c);
}
`

// Keep the original test bottle, product print and display footprint. Neighbouring
// shades belong to one collection and share their closure and foil.
const colours={
 'VALDREN':[0x833c38,0x385048,0xc99560,0x432835],
 'ORLAVIN':[0x2c4865,0x90472f,0x966b45,0x38383e],
 'paleyne':[0xd0a889,0xdec0ac,0x8c534d,0xffead1],
 'HALVIQUE':[0x816345,0x514c5a,0xa7886b,0xcbbc9c],
 'ONYVÈRE':[0xa54662,0xc57967,0x793d56,0xd09c91],
 'FERNOLÉ':[0x829965,0x9dbfaf,0xbf954e,0xe4d8a4],
 'QUIVELLE':[0x6b97ac,0x95c3ca,0xbbacc6,0xf2e5de],
 'TALVÉO':[0x823d34,0xc78e3a,0xdaa185,0x644445],
 'ESKAVÉ':[0x746498,0xc197ad,0x53677e,0xe2cabe],
 '팝업존 서':[0x566d63,0xb59a6f,0x47778a,0xd2847e],
 '팝업존 동':[0x9b543d,0x516d71,0xcc8990,0xa48743]
}
const tinted=new Set('병 막 단 가 지 모 갑 덩 판 천'.split(' '))
function hue(b,r,p){
 const tones=colours[b.name]
 if(!tones||!tinted.has(r.g)||r.image)return r.main
 const index=(r.seed+p.i+(p.k||0))&3
 return tint(r.main,tones[index],(p.i||p.k) ? .32 : .14)
}
// The two fine printed rules and foil seal live on the existing label.
function label(b,r,p,front,z,w,h,foil){
 const dark=['ONYVÈRE','TALVÉO','ESKAVÉ'].includes(b.name)
 const ink=dark?'#462333':'#33332f'
 const side=b.name==='FERNOLÉ'?-1:b.name==='QUIVELLE'?1:0
 const at=side*w*.18
 front(at,.504,z+h*.60,w*.49,h*.108,ink,125)
 front(at,.504,z+h*.415,w*.305,h*.052,ink,125)
 front(0,.504,z+h*.13,w*.82,h*.043,foil,120)
}
// Saddle stitching, clasp and fine piping are drawn on the actual flap.
function flap(front,z,w,h,c,metal,flat){
 const y=flat?.43:.495
 const t=flat?0:-.063
 const row=z+h*.11
 for(let i=0;i<11;i++){
  const a=(i-5)*w*.08
  if(flat?a>.207:Math.abs(a)<.102)continue
  front(a,y+t*.11+.004,row,w*.049,h*.023,c,125,1,t*.023)
 }
 if(flat)front(-.155,.435,z+h*.75,w*.382,.012,metal,120)
 else front(0,.541,z-.008,.095,.021,c,123)
}

// Only stock cells flagged as unfilled. Deliberate display gaps, props,
// complete sets and curved tables keep their own merchandising lists.
function replenish(b,v,arrange){
 if(!v||v.kind!=='wallc'||v.shop26||!b.unfilled?.length)return
 const [,,, ,width,depth]=v.basis
 for(const cell of b.unfilled){
  const [base,top,left,right]=cell
  const span=(right-left)*width/b.w-.058,h=top-base-.067
  if(span<.127||h<.089||base<b.base-.002)continue
  const x=((left+right)/(2*b.w)-.5)*width
  const sources=b.rows.filter(a=>{
   const sku=b.sku[a[0]],size=sku[3]
   return ['병','단','막','갑','지','가','모','천','덩','판'].includes(sku[2])&&size[0]<span-.02&&size[1]<depth-.075&&size[2]<=h
  }).sort((a,c)=>abs(a[13]-base)-abs(c[13]-base))
  if(!sources.length)continue
  const seed=sources[0],sku=b.sku[seed[0]],dims=sku[3]
  const n=min(4,Math.floor(span/(dims[0]*1.10+.012)))
  if(!n)continue
  const w=min(span,(dims[0]*1.25+.019)*n),d=min(depth-.065,dims[1]*1.24+.022)
  const rise=min(.052,max(.008,(h-dims[2])*.38))
  const y=depth*.5-d*.5-.041
  const lot=arrange(b,[seed[0],'같은 계열 한 줄','얇은 돌 판',x,y,w,d,base+rise,base+rise+dims[2],n,1,1,0,base,cell])
  // Leave clearance on either side of a partition even for a turned article.
  for(const p of lot.parts){
   p.ca=1;p.sa=p.lean=0
   p.w=min(p.w,w/n-.01);p.d=min(p.d,d-.018)
   p.x=x+(p.i-(n-1)*.5)*w/n
  }
  b.lots.push(lot)
  const report=stats['1F']??={cells:0,items:0}
  report.cells++;report.items+=n
 }
}

// The two narrow shoe bays in the stock binary contain only small accessories.
// Reuse the store's existing pairs and indices. All bounds are in metres.
function prepare(f,what,stock,a,ng,nv,start){
 const row=f===2?223:317,id=f===2?'S17':'S18',q=what.get(row),bay=stock[row]
 const plan={end:start,start,row,extra:[]}
 if(!q||q.shop26||bay?.name!==id||q.w<.58||q.d<.349)return plan
 const pool=[],racks=[]
 for(let i=0;i<ng;i++){
  const k=16+i*28,n=a.getUint16(k,true),num=a.getUint16(k+2,true),o=what.get(n)
  if(o?.room!==q.room||o.kind!=='shelf'||o.shop26)continue
  const w=(a.getInt16(k+22,true)-a.getInt16(k+16,true))*.0001
  const d=(a.getInt16(k+24,true)-a.getInt16(k+18,true))*.0001
  const h=(a.getInt16(k+26,true)-a.getInt16(k+20,true))*.0001
  if(n===row){racks.push(d);continue}
  const v=a.getUint32(k+4,true),size=(i+1===ng?nv:a.getUint32(k+32,true))-v
  if(w>.159&&w<.244&&d>.248&&d<.274&&h<.294&&size>380)pool.push({key:n+'/'+num,size,h})
 }
 if(!pool.length||racks.length!==10||racks.some(d=>d>.072)||bay.levels.length!==6)return plan
 pool.sort((a,b)=>a.h-b.h)
 const heights=bay.levels.map(x=>x[2]).sort((a,b)=>a-b)
 for(let i=0;i<12;i++){
  const j=i>>1,z=heights[j],cut=(heights[j+1]||q.h)-z-.049
  const first=[.24,.15,.47,.61,.78,.95,.85,.66,.36,.53,.32,.09][i]
  let n=Math.floor(first*pool.length)
  while(n&&pool[n].h>cut)n--
  const sample=pool[n]
  if(sample.h>cut||plan.end+sample.size-start>26000)continue
  plan.extra.push({key:sample.key,v:plan.end,x:(i%2?1:-1)*.128,z,i})
  plan.end+=sample.size
 }
 return plan
}
function restock(T,plan,what,groups,xyz,rgba,uv){
 if(!plan.extra.length)return
 const q=what.get(plan.row),s=sin(q.a),c=cos(q.a),narrow=q.d<.4
 const src=new Map(groups.map(g=>[g.row+'/'+g.num,g]))
 // Leave the existing sample trays on their own tier, behind each new pair.
 for(const g of groups)if(g.row===plan.row){
  const scale=narrow?.70:1,base=g.p0.y-g.Z
  const x=(g.p0.x-q.x)*c-(g.p0.z+q.y)*s
  const v=-q.d*.5+.044+g.D*scale
  const X=q.x+c*x+s*v,Z=-q.y-s*x+c*v
  for(let j=g.v*3;j<(g.v+g.nv)*3;j+=3){
   xyz[j]=X+(xyz[j]-g.p0.x)*scale
   xyz[j+1]=base+(xyz[j+1]-base)*scale
   xyz[j+2]=Z+(xyz[j+2]-g.p0.z)*scale
  }
  g.p0.set(X,base+g.Z*scale,Z);g.A*=scale;g.D*=scale;g.Z*=scale
  g.sphere.center.copy(g.p0)
 }
 for(const r of plan.extra){
  const g=src.get(r.key)
  if(!g)continue
  const scale=min(1,(q.d-(narrow?.112:.139))/(2*g.D))
  const v=q.d*.5-.012-g.D*scale
  const p0=new T.Vector3(q.x+c*r.x+s*v,r.z+g.Z*scale,-q.y-s*r.x+c*v)
  const cs=c*g.c+s*g.s,sn=s*g.c-c*g.s
  for(let j=0;j<g.nv;j++){
   const i=(g.v+j)*3,k=(r.v+j)*3,x=xyz[i]-g.p0.x,z=xyz[i+2]-g.p0.z
   xyz[k]=p0.x+scale*(cs*x+sn*z)
   xyz[k+1]=p0.y+scale*(xyz[i+1]-g.p0.y)
   xyz[k+2]=p0.z+scale*(cs*z-sn*x)
  }
  rgba.copyWithin(r.v*4,g.v*4,(g.v+g.nv)*4)
  uv.copyWithin(r.v*2,g.v*2,(g.v+g.nv)*2)
  const radius=g.radius*scale
  groups.push({...g,row:plan.row,num:10+r.i,v:r.v,c,s,p0,A:g.A*scale,D:g.D*scale,Z:g.Z*scale,
   depth:g.depth*scale,cache:[],radius,sphere:new T.Sphere(p0,radius)})
 }
}
// No extra GPU attributes. On unprinted surfaces, the upper bits of the
// existing material byte hold the finish. Previously unused UVs carry the
// coordinates of a complete item. Printed surfaces keep their atlas UVs.
const ranges={
 '2F-02':[0x85452e,0x4d3c30,0xa77952,0x2e4141],
 '2F-04':[0x173045,0x313742,0x28494b,0x543831],
 '2F-07':[0x654346,0x845c46,0xb89d86,0x233637],
 '2F-09':[0x832443,0xbd7958,0x8d5686,0xd9b56d],
 '2F-20':[0x796b7a,0x594354,0xbb9588,0x816768],
 '2F-31':[0x47362f,0xb97c40,0x8d4f26,0x46292f],
 '2F-34':[0x693039,0x956348,0x243831,0x264250],
 '2F-36':[0x13515a,0x235b42,0x203f82,0x9a3857],
 '2F-39':[0x394333,0x665241,0xc69d65,0xb9895a],
 '2F-40':[0x242c45,0x635d52,0x4c615d,0x7a514a],
 '3F-02':[0xb68298,0xb56666,0xc88f80,0x776682],
 '3F-04':[0xb5766b,0xc2926e,0x77475a,0x424253],
 '3F-07':[0x445e5b,0x67858e,0xbbc5a0,0xe9d0ae],
 '3F-10':[0x89354d,0x9c7857,0x605044,0x95432e],
 '3F-19':[0x963949,0xa77866,0x735674,0x7c8476],
 '3F-30':[0xb4743b,0xb75342,0x947e65,0x7e713d],
 '3F-33':[0x194845,0x4b3430,0x2b3544,0x905735],
 '3F-35':[0x3a384c,0x495163,0x74716a,0xb68f72],
 '3F-38':[0x7a504b,0xb29160,0x965f35,0x785235],
 '3F-39':[0x536681,0x334756,0x646d72,0x723347]
}
function finish(T,f,plan,what,stock,groups,xyz,rgba,uv){
 restock(T,plan,what,groups,xyz,rgba,uv)
 let changed=0
 for(const g of groups){
  const q=what.get(g.row),o=stock[g.row],pal=ranges[q?.room]
  if(!pal||!o||g.Z<.017||g.D<.046||g.A<.015)continue
  const room=q.room,rail=o.kind==='봉'||g.rail
  const cls=room==='2F-04'?1:room==='2F-36'?2:room==='2F-02'||room==='3F-04'?3:
    rail?5:room==='3F-10'||room==='3F-33'||room==='2F-31'||room==='2F-34'?4:6
  const pigment=pal[hash(o.name+'-'+g.row+'-'+g.num)&3]
  const strength=cls===1?.145:cls===2?.26:cls===3?.245:cls===4?.27:.205
  const y0=g.p0.y-g.Z,invH=.5/g.Z,invW=.5/g.A
  for(let j=g.v;j<g.v+g.nv;j++){
   const i=j*4,k=rgba[i+3]
   if(k>9||k===7||((k===4||k===5)&&cls>2))continue
   const x=xyz[j*3]-g.p0.x,z=xyz[j*3+2]-g.p0.z
   const y=(xyz[j*3+1]-y0)*invH
   if(rail&&y>.86)continue
   const u=(x*g.c-z*g.s)*invW+.5
   rgba[i+3]=k+16*cls
   uv[2*j]=min(32768,max(0,u*32768+.5))
   uv[2*j+1]=min(32768,max(0,(1-y)*32768+.5))
   const l=rgba[i]*.26+rgba[i+1]*.6+rgba[i+2]*.14
   if((cls===2?k!==9:k===2||k===4||k===5||k===9)||l<23||l>232||k===8&&cls!==1)continue
   for(let h=0;h<3;h++){
    const a=(pigment>>>(16-h*8))&255
    rgba[i+h]=min(255,rgba[i+h]*(1-strength)+strength*(a*.79+l*.21)+.5)
   }
  }
  changed++
 }
 stats[f+'F']={groups:changed,pairs:plan.extra.length,vertices:plan.end-plan.start}
}
const surface=`
    // Filter the fine lines on the surface without changing any triangle.
    float style40=floor((dye.a+.25)/16.);
    vec2 footprint40=fwidth(st);
    float detail40=1.-smoothstep(.012,.047,max(footprint40.x,footprint40.y));
    if(style40>.5){
     vec3 V40=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
     vec3 refl40=reflect(-V40,n);
     float sheen40=1.-abs(dot(n,V40));
     float panel40=smoothstep(.68,.96,cos(9.*refl40.y+3.*refl40.x+1.5*refl40.z));
     float grit40=sin(519.*st.x+3.*cos(135.*st.y))*sin(427.*st.y);
     float fine40=1.-smoothstep(.002,.010,max(footprint40.x,footprint40.y));
     float v40=st.y,u40=st.x;
     if(style40<2.5){
      if(abs(kind-2.)<.4||abs(kind-4.)<.4){
       col=col*(.82+.31*panel40)+(.04+.12*panel40+.065*sheen40)*vec3(1.,.98,.93);
       if(style40<1.5)col+=fine40*.029*sin(816.*(u40+v40*.21));
      }else if(abs(kind-9.)<.4||abs(kind-5.)<.4){
       float fire40=pow(max(.0,dot(refl40,normalize(vec3(.41,.77,.46)))),18.);
       col=col*(.71+.26*panel40)+vec3(.17,.206,.26)*sheen40+vec3(1.,.87,.73)*fire40*.48;
      }else if(abs(kind-8.)<.4){
       col*=.94+.06*sheen40+.046*fine40*grit40;
      }
     }else if(style40<4.5){
      if(kind<1.5||abs(kind-3.)<.4){
       float hem40=style40<3.5?.087:.091;
       float line40=style40<3.5?abs(v40-hem40):abs(min(min(u40,1.-u40),v40)-hem40);
       float seam40=1.-smoothstep(.002,.012+footprint40.y,line40);
       float thread40=smoothstep(-.35,.35,cos(213.*(u40+v40)));
       col*=1.+.036*grit40*fine40-.22*detail40*seam40;
       col+=vec3(1.,.83,.61)*(.21*detail40*thread40*seam40+.049*panel40*sheen40);
      }else if(abs(kind-2.)<.4||abs(kind-4.)<.4)col+=.09*panel40;
     }else if(kind<1.5||abs(kind-8.)<.4||abs(kind-3.)<.4){
      float fold40=sin(31.*u40+sin(v40*9.+4.*u40))+.45*sin(75.*u40-2.*v40);
      col*=1.+.054*grit40*fine40+.05*detail40*fold40;
      col+=.017*sheen40;
     }
    }`

// A bay shares one colour story. Match both shoes of a pair and keep a single
// shade for the full depth of each facing. Seasonal dyes still provide the base.
const palette4={
 '4F-02':[0xadcfc5,0xde9879,0x9a7fa7,0xe1b369],
 '4F-04':[0x714a58,0xbf9285,0xc397aa,0x6b5668],
 '4F-07':[0x3e625d,0xa48353,0x5a4152,0x9a9591],
 '4F-10':[0x658c9a,0x46546b,0xe7c8ae,0x8289a5],
 '4F-19':[0x554744,0x40414b,0x676858,0x888d94],
 '4F-30':[0x254367,0x778798,0x826550,0x253444],
 '4F-33':[0x9e7051,0x454439,0xd2a04a,0x977f56],
 '4F-35':[0x7d3339,0x444c79,0x76877a,0xa19b82],
 '4F-38':[0x926749,0x976380,0x615286,0xc37464],
 '4F-39':[0x59718a,0x325260,0x846b42,0x926957]
}
function item4(q,s,e,item,G){
 const palette=palette4[q.room]
 if(!palette||!/^#[\da-f]{6}$/i.test(item.dyed)||G==='한')return
 const pair=G==='신'||e.정돈==='pair',i=pair?item.position>>1:item.position
 const c=palette[(hash(s.번호)+i+(item.layer||0))&3]
 if(G==='병'||G==='단'||G==='막'||G==='판'){
  item.dyed=tint(item.dyed,c,.17)
 }else if(['신','가','갠','옷','모','천','지'].includes(G)){
  item.dyed=tint(item.dyed,c,G==='갠'?.29:.23)
 }
}
const shader4=`
    float aa40=max(fwidth(uv.x),fwidth(uv.y));
    float close40=1.-smoothstep(.009,.056,aa40);
    if(code==7.||code==8.){
     float y40=p.y;
     float rim40=1.-smoothstep(.005,.016+aa40,abs(y40-.07));
     float mark40=1.-smoothstep(.002,.014+aa40,abs(y40-.323));
     float foil40=1.-smoothstep(.003,.012+aa40,abs(y40-.645));
     if(abs(face.y)<.66){
      float catch40=pow(.5+.5*cos(13.*N.x-2.6*N.z),8.);
      light+=.118*catch40+.09*rim40;
      col=mix(col,accent*.49,mark40*close40*.76);
      col=mix(col,vec3(.94,.78,.49),foil40*.78*close40);
     }
    }else if(code==28.){
     float piping40=1.-smoothstep(.003,.015+aa40,abs(p.y-.208));
     light+=close40*piping40*(.29*step(.02,cos(142.*uv.x))-.12);
    }else if(code==1.||code==2.||code==3.||code==4.||code==20.){
     float rib40=sin(91.*uv.x+1.7*sin(uv.y*8.+seed*4.));
     float fibre40=sin(447.*uv.y)*sin(512.*uv.x+.45*rib40);
     float thread40=1.-smoothstep(.003,.012+aa40,abs(min(uv.y,1.-uv.y)-.048));
     light+=.031*rib40*close40+.063*fibre40*(1.-smoothstep(.002,.011,aa40));
     if(code!=20.)light+=close40*thread40*(.137*step(-.35,cos(149.*uv.x))-.077);
    }`

G.Goods40A={src48:()=>'(()=>{const colours='+JSON.stringify(colours)+',tinted=new Set('+JSON.stringify([...tinted])+');'+mix+';'+tint+';'+hue+';'+label+';'+flap+';return {hue,label,flap}})()'/* 딴 줄기에서 같은 색을 고르게 */,stats,hue,label,flap,form,replenish,prepare,finish,surface,item4,shader4}
})(window)
