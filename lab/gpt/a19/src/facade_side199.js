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
 // The sidewalk runs below this entrance in street mode. Extend stone
 // across the sill and 3.4 m into the shop so grass never shows through.
 for(let i=0;i<7;i++){
  const u=s0+i*(s1-s0)/7,v=s0+(i+1)*(s1-s0)/7
  sbox(B,u,v,.13,3.40,FY-.21,FY+.008,i%2?'#DAD1BF':'#E2D9C8')
 }
 for(const end of [s0,s1]){
   sbox(B,end-.038,end+.038,.43,1.07,FY+.013,top-.09,'#D7C8B4')
   sbox(B,end-.044,end+.044,.66,.69,FY+.013,top-.09,gold)
 }
 sbox(B,s0,s1,.43,1.07,top-.09,top-.04,'#554632')
 sbox(B,s0+.24,s1-.24,.84,.91,top-.11,top-.09,'#FFDF9A')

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
 
}
