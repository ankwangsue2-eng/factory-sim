// Fixed glyph size on a desktop atlas or smaller mobile pages.
// Geometry follows dept.js: expand, labelMesh, orientLabels. Exact UV width is
// important. A glyph's transparent padding is wider than its advance.
const b5Print = (() => {
 const AW=boot.mobile?2048:4096,AH=boot.mobile?1024:2048,SW=512,SH=128,slots=new Map(),same=[],byDoor=new Map()
 const pages=[],materials=[]
 let paper,leaves,nextX=0,nextY=0,alt=false,debug=false,debugSkipped=0
 function addPage(){
   const ctx=canvas(AW,AH)
   pages.push(ctx)
   const map=new T.CanvasTexture(ctx.canvas)
   map.encoding=T.sRGBEncoding;map.anisotropy=boot.mobile?4:8;map.minFilter=T.LinearMipmapLinearFilter
   materials.push(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,
     polygonOffset:true,polygonOffsetUnits:-4,toneMapped:false}))
   nextX=nextY=0
 }
 const xyz=new T.Vector3()
 let refreshed=false
 function tile(t,bg,fg,weight) {
   const key=JSON.stringify([t,bg,fg,weight])
   if(slots.has(key))return slots.get(key)
   const narrow=t[0]==='@'||([...t].length<=2&&!bg), w=narrow?160:SW
   if(nextX+w>AW){nextX=0;nextY+=SH}
   if(nextY+SH>AH)addPage()
   const x=nextX,y=nextY,page=pages.length-1,g=pages[page];nextX+=w
   g.save()
   if(bg){
     g.fillStyle=bg
     g.beginPath()
     if(g.roundRect)g.roundRect(x+4,y+4,w-8,SH-8,18)
     else g.rect(x+4,y+4,w-8,SH-8)
     g.fill()
   }
   g.fillStyle=g.strokeStyle=fg
   if(t[0]==='@'){
     // The actual pictograms in dept.js, drawn at the centre of the 160×128 slot.
     g.translate(x+w/2,y+SH/2);g.scale(2,2);g.lineCap='round';g.lineJoin='round'
     const disc=(a,b,r)=>{g.beginPath();g.arc(a,b,r,0,2*Math.PI);g.fill()}
     const stroke=(width,...p)=>{g.lineWidth=width;g.beginPath();for(const q of p)g.lineTo(...q);g.stroke()}
     switch(t){
       case '@wheel':
         g.lineWidth=5;g.beginPath();g.arc(-2,10,15,0,Math.PI*2);g.stroke()
         disc(-6,-24,5);stroke(6,[-7,-15],[-5,2],[12,2],[18,20]);stroke(6,[-6,-8],[8,-8]);break
       case '@ev':
         g.beginPath()
         if(g.roundRect)g.roundRect(-14,-26,28,40,5)
         else g.rect(-14,-26,28,40)
         g.fill();g.globalCompositeOperation='destination-out';g.beginPath()
         for(const q of [[3,-20],[-8,-2],[0,-2],[-4,12],[9,-6],[1,-6]])g.lineTo(...q)
         g.fill();g.globalCompositeOperation='source-over'
         g.font='700 15px Pretendard,sans-serif';g.textAlign='center';g.fillText('EV',0,30);break
       case '@man':disc(0,-21,6);g.fillRect(-9,-13,18,18);g.fillRect(-8,5,7,23);g.fillRect(1,5,7,23);break
       case '@woman':disc(0,-21,6);g.beginPath()
         for(const q of [[-6,-13],[6,-13],[13,10],[-13,10]])g.lineTo(...q)
         g.fill();g.fillRect(-7,10,5,18);g.fillRect(2,10,5,18);break
       // dept.js pict('@noentry'), used once by each B4/B3 descending ramp.
       case '@noentry':disc(0,0,28);g.fillStyle='#ffffff';g.fillRect(-20,-6,40,12);break
       case '@run':disc(4,-24,6)
         stroke(6,[0,-14],[-6,6],[6,16],[2,30]);stroke(6,[-6,6],[-18,24])
         stroke(6,[-1,-10],[14,-2]);stroke(6,[-1,-10],[-16,-6]);break
       default:throw Error('미등록 그림 '+t)
     }
   }else{
     let px=narrow?104:68
     do{
       g.font=weight+' '+px+'px Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif'
       if(g.measureText(t).width<=w-24||px<=20)break
       px-=2
     }while(true)
     g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+w/2,y+SH/2+4)
   }
   g.restore()
   const slot={x,y,w,t,fg,bg,weight,page}
   slots.set(key,slot)
   return slot
 }
 function face(e) {
   const l=e.kind==='wall', a=e.rot||0
   return l?[[e.nz,0,-e.nx],[0,1,0]]:[[Math.cos(a),0,-Math.sin(a)],[-Math.sin(a),0,-Math.cos(a)]]
 }
 const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
 function glyphs(e){
   if(!e.g)return [{t:e.t,w:e.w,h:e.w/4,off:0,cut:0}]
   const h=e.h,adv=e.adv||h*.62
   if(e.t[0]==='@')return [{t:e.t,w:h*1.28,h,off:0,cut:72}]
   const chars=[...e.t]
   return chars.map((t,i)=>({t,w:h*1.04,h,off:(i-(chars.length-1)/2)*adv,cut:61})).filter(g=>g.t!==' ')
 }
 function sheet(entries,scene,name){
   const data=[],uv=[],index=[],quads=[]
   for(const e of entries){
     const [r,u]=face(e),anchor=[e.x,e.y,e.z]
     e.first=data.length/3
     const bg=e.dbg?(e.bg?e.bg+'e6':'rgba(20,24,28,.72)'):e.bg||null
     const weight=e.g&&e.t===LEVEL?700:!e.g&&e.w<=.56&&!e.dbg?500:600
     for(const g of glyphs(e)){
       const k=data.length/3,s=tile(g.t,bg,e.fg||'#fff',weight)
       const hw=g.cut||s.w/2,c=s.x+s.w/2
       for(const [a,b] of corners){
         for(let j=0;j<3;j++)data.push(anchor[j]+r[j]*(g.off+a*g.w)+u[j]*(b*g.h))
         uv.push((c+a*2*hw)/AW,1-(s.y+SH*(.5-b))/AH)
       }
       quads.push({k,g,s,id:e.i})
       index.push(k,k+1,k+2,k,k+2,k+3)
     }
     e.count=data.length/3-e.first
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
   const m=new T.Mesh(geo,materials);m.name=name;m.renderOrder=3;m.frustumCulled=false
   m.userData={entries}
   scene.add(m)
   const output={m,geo,entries,quads,pos:geo.attributes.position,initial:new Float32Array(data)}
   group(output,quads.map(q=>q.k))
   return output
 }
 function group({geo,quads},visible){
   // Regroup only the indices. Moving leaf vertices, UVs and source
   // references all stay at their original offsets.
   const buckets=pages.map(()=>[]),index=geo.index.array
   for(const k of visible)buckets[quads[k/4].s.page].push(k)
   geo.clearGroups()
   let n=0
   for(const [page,ids] of buckets.entries()){
     const start=n
     for(const k of ids){
       index[n++]=k;index[n++]=k+1;index[n++]=k+2;index[n++]=k;index[n++]=k+2;index[n++]=k+3
     }
     if(n>start)geo.addGroup(start,n-start,page)
   }
   geo.setDrawRange(0,n);geo.index.needsUpdate=true
 }
 function build(list){
   addPage()
   const used=new Map(),fixed=[],moving=[]
   list.forEach((L,i)=>{
     const e={...L,i,state:0}
     if(e.kind==='wall'&&(e.t==='방화문'||e.h===.27&&/^@(man|woman)$/.test(e.t))){
       const d=SPEC.doors.find(d=>d.type===(e.t==='방화문'?'fire':'wc')&&Math.hypot(e.x-d.x,e.z-d.z)<.09)
       if(!d)throw Error('문짝 라벨 위치 오류 #'+i)
       const k=d.x+'/'+d.z
       if(!byDoor.has(k))byDoor.set(k,[])
       byDoor.get(k).push(e)
       moving.push(e);return
     }
     if(e.kind==='wall'&&(e.y===2.4&&e.h===.22||e.y===2.76&&e.h===.12)){
       const key=[e.x,e.y,e.z,e.nx,e.nz].join('|')
       const prev=used.get(key)
       if(prev){
         if(prev.state)throw Error('기둥 번호 3중 중복 #'+i)
         prev.state=1;e.state=2;same.push([prev.i,e.i])
       }else used.set(key,e)
     }
     fixed.push(e)
   })
   paper=sheet(fixed,S,LEVEL+'.print');leaves=sheet(moving,D,LEVEL+'.leafPrint')
   leaves.pos.setUsage(T.DynamicDrawUsage);paper.geo.index.setUsage(T.DynamicDrawUsage)
   boot.stats.atlas=pages.map(p=>[p.canvas.width,p.canvas.height])
   return paper.m
 }
 function updateDoor(x,z,world){
   if(!leaves)return
   const entries=byDoor.get(x+'/'+z)
   if(!entries)return
   for(const e of entries){
     e.world=world
     for(let k=e.first;k<e.first+e.count;k++){
       xyz.fromArray(leaves.initial,k*3).applyMatrix4(world)
       leaves.pos.setXYZ(k,xyz.x,xyz.y,xyz.z)
     }
   }
   leaves.pos.needsUpdate=true
 }
 function refresh(){
   // The debug records are horizontal room markers, as in dept.js. Keep them in
   // a separate viewing mode and suppress colliding captions only for this zoom.
   if(!paper)return
   const pixels=innerHeight/size,boxes=[],right=cam.matrixWorld.elements
   debugSkipped=0
   for(const sheet of [paper,leaves]){
     const {entries,pos}=sheet,visible=[]
     for(const e of entries){
       if(e.state&&e.state!==(alt?2:1))continue
       const height=e.h||e.w/4
       if(e.dbg){
         if(!debug)continue
         const p=xyz.set(e.x,e.y,e.z).project(cam)
         const x=p.x*innerWidth/2,y=p.y*innerHeight/2
         const w=e.w*pixels/2,h=height*pixels/2*Math.abs(right[9])
         if(boxes.some(b=>Math.abs(b.x-x)<b.w+w+2&&Math.abs(b.y-y)<b.h+h+2)){
           debugSkipped++;continue
         }
         boxes.push({x,y,w,h})
         for(let j=0;j<4;j++){
           const [a,b]=corners[j]
           pos.setXYZ(e.first+j,e.x+right[0]*a*e.w+right[2]*b*height,e.y,e.z+right[2]*a*e.w-right[0]*b*height)
         }
       }else if(height*pixels<6)continue
       for(let k=e.first;k<e.first+e.count;k+=4)visible.push(k)
     }
     group(sheet,visible)
   }
   if(debug)paper.pos.needsUpdate=true
   refreshed=true
 }
 function inkBounds(s){
   if(s.ink)return s.ink
   const a=pages[s.page].getImageData(s.x,s.y,s.w,SH).data
   let l=s.w,r=0,b=0,t=SH
   for(let y=0;y<SH;y++)for(let x=0;x<s.w;x++)if(a[(y*s.w+x)*4+3]>16){
     if(x<l)l=x;if(x+1>r)r=x+1;if(y<t)t=y;if(y+1>b)b=y+1
   }
   return s.ink=[l-s.w/2,r-s.w/2,.5-b/SH,.5-t/SH]
 }
 function audit(){
   const errors=[],seen=new Set(),fields=PRINT.labels,rects=[],normal={wall:0,sign:0,paint:0}
   let maxError=0,extra=0,quadCount=0,liveError=0
   for(const sheet of [paper,leaves]){
     const {initial,entries,quads,geo}=sheet
     if(!sheet.m.parent)errors.push('텍스트 레이어 누락 '+sheet.m.name)
     if(initial.length!==quads.length*12||geo.attributes.uv.count!==quads.length*4||
       geo.attributes.position.count!==quads.length*4||geo.index.count!==quads.length*6)errors.push('텍스트 정점 수')
     const uv=geo.attributes.uv.array,live=geo.attributes.position.array
     let total=0
     for(const {start,count,materialIndex} of geo.groups){
       if(start!==total||count%6||sheet.m.material[materialIndex]?.map?.image!==pages[materialIndex]?.canvas)
          errors.push('아틀라스 페이지 '+materialIndex)
       for(let i=start;i<start+count;i+=6)if(quads[geo.index.getX(i)/4]?.s.page!==materialIndex)errors.push('글자 페이지 '+i)
       total+=count
     }
     if(total!==geo.drawRange.count)errors.push('글자 페이지 수량')
     const visible=new Set()
     if(refreshed){
       for(let i=0;i<geo.drawRange.count;i+=6){
         const base=geo.index.getX(i)
         if(visible.has(base)||base%4!==0||base>=initial.length/3||
           [0,1,2,0,2,3].some((v,j)=>geo.index.getX(i+j)!==base+v))errors.push('문자 삼각형 인덱스 '+base)
         visible.add(base)
       }
     }
     for(const e of entries){
       const L=fields[e.i]
       if(!L||seen.has(e.i)||L.t!==e.t){errors.push('명세 외 글자 #'+e.i);extra++;continue}
       seen.add(e.i);normal[L.kind]++
       if(Object.keys(L).some(k=>L[k]!==e[k]))errors.push('문자 속성 #'+e.i)
       const [U,V]=face(L),G=glyphs(L),o=[L.x,L.y,L.z]
       if(G.length*4!==e.count)errors.push('글자 수 #'+e.i)
       if(refreshed&&!L.dbg){
         const draw=(L.h||L.w/4)*innerHeight/size>=6&&(!e.state||e.state===(alt?2:1))
         for(let k=e.first;k<e.first+e.count;k+=4)if(visible.has(k)!==draw)errors.push('표시 상태 #'+e.i)
       }
       let lo=Infinity,hi=-Infinity,bt=Infinity,tp=-Infinity
       for(const [a,g] of G.entries()){
         const k=e.first+4*a,q=quads[k/4]
         quadCount++
         if(q.id!==e.i||q.s.t!==g.t||q.s.fg!==(L.fg||'#fff'))errors.push('아틀라스 글자 #'+e.i)
         const s=q.s,hw=g.cut||s.w/2
         for(const [j,[u,v]] of corners.entries()){
           if(!L.dbg){
             xyz.fromArray(initial,(k+j)*3)
             if(e.world)xyz.applyMatrix4(e.world)
             const at=(k+j)*3
             const diff=Math.max(Math.abs(live[at]-xyz.x),Math.abs(live[at+1]-xyz.y),Math.abs(live[at+2]-xyz.z))
             liveError=Math.max(liveError,diff)
             if(!Number.isFinite(diff)||diff>.00003)errors.push('실제 정점 #'+e.i)
           }
           for(let i=0;i<3;i++){
             const want=o[i]+U[i]*(g.off+u*g.w)+V[i]*g.h*v
             const delta=Math.abs(initial[(k+j)*3+i]-want)
             if(!Number.isFinite(delta)||delta>.00003)errors.push('렌더 좌표 #'+e.i)
             maxError=Math.max(maxError,delta)
           }
           if(Math.abs(uv[2*(k+j)]*AW-(s.x+s.w/2+u*2*hw))>.01||
              Math.abs((1-uv[2*(k+j)+1])*AH-(s.y+SH*(.5-v)))>.01)errors.push('아틀라스 좌표 #'+e.i)
         }
         const [x0,x1,y0,y1]=inkBounds(s)
         if(x0>=x1||y0>=y1)errors.push('글자 픽셀 누락 #'+e.i)
         lo=Math.min(lo,g.off+Math.max(-hw,x0)*g.w/(2*hw));hi=Math.max(hi,g.off+Math.min(hw,x1)*g.w/(2*hw))
         bt=Math.min(bt,g.h*y0);tp=Math.max(tp,g.h*y1)
       }
       if(!L.dbg)rects.push({e,U,V,x:L.x+U[0]*(lo+hi)/2+V[0]*(bt+tp)/2,
         y:L.y+V[1]*(bt+tp)/2,z:L.z+U[2]*(lo+hi)/2+V[2]*(bt+tp)/2,w:(hi-lo)/2,h:(tp-bt)/2})
     }
   }
   for(let i=0;i<fields.length;i++)if(!seen.has(i))errors.push('문자 누락 #'+i)
   let overlaps=[]
   const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
   const extent=(a,u)=>Math.abs(dot(a.U,u))*a.w+Math.abs(dot(a.V,u))*a.h
   for(let i=0;i<rects.length;i++){
     const a=rects[i]
     for(let j=0;j<i;j++){
       const b=rects[j]
       if(a.e.kind!==b.e.kind||a.e.state&&b.e.state&&a.e.state!==b.e.state)continue
       const x=a.x-b.x,y=a.y-b.y,z=a.z-b.z
       if(Math.abs(x)>5||Math.abs(z)>5||Math.abs(y)>2)continue
       if(a.e.kind==='wall'){
         if(Math.abs(a.e.nx-b.e.nx)>.0001||Math.abs(a.e.nz-b.e.nz)>.0001||
            Math.abs(a.e.nx*x+a.e.nz*z)>.005)continue
       }else if(Math.abs(y)>.005)continue
       if([a.U,a.V,b.U,b.V].every(u=>Math.abs(dot([x,y,z],u))<extent(a,u)+extent(b,u)-.0001))overlaps.push([a.e.i,b.e.i])
     }
   }
   if(overlaps.length)errors.push('글씨 중첩 '+JSON.stringify(overlaps))
   if(same.length!==144||Object.keys(normal).some(k=>normal[k]!==floorInkSpec[k]))errors.push('문자 종류별 개수')
   const noEntrySymbols=fields.filter(e=>e.t==='@noentry').length
   if(noEntrySymbols!==(LEVEL==='B5'?0:1))errors.push('램프 진입금지 기호')
   const samples=[0,9,47,625,633,fields.findIndex(e=>e.kind==='paint'&&/^B[2-5]$/.test(e.t)),
     fields.findIndex(e=>e.t==='@noentry')<0?1107:fields.findIndex(e=>e.t==='@noentry'),fields.length-1].map(i=>{
     for(const s of [paper,leaves]){
       const e=s.entries.find(e=>e.i===i)
       if(e)return {i,t:e.t,mesh:s.m.name,first:e.first,count:e.count,xyz:[...s.initial.slice(e.first*3,e.first*3+12)]}
     }
   })
   return {errors,counts:normal,records:seen.size,extra,missing:fields.length-seen.size,atlasSlots:slots.size,
      glyphQuads:quadCount,maxVertexErrorM:maxError,maxLiveErrorM:liveError,doorLabels:leaves.entries.length,
      alternatePairs:same,overlaps,noEntrySymbols,debugSkipped,samples}
 }
 return {build,refresh,updateDoor,audit,
   alternate:b=>{alt=!!b;dirty=true},debug:b=>{debug=!!b;dirty=true}}
})()
function buildSigns(list){return b5Print.build(list)}
function setAlternate(b){b5Print.alternate(b)}
function setDebugLabels(b){b5Print.debug(b)}
function updateSigns(){b5Print.refresh()}
function updateDoorPrint(x,z,world){b5Print.updateDoor(x,z,world)}
function signAudit(){return b5Print.audit()}
