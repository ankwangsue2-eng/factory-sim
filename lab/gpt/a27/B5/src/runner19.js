  {const ix=xa,iz=lz0+13.7;
   for(const [a,b] of [[lz0+1.37,iz-1.6],[iz+1.6,lz1-1.37]]){
     for(const s of [-1,1])flat(A.glow,xa+.98*s-.010,a,xa+.98*s+.010,b,.011,PAL.warm19);
     weave19(xa-.97,a,xa+.97,b,.011,PAL.runner19)
   }
   cyl(ix,iz,1.354,.068,.032,PAL.warm19,{acc:A.glow,blk:false,seg:16});

