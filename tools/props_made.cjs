#!/usr/bin/env node
/* 코드로 만드는 작은 물건(장바구니·영수증·카드·컵·보관함 문…): node tools/props_made.cjs <폴더>
   propsA·BCD 와 같은 꼴(manifest.json + models/*.glb, 같은 그림 한 장의 흰 자리)로 써서 props_pack.cjs 가 그대로 묶음. */
const fs=require('fs'),path=require('path'),out=process.argv[2];if(!out){console.log('쓰기: node tools/props_made.cjs <폴더>');process.exit(2)}
const {sin,cos,PI,hypot}=Math,lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)),UV=[784/1024,1001/1024]
const MAT={flat:{},shiny:{r:.4},metal:{r:.35,m:1},glow:{g:1},clear:{a:.28,r:.2},thin:{a:.11,r:.2}}
function kit(){const P={};let part='body',mat='flat'
 const tri=(a,b,c,col,n)=>{const q=P[mat]||(P[mat]={p:[],n:[],c:[]});if(!n){const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hypot(...n)||1;n=n.map(v=>v/l)}for(const v of [a,b,c]){q.p.push(...v);q.n.push(...n);q.c.push(...col)}}
 const quad=(a,b,c,d,h)=>{const col=lin(h);tri(a,b,c,col);tri(a,c,d,col)}
 const box=(x,y,z,w,h,d,c)=>{const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2],v=(i,j,k)=>[X[i],Y[j],Z[k]];quad(v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1),c);quad(v(1,0,0),v(0,0,0),v(0,1,0),v(1,1,0),c);quad(v(1,0,1),v(1,0,0),v(1,1,0),v(1,1,1),c);quad(v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0),c);quad(v(0,1,1),v(1,1,1),v(1,1,0),v(0,1,0),c);quad(v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1),c)}
 const ring=(y0,r0,y1,r1,n,c,s=1)=>{for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n,p=(r,t,y)=>[r*cos(t),y,r*sin(t)*s];quad(p(r0,b,y0),p(r0,a,y0),p(r1,a,y1),p(r1,b,y1),c)}}
 const tube=(pts,r,n,c)=>{const f=pts.map((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(0,i-1)],d=q.map((v,k)=>v-o[k]),l=hypot(...d),t=d.map(v=>v/l),u=Math.abs(t[2])<.9?[0,0,1]:[1,0,0],x=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],m=hypot(...x),X=x.map(v=>v/m),Y=[t[1]*X[2]-t[2]*X[1],t[2]*X[0]-t[0]*X[2],t[0]*X[1]-t[1]*X[0]];return k=>{const a=2*PI*k/n;return p.map((v,j)=>v+r*(X[j]*cos(a)+Y[j]*sin(a)))}});for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++)quad(f[i](k),f[i](k+1),f[i+1](k+1),f[i+1](k),c)}
 return {P,use:m=>{mat=m},tri,quad,box,ring,tube}}
const basket=(k,l,flat)=>{const G='#2b7a62',D='#1f5f4c',top=-.155,bot=-.385,A=[.215,.150],B=[.180,.120],R=(y,a)=>[[-a[0],y,-a[1]],[a[0],y,-a[1]],[a[0],y,a[1]],[-a[0],y,a[1]]]
  const n=l?1:5,at=t=>R(bot+(top-bot)*t,[B[0]+(A[0]-B[0])*t,B[1]+(A[1]-B[1])*t]);for(let j=0;j<n;j++){const u=at(j/n+(n>1?.012:0)),v=at((j+1)/n-(n>1?.055:0));for(let i=0;i<4;i++){const q=(i+1)%4;k.quad(u[q],u[i],v[i],v[q],j%2?D:G);if(n>1){const w=at((j+1)/n);k.quad(v[q],v[i],w[i],w[q],'#184b3c')}}}
  const f=at(0);k.quad(f[0],f[1],f[2],f[3],'#1b4f40')
  if(l<2){const t=at(1),e=.012;k.box(0,top,t[0][2],.45,.020,e*1.6,G);k.box(0,top,t[2][2],.45,.020,e*1.6,G);k.box(t[0][0],top,0,e*1.6,.020,.31,G);k.box(t[1][0],top,0,e*1.6,.020,.31,G)}
  const m=l?4:10,arc=[];for(let i=0;i<=m;i++){const a=PI*i/m;arc.push(flat?[-.217*cos(a),top+.012,.01+Math.pow(sin(a),.45)*.146]:[-.205*cos(a),top+Math.pow(sin(a),.55)*.155,0])}k.use('shiny');k.tube(arc,l>1?.010:.0085,l?3:6,'#23262a')}
