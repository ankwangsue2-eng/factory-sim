/* AN'S | pictures for boards and screens that had none. One list for every floor.
   x,y = plan position of the face centre, z = its height above the floor, w = width in metres.
   The height always follows the picture (or its crop), so nothing is stretched. face = side the reader stands on. */
(function(g){
'use strict'
const PI=Math.PI,yaw={N:PI,E:PI/2,W:-PI/2,S:0}
const list={
 'B1':[1,2,3].map(i=>({file:'C'+i,x:42.05,y:-5.59+(i-1)*1.7,z:2.4,w:1.32,face:'E',body:.045,hang:3.6})),
 '10F':[{file:'A05',x:25.3,y:65.196,z:.965,w:.535,face:'S'},{file:'A05',x:54.7,y:65.196,z:.965,w:.535,face:'S'}],
 '14F':[{file:'A11',x:43.55,y:72,z:2.3,w:1.2,face:'W',body:.06,hang:3.6}],
 '15F':[0,1,2,3,4,5].map(i=>({file:'A12',x:8.992,y:69+(i%3-1)*1.232,z:i<3?2.187:1.397,w:1.205,h:.768,face:'E',crop:[i%3/3,(i/3|0)/2,1/3,1/2]})),
 '16F':[{file:'A07',x:22.2,y:62.262,z:1.13,w:.38,face:'S'}]
}
const api=g.Boards26={list,async install(B,key,h){
 const T=g.THREE,rows=list[key];if(!rows||B.boards26)return
 const files=[...new Set(rows.map(r=>r.file))],img={}
 await Promise.all(files.map(async f=>{const i=new Image();i.src='packs/boards26/'+f+'.webp?1';await i.decode();img[f]=i}))
 const root=new T.Group();root.name='게시판 26 · '+key;root.position.y=h;const trash=[]
 const tex={};for(const f of files){const t=new T.Texture(img[f]);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;tex[f]=new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.FrontSide});trash.push(t,tex[f])}
 const dark=new T.MeshBasicMaterial({color:0x1d2226}),metal=new T.MeshBasicMaterial({color:0x9aa3a6});trash.push(dark,metal)
 for(const r of rows){
  const i=img[r.file],[cx,cy,cw,ch]=r.crop||[0,0,1,1];let u=cx,v=cy,uw=cw,vh=ch
  const ratio=i.naturalWidth*cw/(i.naturalHeight*ch);let H=r.w/ratio
  if(r.h){H=r.h;const want=r.w/r.h;if(ratio>want){uw=cw*want/ratio;u+=(cw-uw)/2}else{vh=ch*ratio/want;v+=(ch-vh)/2}}
  const p=new T.PlaneGeometry(r.w,H),a=p.attributes.uv;for(let k=0;k<4;k++)a.setXY(k,u+a.getX(k)*uw,1-v-vh+a.getY(k)*vh)
  const m=new T.Mesh(p,tex[r.file]),o=new T.Group();o.position.set(r.x,r.z,-r.y);o.rotation.y=yaw[r.face];m.position.z=.004;o.add(m);trash.push(p)
  if(r.body){
   const b=(w,h,d,x,y,z,mt)=>{const q=new T.BoxGeometry(w,h,d);trash.push(q);const k=new T.Mesh(q,mt);k.position.set(x,y,z);o.add(k)}
   b(r.w+.05,H+.05,r.body,0,0,-r.body/2,dark)
   if(r.hang)for(const s of [-1,1])b(.025,r.hang-r.z-H/2,.025,s*r.w*.32,(r.hang-r.z+H/2)/2,-r.body/2,metal)
  }
  root.add(o)
 }
 (key==='B1'?g.Unit21.scene:B.C.groups.slice).add(root);if(key==='B1')root.position.y=.022;B.boards26=root
 const drop=B.dispose;B.dispose=function(...a){root.removeFromParent();for(const t of trash)t.dispose();delete this.boards26;return drop.apply(this,a)}
}}
})(typeof window==='undefined'?globalThis:window)
