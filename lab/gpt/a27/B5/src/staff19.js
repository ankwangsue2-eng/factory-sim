// 02_안1. A clear passage through the middle links the card door to the supply room.
function staffRoom19(H){
 const {F,A,obox,cyl,PAL,paintQ,stamp}=H;
 const wood='#9B7858', ash='#D4BDA1', ink='#383D40', iron='#617078', linen='#D5C1A1';
 const block=(x,z,w,d,y,h,c,o={})=>obox(x,z,1,0,w,d,y,h,c,{blk:false,...o});
 function base(x,z,w,d,y,h,c){
   stamp(x,z,1,0,w/2,d/2,0);
   block(x,z,w,d,y,h,c,{blk:true})
 }
 function cushion(x,z,w,d,c){
   base(x,z,w-.04,d-.04,.09,.22,ink);
   const n=w>1?3:1, len=(w-.18)/n;
   for(let i=0;i<n;i++){
     const u=x+len*(i-(n-1)/2);
     block(u,z-.08,len-.018,d-.18,.31,.155,c);
     block(u,z+d/2-.095,len-.018,.19,.32,.51,c);
   }
   for(const side of [-1,1])block(x+side*(w/2-.055),z,.108,d,.23,.436,c)
 }
 function table(x,z,w,d,y){
   base(x,z,w,d,y-.055,.055,ash);
   for(const i of [-1,1])for(const j of [-1,1])block(x+i*(w/2-.075),z+j*(d/2-.075),.046,.046,0,y-.055,wood);
 }
 cushion(265.5,-17.58,2,.76,'#657480');
 cushion(264.69,-19.71,.76,.89,'#875455');
 table(265.91,-19.18,.8,.5,.425);
 table(266.05,-25.4,1.2,.8,.735);
 for(const i of [-1,1])for(const j of [-1,1]){
   const x=266.05+i*.30,z=-25.4+j*.685;
   base(x,z,.32,.32,.39,.042,wood);
   cyl(x,z,.204,.432,.061,'#B68F63',{seg:10,blk:false});
   for(const u of [-.12,.12])for(const v of [-.12,.12])block(x+u,z+v,.032,.032,0,.39,ink)
 }
 paintQ(264.73,-22.5,1,0,1,1.5,.012,'#4A4F55');
 // Shoe bench, eight lockers (two tiers), inset vents and lock pulls.
 base(268.33,-15.8,.36,1.6,.03,.33,wood);
 block(268.33,-15.8,.39,1.61,.36,.055,linen);
 base(270.21,-18.48,.415,1.8,0,1.83,iron);
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
   const z=-17.805-col*.45,y=.063+row*.88;
   block(269.99,z,.03,.43,y,.861,'#A2ACA7');
   block(269.966,z-.152,.025,.031,y+.35,.117,ink);
   for(let k=0;k<3;k++)block(269.973,z,.006,.21,y+.685+k*.035,.012,iron)
 }
 // Wall-mounted charging station; the green indicators face the room.
 base(264.355,-20.72,.29,.86,0,.885,wood);
 block(264.355,-20.72,.302,.87,.885,.05,ash);
 for(let n=0;n<4;n++){
   const z=-20.4-.21*n;
   block(264.5,z,.02,.167,.52,.268,ink);
   block(264.512,z,.008,.059,.726,.019,'#96DAA5',{acc:A.glow})
 }
 // Status panel, sensor and power LED. Two short wall brackets.
 block(267.96825,-25.4,.0635,.29,1.18,.176,ink);
 block(267.9715,-24.62,.057,.1,1.80,.126,ink);
 block(267.88,-25.4,.113,1,.95,.65,ink);
 block(267.818,-25.4,.015,.94,1.008,.546,'#32495D');
 for(let j=0;j<5;j++){
   block(267.808,-25.77,.007,.078,1.077+j*.096,.034,j%3?'#ACDCA9':'#F4BB75',{acc:A.glow});
   block(267.808,-25.407,.007,.46+(j%3)*.067,1.08+j*.096,.023,'#A4C5D4')
 }
 block(267.904,-24.62,.078,.18,1.77,.195,PAL.ivory);
 block(267.855,-24.62,.026,.104,1.803,.083,ink);
 block(267.838,-24.62,.01,.027,1.837,.022,'#8BD28F',{acc:A.glow});
 // Service counter, refrigerator and water dispenser.
 // Keep the three fronts fixed. Cabinet backs stop 10 mm shy of the finished wall face (z -27.80).
 base(265.41,-27.5375,2.37,.505,0,.87,ink);
 block(265.41,-27.5295,2.4,.521,.87,.055,PAL.marble);
 for(let j=0;j<5;j++){
   const x=264.462+j*.474;
   block(x,-27.27,.456,.027,.084,.743,'#917A61');
   block(x,-27.247,.159,.026,.725,.024,PAL.steel)
 }
 base(267.02,-27.521,.565,.538,0,1.71,iron);
 for(const [y,h] of [[.06,1.036],[1.118,.576]]){
   block(267.02,-27.23,.551,.049,y,h,PAL.steel);
   block(266.825,-27.19,.023,.034,y+h*.31,.26,ink)
 }
 base(267.59,-27.562,.388,.375,0,1.007,PAL.ivory);
 block(267.59,-27.37,.316,.023,.536,.343,ink);
 cyl(267.59,-27.56,.155,1.007,.318,'#7094A6',{blk:false,seg:10});
 // The narrow store is fitted on its east wall only. No auto-generated center racks.
 base(270.21,-21.59,.445,3.58,0,.09,iron);
 for(let j=0;j<=4;j++)block(270.21,-19.816-j*.887,.439,.032,.09,1.794,iron);
 for(let j=0;j<4;j++){
   const y=.1+j*.439;
   block(270.21,-21.59,.455,3.58,y,.032,PAL.steel);
   for(let b=0;b<8;b++){
     const z=-20.039-b*.4435;
     const h=.236+.052*((j+b)%3);
     block(270.2,z,.375,.36,y+.033,h,[ash,'#BC966F','#BBAB94'][(b*2+j)%3]);
     block(270.012,z,.005,.148,y+.102,.067,'#EBE7DA');
     block(270.2,z,.375,.034,y+.033+h,.003,'#D2B58F')
   }
 }
}
