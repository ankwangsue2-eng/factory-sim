window.Case19=(()=>{
 const groups=new Map(), labels={5:'paleyne',6:'HALVIQUE',7:'ONYVÈRE',8:'FERNOLÉ',9:'QUIVELLE',10:'TALVÉO'}
 // 15 originals on a single sheet. All lettering is attached to the back
 // panel and its service leaf, not to the street glass.
 const designs=[
  ['#21364B','#AAD1CB','MARINE'],['#823F38','#E5BC7E','SAFFRON'],
  ['#154D47','#A7D2AC','VERDURE'],['#353A4F','#C8D4EB','MINUIT'],
  ['#88463D','#F6B893','CORAIL'],['#633A5E','#E6AEC9','IRIS'],
  ['#171D2F','#E5BF7A','AMBRE'],['#854A58','#FFD5C6','PÉTALE'],
  ['#CFB787','#382624','CAMEL'],['#71442C','#F7DBA2','SOLEIL'],
  ['#537283','#DEEEEB','AZUR'],['#E8B89D','#643A2D','SANTAL'],
  ['#872C40','#F5C991','GRENAT'],['#372B30','#D6B789','NOCTURNE'],
  ['#33665D','#DBD5A3','HERBIER']]
 let sheet,texture
 function start(i,b,wall,w,inset,lengths){
  if(!sheet){
   sheet=document.createElement('canvas');sheet.dataset.art='window1911';sheet.width=2048;sheet.height=1792
   texture=new T.CanvasTexture(sheet);texture.encoding=T.sRGBEncoding;texture.anisotropy=4
  }
  const [bg,fg,title]=designs[i],label=labels[b.store],gx=(i%4)*512,gy=Math.floor(i/4)*448
  b.campaign1911={label,title,bg,fg}
  const ctx=sheet.getContext('2d')
  ctx.save();ctx.translate(gx,gy);ctx.beginPath();ctx.rect(0,0,512,448);ctx.clip()
  const grad=ctx.createLinearGradient(0,0,512,448)
  grad.addColorStop(0,bg);grad.addColorStop(.88,bg);grad.addColorStop(1,fg)
  ctx.fillStyle=grad;ctx.fillRect(0,0,512,448);ctx.strokeStyle=fg;ctx.fillStyle=fg
  ctx.lineWidth=2;ctx.strokeRect(10,10,492,428);ctx.globalAlpha=.56
  ctx.save();ctx.translate(i%2?114:398,330);ctx.rotate((i+.5)*.37)
  // Art deco fans, botanical petals, or orbital jewellery.
  const count=8+i%5
  for(let n=0;n<count;n++){
    ctx.beginPath()
    if(i%3===0){ctx.moveTo(0,0);ctx.lineTo(35,130);ctx.lineTo(0,162);ctx.lineTo(-35,130);ctx.closePath()}
    if(i%3===1){ctx.moveTo(0,0);ctx.bezierCurveTo(87,85,3,177,0,184);ctx.bezierCurveTo(-42,131,-27,53,0,0)}
    if(i%3===2)ctx.ellipse(24,0,130,47,0,0,2*Math.PI)
    ctx.stroke();ctx.rotate(2*Math.PI/count)
  }
  ctx.restore();ctx.globalAlpha=1;ctx.textAlign='center'
  ctx.font='500 18px sans-serif';ctx.fillText('A N ’ S     /     0 1',256,53)
  ctx.font='bold 62px Georgia,serif';ctx.fillText(label,256,140,444)
  ctx.font='400 23px Georgia,serif';ctx.fillText([...title].join(' '),256,189,310)
  ctx.fillRect(189,208,134,2);ctx.restore();texture.needsUpdate=true
  const tex={name:'window1911',texture,x:(gx+1)/2048,y:1-(gy+447)/1792,w:510/2048,h:446/1792}
  let a=groups.get(tex.name)
  if(!a)groups.set(tex.name,a={tex:tex.texture,p:[],uv:[]})
  let u=0
  b.r19=[]
  for(let j=0;j<lengths.length;j++){
   const [x,y]=wall[j],[X,Y]=wall[j+1],L=lengths[j],dx=(X-x)/L,dy=(Y-y)/L
   const l=Math.max(inset-u,0),h=Math.min(w-inset-u,L)
   if(h>l+.0001){
    for(let band=0;band<2;band++){
     let bottom=band?2.4:1.5,top=band?4.3:2.4
     const leaf=!band&&j===b.door.slot,offset=leaf?.014:.032
     let k=a.p.length
     for(let [t,z] of [[l,bottom],[h,bottom],[h,top],[l,bottom],[h,top],[l,top]]){
      a.p.push(x+t*dx+dy*offset,z,-y-t*dy+dx*offset)
      a.uv.push(tex.x+(t+u-inset)/(w-2*inset)*tex.w,tex.y+(z-1.5)/2.8*tex.h)
     }
     b.r19.push({leaf,a,k})
    }
   }
   u+=L
  }
 }
 function attach(live){
  for(let a of groups.values()){
   const g=new T.BufferGeometry()
   a.pos=new T.Float32BufferAttribute(a.p,3).setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',a.pos);g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:a.tex,side:T.FrontSide,toneMapped:false}))
   m.name='R19 · 쇼윈도 캠페인';m.frustumCulled=false;live.add(m)
  }
 }
 function move(b,angle,scale,x,y){
  if(!b.r19)return
  const sn=Math.sin(b.door.angle),cs=Math.cos(b.door.angle)
  for(let {k,a,leaf} of b.r19){
   for(let j=k;j<k+18;j+=3){
    let X=a.p[j],H=1.2+(a.p[j+1]-1.2)*scale,Z=a.p[j+2]
    if(leaf){
      let d=(.40*b.door.side-((X-x)*cs-(Z+y)*sn))*angle
      a.pos.setXYZ(j/3,X+d*cs,H,Z-d*sn)
     }
    else a.pos.setXYZ(j/3,X,H,Z)
   }
   a.pos.needsUpdate=true
  }
 }
 return {start,attach,move}
})()
