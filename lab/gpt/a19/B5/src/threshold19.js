function threshold19(H,d,lob,dx,dz,ix,iz){
 const {F,A,PAL,paintQ,obox,LABELS}=H;
 const B=lob.id==='B2-14', w=B?d.w:d.w+.4, depth=B?1.15:1.2;
 const x=d.p[0]+ix*(.12+depth/2),z=d.p[1]+iz*(.12+depth/2);
 const mats=MATS[F.n]||(MATS[F.n]=[]);
 mats.push({id:d.a+'↔'+d.b,p:d.p,c:[x,z],w,ok:true});
 paintQ(x,z,dx,dz,w,depth,.012,PAL.steel);
 paintQ(x,z,dx,dz,w-.05,depth-.05,.013,B?'#4A4F55':PAL.runner19);
 if(!B)return;
 const sx=d.p[0]+ix*.2,sz=d.p[1]+iz*.2;
 obox(sx,sz,dx,dz,d.w+.4,.35,F.h-.4,.4,'#8A8F96',{blk:false});
 obox(sx,sz,dx,dz,d.w+.39,.052,F.h-.415,.015,PAL.charcoal,{blk:false});
 if(d.w<2)return;
 // Recessed guidance route to the EV hall, with a branch at the eastern threshold.
 const route=(x,z,ux,uz,len)=>{
   paintQ(x,z,ux,uz,len,.30,.014,'#DBAC16');
   for(const v of [-.1,-.033,.033,.1])paintQ(x-uz*v,z+ux*v,ux,uz,len,.029,.016,'#F2C200')
 };
 const dots=(x,z)=>{
   paintQ(x,z,1,0,.3,.3,.014,'#DBAC16');
   for(let u=-.1;u<.11;u+=.0667)for(let v=-.1;v<.11;v+=.0667)paintQ(x+u,z+v,1,0,.033,.033,.016,'#F2C200')
 };
 route(315.6,-44.16,0,1,2.58);dots(315.6,-45.6);
 route(314,-45.6,1,0,2.90);dots(312.4,-45.6);route(312.4,-46.675,0,1,1.85);
 route(315.6,-46.1,0,1,.70);dots(315.6,-46.6);route(315.84,-46.6,1,0,.18);
 obox(309.8,-41.77,1,0,2.4,.25,.88,1.33,PAL.steel,{blk:false});
 obox(309.8,-41.9,1,0,2.34,.012,.91,1.27,'#BA8F33',{blk:false});
 LABELS.push({t:'B2 · B',x:309.8,y:1.55,z:-41.914,w:1.58,h:.35,nx:0,nz:-1,kind:'wall',fg:PAL.ivory});
}
