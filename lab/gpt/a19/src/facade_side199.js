// Keep the 3 m clear width in each 4.2 m structural opening. The side pockets
// receive three 513 mm overlapping, independently tracked
// sliding leaves. No leaf enters the next display, even at full opening.
const slider199=(()=>{
 const skin=Acc(),glass=Acc(),gates=[]
 function gate({m,w},FY){
  // Add 40 mm at each side for the smaller chord on the inside track.
  const center=ringAt(m),id=center[0]<40?12:13,span=(w+.08)/6
  const layers=[]
  function paint(R,G,open){
   for(const side of [-1,1])for(let i=0;i<3;i++){
    const s=m+side*((i+.5)*span+(3-i)*span*open)
    const l=s-span/2,r=s+span/2,d=.265+(2-i)*.065,h=FY+DOOR_DH
    glassPane(G,l+.019,r-.019,d,FY+.06,h-.02)
    const frame='#403C36'
    for(const t of [l+.01,r-.01])sbox(R,t-.009,t+.009,d-.014,d+.014,FY+.015,h,frame)
    sbox(R,l,r,d-.014,d+.014,FY+.015,FY+.10,frame)
    sbox(R,l,r,d-.014,d+.014,h-.044,h,frame)
    sbox(R,l+.028,r-.028,d-.009,d-.004,FY+1.36,FY+1.42,'#e8e2d6')
   }
  }
  const a=skin.p.length,b=glass.p.length,os=Acc(),og=Acc()
  paint(skin,glass,0);paint(os,og,1)
  for(const [pool,offset,open] of [[skin,a,os],[glass,b,og]]){
   const base=pool.p.slice(offset)
   layers.push({pool,offset,base,off:open.p.map((x,i)=>x-base[i])})
  }
  let last=0
  gates.push({id,center,width:w,get amount(){return last},
   setOpen(value){
    const u=Math.min(1,Math.max(0,Number(value)||0))
    if(u===last)return
    last=u
    for(const {pool,offset,base,off} of layers){
     const p=pool.mesh.geometry.attributes.position
     for(let i=0;i<base.length;i++)p.array[i+offset]=base[i]+u*off[i]
     p.needsUpdate=true
    }
   }})
 }
 function install(){
  for(const [pool,material,title] of [[skin,FMAT.box,'자동문 틀'],[glass,FMAT.glass,'자동문 유리']]){
   const m=pool.mesh=new T.Mesh(toGeo(pool),material)
   m.name='측문 12·13 · '+title
   window.Show18.addMoving(m)
  }
  window.Show18.sideDoors=gates
 }
 return {gate,install,glass}
})()


// R19.9. Guests pass a single sliding set at the street edge. The old
// vestibule, the second set of leaves and the fake lit back wall are absent.
function doorGlass(B,Lp,Gl,Dr,D){
 trace.glassDoors++;
 const {s0,s1,m,w,top}=D,FY=DOOR_FY;
 const front='#3b3833',gold='#B89B6A';
 for(const end of [s0,s1]){
  const inward=end===s0?1:-1;
  sbox(B,end,end+inward*.10,-.015,.12,FY,top,front);
  sbox(B,end,end+inward*.02,.12,.325,FY,top,'#E9E1D2');
  sbox(B,end+inward*.04,end+inward*.053,-.026,-.016,FY+.04,top-.1,gold);
 }
 sbox(B,s0,s1,0,.08,top-.12,top,front);
 sbox(B,s0,s1,0,.01,top-.16,top-.12,gold);
 doorSetIn(B,Gl,.2,m,w+.08,s0+.02,s1-.02,FY,top);
 sbox(B,s0+.075,s1-.075,.26,.43,FY+DOOR_DH,top-.012,front);
 slider199.gate(D,FY);
 sill199(B,D,.43,2.0);
}
// A flush, inset transition between the pavement datum and the indoor slab.
// Work along the wall normal at the center; never intrude into a display.
function sill199(B,D,start,end){
 const FY=DOOR_FY,{m,w,s0,s1}=D;
 const left=m-w/2,right=m+w/2;
 const n=8;
 for(let i=0;i<n;i++){
  let a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n;
  sbox(B,a,b,0,start,-.009,FY,'#D3CABC');
  let l=left+w*i/n,r=left+w*(i+1)/n;
  const p=dP(l,start,FY),q=dP(r,start,FY),u=dP(r,end,.018),v=dP(l,end,.018);
  f4(B,p,q,u,v,VC(D.k==='g'?'#DCD5CA':'#9F958A'));
  if(i===0||i===n-1){
   const a=i===0?p:q,b=i===0?v:u;
   f4(B,a,b,[b[0],-.005,b[2]],[a[0],-.005,a[2]],VC('#877D72'));
  }
 }
}