// 물건마다 단계 셋(가까이·중간·멀리)
const DEF={
 // 손에 드는 마트 장바구니 0.43×0.30×0.23. 원점 = 손잡이 가운데
 M01_basket:['장바구니',(k,l)=>basket(k,l,false)],
 // 탑에 포갠 것: 손잡이가 한쪽 테두리로 접힘
 M01_flat:['포갠 장바구니',(k,l)=>basket(k,l,true)],
 M02_slip:['영수증·번호표',(k,l)=>{k.quad([-.035,-.08,0],[.035,-.08,0],[.035,.08,.004],[-.035,.08,.004],'#fbfaf4');if(l<2)for(let i=0;i<7;i++){const y=-.066+i*.02,w=i===0?.026:.014+((i*7)%5)*.003;for(const s of [1,-1]){const a=[-.027,y,s*.0012+.002],b=[-.027+w*2,y,s*.0012+.002],c=[b[0],y+.006,b[2]],d=[a[0],y+.006,a[2]];s>0?k.quad(a,b,c,d,'#6d6f72'):k.quad(b,a,d,c,'#6d6f72')}}}],
 M03_card:['카드',(k,l)=>{k.use('shiny');k.box(0,0,0,.086,.054,.0016,'#1d3557');if(l<2){k.quad([-.030,.004,.0012],[-.014,.004,.0012],[-.014,.016,.0012],[-.030,.016,.0012],'#d9b45f');k.quad([-.043,-.02,.0012],[.043,-.02,.0012],[.043,-.012,.0012],[-.043,-.012,.0012],'#6f8fb8')}}],
 // 물 마시는 컵. 원점 = 잡는 높이 가운데
 M04_cup:['물컵',(k,l)=>{const n=[14,8,5][l];k.use('shiny');k.ring(-.04,.029,.042,.036,n,'#dfe5e8');k.ring(.042,.034,-.036,.027,n,'#b9c4ca');k.ring(.042,.036,.042,.034,n,'#f4f7f8');for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n,q=r=>[r*cos(a),r*sin(a)],w=r=>[r*cos(b),r*sin(b)];k.tri([0,-.04,0],[q(.029)[0],-.04,q(.029)[1]],[w(.029)[0],-.04,w(.029)[1]],lin('#aeb8bd'));k.tri([0,.022,0],[w(.032)[0],.022,w(.032)[1]],[q(.032)[0],.022,q(.032)[1]],lin('#8fc3d6'))}}],
 // 켜진 화면(기계에 덧댐) 1×1, 원점 = 가운데, 앞 = +z. 위 띠·버튼 여섯
 M05_screen:['켜진 화면',(k,l)=>{k.use('glow');k.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#eef6f4');const R=(x,y,w,h,c)=>k.quad([x-w/2,y-h/2,.004],[x+w/2,y-h/2,.004],[x+w/2,y+h/2,.004],[x-w/2,y+h/2,.004],c);R(0,.42,1,.16,'#0f6b5a');if(l<2){for(let j=0;j<2;j++)for(let i=0;i<3;i++)R(-.3+i*.3,.13-j*.3,.25,.24,['#f2b84b','#e58a5c','#7fbf9c','#5fa8c4','#d97a86','#b8a0d6'][i+j*3]);R(0,-.39,.9,.12,'#e8552f')}}],
 M06_done:['끝난 화면',(k,l)=>{k.use('glow');k.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],'#d9f3e4');const n=l?8:18;for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n;k.tri([0,.05,.004],[.3*cos(a),.05+.3*sin(a),.004],[.3*cos(b),.05+.3*sin(b),.004],lin('#1b9a66'),[0,0,1])}const c='#ffffff';k.quad([-.17,.05,.008],[-.05,-.09,.008],[-.02,-.03,.008],[-.13,.09,.008],c);k.quad([-.05,-.09,.008],[.18,.17,.008],[.13,.21,.008],[-.07,-.02,.008],c)}],
 // 1×1×1 판(색은 덧칠): 원점 = 왼쪽 아래 경첩, +x 로 폭, +y 로 높이, z 두께 가운데
 M07_slab:['문판',(k)=>k.box(.5,.5,0,1,1,1,'#ffffff')],
 M08_pane:['유리판',(k)=>{k.use('thin');k.quad([0,0,0],[1,0,0],[1,1,0],[0,1,0],'#bfe0e6')}],
 // 물줄기 1 m, 원점 = 위
 M09_water:['물줄기',(k,l)=>{k.use('clear');k.ring(-1,.006,0,.0045,l?4:7,'#bfe6f5')}]
}
fs.mkdirSync(path.join(out,'models'),{recursive:true});const man=[],white=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==','base64')
for(const [id,[title,draw]] of Object.entries(DEF)){
 const bufs=[],views=[],acc=[],meshes=[],nodes=[],scenes=[],mats=[],ms=[];let off=0
 const add=(b,target)=>{while(off%4){bufs.push(Buffer.alloc(1));off++}views.push({buffer:0,byteOffset:off,byteLength:b.length,...target?{target}:{}});bufs.push(b);off+=b.length;return views.length-1}
 for(let l=0;l<3;l++){const k=kit();draw(k,l);const mn=[9,9,9],mx=[-9,-9,-9],pr=[];let tris=0
  for(const [m,q] of Object.entries(k.P)){let mi=mats.indexOf(m);if(mi<0){mats.push(m);const M=MAT[m];mi=mats.length-1;ms.push({pbrMetallicRoughness:{baseColorFactor:[1,1,1,M.a??1],roughnessFactor:M.r??.8,metallicFactor:M.m||0},...M.g?{emissiveFactor:[1,1,1]}:{},...M.a?{alphaMode:'BLEND'}:{}})}
   const n=q.p.length/3,A=(arr,type,w,mm)=>{const f=Float32Array.from(arr);acc.push({bufferView:add(Buffer.from(f.buffer),34962),componentType:5126,count:f.length/w,type,...mm||{}});return acc.length-1};tris+=n/3;const lo=[9,9,9],hi=[-9,-9,-9];q.p.forEach((v,i)=>{lo[i%3]=Math.min(lo[i%3],v);hi[i%3]=Math.max(hi[i%3],v)});for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],lo[i]);mx[i]=Math.max(mx[i],hi[i])}
   pr.push({attributes:{POSITION:A(q.p,'VEC3',3,{min:lo,max:hi}),NORMAL:A(q.n,'VEC3',3),COLOR_0:A(q.c,'VEC3',3),TEXCOORD_0:A(Array.from({length:n*2},(_,i)=>UV[i%2]),'VEC2',2)},material:mi})}
  meshes.push({primitives:pr});nodes.push({mesh:l,name:'body',extras:{part:'body'}});scenes.push({name:'L'+l,nodes:[l],extras:{lod:l}});if(!l)man.push({id,title,scenes:[{scene:'L0',triangles:tris,min_m:mn,max_m:mx,anchors:{},parts:{}}]});DEF[id].n=[...(DEF[id].n||[]),tris]}
 const img=add(white),bin=Buffer.concat(bufs),pad=Buffer.alloc((4-bin.length%4)%4),J={asset:{version:'2.0'},scene:0,scenes,nodes,meshes,materials:ms,accessors:acc,bufferViews:views,buffers:[{byteLength:bin.length+pad.length}],images:[{bufferView:img,mimeType:'image/png'}]};let js=Buffer.from(JSON.stringify(J));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
 const H=Buffer.alloc(20);H.write('glTF');H.writeUInt32LE(2,4);H.writeUInt32LE(28+js.length+bin.length+pad.length,8);H.writeUInt32LE(js.length,12);H.writeUInt32LE(0x4E4F534A,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(bin.length+pad.length,0);h2.writeUInt32LE(0x004E4942,4)
 fs.writeFileSync(path.join(out,'models',id+'.glb'),Buffer.concat([H,js,h2,bin,pad]));console.log(id,title,DEF[id].n.join('/'))}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(man))
