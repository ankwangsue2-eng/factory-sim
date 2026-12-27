 // Four-sided lounge. Cut each shared room/core edge once, in the wall generator,
 // so that the collider, shadows, camera clipping and mesh follow the same opening.
 function trim19(a,dx,dz,w){
   const eq=(x,y)=>Math.abs(x-y)<.001;
   if(F.n==='B2'){
     if(eq(a[0],323.2)&&eq(a[1],-32.6)&&dz===1){
       w.segs=eq(w.u0,0)||w.u0<5?[[1.6,4.6,0,0]]:w.u1>21?[[19.6,26.6,0,0],[26.6,28.6,0,0]]:[];
       w.cuts=[];
     }
     if(eq(a[0],303.6)&&eq(a[1],-4)&&dx===1)w.segs=w.segs.filter(g=>g[0]<12);
   }else if(eq(a[0],270.5)&&eq(a[1],-13)&&dz===-1)w.segs=w.segs.filter(g=>g[0]>=10.59);
 }
 const fireWall19=(x,z)=>F.n!=='B2'&&Math.abs(x-270.6)<.01&&z<-14.3&&z>-23.59;
 function wall19(mx,mz,dx,dz,L,t,h,m,ext,w,fvg){
   const eq=(x,y)=>Math.abs(x-y)<.001;
   const esc=eq(L,15)&&eq(mz,-20.5)&&(eq(mx,325.5)||eq(mx,274.5));
   const lounge=F.n==='B2'&&[w.rA,w.rB].some(r=>REG[r]?.id==='B2-13');
   const east=lounge&&eq(mx,323.2)&&mz>=-31&&mz<=-6;
   const waist=lounge&&(eq(mx,303.6)||eq(mz,-32.6)||eq(mz,-4));
   if(!esc&&!east&&!waist)return false;
   const nx=-dz,nz=dx,h0=waist?.90:.105,h1=h-.072;
   const begin={};for(const a of ['glassA','fine','glow','fineG'])begin[a]=A[a].p.length/3;
   obox(mx,mz,dx,dz,L,t,0,.088,PAL.steel,{m,ext});
   if(waist){
     obox(mx,mz,dx,dz,L,t,.088,.752,PAL.walnut,{m,blk:false});
     obox(mx,mz,dx,dz,L,t,.84,.06,PAL.warm19,{m,blk:false,acc:A.glow});
   }else obox(mx,mz,dx,dz,L,t,.088,.017,PAL.steel,{m,blk:false});
   const hl=L*.5,pt=(u,y,v)=>V3(mx+dx*u+nx*v,y,mz+dz*u+nz*v);
   for(const s of [1,-1])face(A.glassA,[pt(-hl,h0,s*.006),pt(hl,h0,s*.006),pt(hl,h1,s*.006),pt(-hl,h1,s*.006)],[nx*s,0,nz*s],PAL.glass);
   const n=Math.ceil(L/1.5);
   for(let j=0;j<=n;j++){
     const u=(j/n-.5)*(L-.047);
     obox(mx+dx*u,mz+dz*u,dx,dz,.046,.06,h0,h1-h0,PAL.steel,{blk:false})
   }
   obox(mx,mz,dx,dz,L,t,h1,.072,PAL.steel,{m,blk:false});
   if(esc){
     obox(mx,mz,dx,dz,L,.245,F.h-.29,.29,'#8A8F96',{blk:false,top:PAL.steel});
     obox(mx,mz,dx,dz,L,.059,F.h-.313,.023,PAL.charcoal,{blk:false});
   }
   if(fvg)for(const k in begin)if(A[k].p.length/3>begin[k])FVR.push([k,begin[k],A[k].p.length/3,fvg.v]);
   return true;
 }
