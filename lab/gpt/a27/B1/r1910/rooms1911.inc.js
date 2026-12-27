// B1 changing rooms, staff washrooms and logistics. Uses the market's existing
// instanced batches and span-based LOD. Thumbnail/whole-floor views keep the
// shell, intermediate views add doors/stock and macro views add the hardware.
function rooms1911fixture(q) {
  const [id,t,n,x,z,w,d,a,,,m]=q
  if(!m || !m.rooms1911)return false
  const {L,D,index:i}=m,g=fr(x,z,a),u=L/2,v=D/2
  const ink='#344245', zinc='#A5AFAD', light='#E7E4D9', ceramic='#FCFBF4', silver='#B6B9B7', charcoal='#363B3A', cork='#B99973', green='#53736A',brass='#B79867',navy='#495E6C'
  const b=(dx,dz,y,l,dd,h,c,maxspan=68,k='box')=>g.B(dx,dz,y,l,dd,h,c,k,0,maxspan)
  const o=(dx,dz,y,l,dd,h,c,s=30)=>b(dx,dz,y,l,dd,h,c,s,'fish')
  const cir=(dx,dz,y,r,h,c,s=24)=>cyl(...g.P(dx,dz),y,r,h,c,'tube',s)
  function bar(i,j,y,k,l,h,r,c,s=18){
    const old=limit;limit=s;rod(...g.P(i,j),y,...g.P(k,l),h,r,c);limit=old
  }
  function wheel(dx,dz){
    b(dx,dz,.096,.049,.055,.064,silver,22)
    bar(dx-.026,dz,.054,dx+.026,dz,.054,.052,charcoal,27)
    bar(dx-.027,dz,.054,dx+.027,dz,.054,.026,silver,17)
  }
  const dirs=[-1,1]
  if(t==='turn')return true
  if(t!=='partition' && t!=='toilet')shade(x,z,L,D,t==='locker'?.22:.17,a)
  switch(t){
  case 'locker':{
    const guest=id==='B1-10',cold=guest&&i<=4,rows=guest?4:3
    const colour=guest?(cold?'#91ABA8':i%3?'#CEB28C':'#C2A17E'):id==='B1-40'?'#A6B4B6':id==='B1-38'?'#D2C1B5':'#C1CBBE'
    b(0,-.007,.004,L-.035,D-.055,.091,ink,76)
    b(0,-.018,.095,L-.003,D-.038,1.797,guest?'#8C7056':'#7A8582',220)
    b(0,-.005,1.892,L-.002,D-.014,.034,guest?'#846342':'#BCC6C1',105)
    const l=L/2,ht=1.79/rows
    for(let j=0;j<rows;j++)for(const s of dirs){
      const dx=s*l/2,y=.10+j*ht
      b(dx,v-.027,y,l-.013,.021,ht-.013,colour,60)
      b(dx+l*.306,v-.013,y+ht*.419,.047,.021,.104,ink,24)
      b(dx+l*.306,v-.0015,y+ht*.487,.032,.002,.021,cold?'#7CE2E6':brass,12)
      if(guest||j===rows-1) {
        b(dx-l*.276,v-.015,y+ht*.79,l*.25,.005,.045,light,17)
        b(dx-l*.276,v-.011,y+ht*.79,l*.16,.004,.01,ink,11)
      }
      if(!guest)for(const k of [0,1])b(dx,v-.015,y+.053+k*.023,l*.32,.006,.009,navy,9)
    }
    if(m.bay===0){
      const title=guest?(cold?'냉장':'일반')+'  '+String(i).padStart(2,'0'):String(i).padStart(3,'0')+' – '+String(i+m.run-1).padStart(3,'0')
      b(0,v-.023,1.796,L*.6,.042,.111,cold?navy:ink,110)
      g.T(title,0,v+.0008,1.851,L*.55,.087,ceramic,cold?navy:ink)
    }
    break
  }
  case 'rack':{
    const file=id==='B1-31', fireRack=id==='B1-02', cleaning=id==='B1-01', cold=id==='B1-33', bulk=id==='B1-34', bins=id==='B1-44'
    const upr=bulk?'#374E60':file?'#84735E':'#687677', beam=bulk?'#C7813E':fireRack?'#A84238':cold?'#8CA7AE':'#A5ADA9'
    const palette=file?['#E1DAC9','#62746E','#475E6E','#BE9675']:fireRack?['#C04230','#B84838','#955143','#DCA547']:cold?['#A4C4C1','#CEDEDB','#A9B6BB','#E4DCC4']:bins?['#B4A383','#708F8C','#B69A69','#9F8772']:['#BB946C','#B39065','#C5A77E','#9E7D58']
    const H=bulk?2.27:1.924,level=bulk?3:4,gap=(H-.09)/level
    for(const s of dirs)for(const j of dirs)b(s*(u-.028),j*(v-.03),.006,.044,.048,H,upr,180)
    if(file)b(0,-v+.024,.051,L-.025,.035,H-.073,'#9A8F7B',105)
    for(let j=0;j<=level;j++){
      const y=.061+gap*j
      b(0,0,y,L-.017,D-.019,.046,j===level?upr:beam,132)
      if(j===level)continue
      b(0,v-.019,y+.041,L-.082,.025,.013,silver,20)
      const count=file?5:bulk?3:L>1.45?3:2, cell=(L-.103)/count
      for(let k=0;k<count;k++){
        const X=(k+.5-count/2)*cell,sz=cell-.022,depth=D*.794,base=y+.046,rand=(i+j+k*3)%4,colour=palette[rand]
        let h=(file?.76:.54+rand*.072)*gap
        if(cleaning||fireRack){
          const radius=Math.min(.104,cell*.344)
          if(fireRack&&j===3){
            o(X,0,base,.303,.304,.204,k?'#E2A832':'#C14D37')
            cir(X,.018,base+.015,.166,.026,k?'#F9BA52':'#802E28')
          }else{
            cir(X,0,base,radius,h,fireRack?'#BC4838':['#5D9788','#D7C884','#CD8F60','#91ABA5'][rand])
            cir(X,0,base+h,radius*.598,.053,fireRack?ink:'#F0ECE0')
            cir(X,0,base+h*.36,radius+.002,.064,light,16)
            if(fireRack)b(X+.043,0,base+h+.046,.153,.028,.026,charcoal,12)
          }
        }else{
          b(X,0,base,sz,depth,h,colour,53)
          if(bins||cold){
            b(X,0,base+h-.032,sz+.009,depth+.018,.036,bins?green:navy,26)
            b(X,depth/2+.003,base+h*.606,sz*.35,.007,.042,ink,17)
          }else if(file){
            b(X,depth/2+.004,base+h*.141,.046,.008,.048,ink,14)
          }else{
            b(X,0,base+h,.043,depth+.003,.006,'#D4B98E',15)
            b(X,depth/2+.001,base,.043,.006,h,'#D4B98E',15)
          }
          b(X-(file?0:sz*.23),depth/2+.006,base+h*(file?.694:.347),Math.min(.129,sz*.51),.008,file?.121:.051,ceramic,16)
        }
      }
    }
    for(const s of dirs)bar(s*(u-.028),-v+.032,.098,s*(u-.028),v-.033,H-.02,.012,upr,17)
    if(m.bay===0){
      b(0,v-.024,H-.118,Math.min(.83,L*.76),.036,.155,ink,150)
      g.T(n,0,v-.003,H-.04,Math.min(.761,L*.715),.118,ceramic,ink)
    }
    break
  }
  case 'wcstall':
  case 'shower':{
    const wet=t==='shower', face=wet?'#ACC1BF':m.sex==='여'?'#B89E8C':'#9CA9A2'
    b(0,-v+.018,.071,L-.046,.035,1.951,light,160)
    for(const s of dirs){
      b(s*(u-.012),0,.085,.024,D-.005,1.937,'#E3DCD0',155)
      b(s*(u-.038),v-.042,.016,.069,.065,2.013,'#B5ADA2',116)
      b(s*(u-.036),v-.044,.002,.071,.072,.116,ink,40)
      b(s*(u-.036),-v+.044,.002,.034,.035,.121,ink,36)
    }
    b(0,v-.043,.122,L-.153,.036,1.859,face,140)
    b(0,v-.043,1.989,L-.027,.066,.042,ink,120)
    b(u-.128,v-.021,.947,.06,.025,.126,ink,44)
    b(u-.129,v-.006,1.028,.032,.008,.023,'#82B19D',18)
    for(const y of [.31,1.65])b(-u+.069,v-.027,y,.041,.05,.084,silver,19)
    if(!wet){
      b(-u+.047,.085,.663,.05,.213,.164,silver,38)
      bar(-u+.044,.085,.714,-u+.184,.085,.714,.074,ceramic,30)
      bar(-u+.042,.085,.714,-u+.19,.085,.714,.022,cork,19)
      b(-u+.122,.157,.614,.112,.008,.106,ceramic,20)
      b(-u+.116,.085,.794,.174,.188,.018,ink,20)
    }else{
      b(0,0,.004,L-.056,D-.139,.021,'#CAC8BE',58)
      b(0,-v+.195,.025,.206,.206,.009,ink,20)
      bar(0,-v+.1,.85,0,-v+.1,1.918,.021,silver,34)
      bar(0,-v+.1,1.918,0,-v+.27,1.918,.021,silver,34)
      cir(0,-v+.27,1.875,.096,.051,navy)
      b(0,-v+.118,.955,.202,.071,.075,ink,24)
      b(u-.138,-v+.181,1.16,.218,.227,.027,silver,20)
      cir(u-.137,-v+.154,1.187,.043,.163,green,18)
    }
    break
  }
  case 'toilet':{
    const sc=m.child?.73:1
    b(0,-D*.361,.012,.348*sc,D*.247,.762*sc,'#E9E7E0',96)
    b(0,-D*.36,.774*sc,.36*sc,D*.265,.032,ceramic,52)
    cir(0,-D*.36,.774*sc+.032,.028,.006,silver)
    o(0,D*.046,.006,.293*sc,D*.619,.423*sc,'#E5E3DC',57)
    o(0,D*.118,.144*sc,.406*sc,D*.705,.287*sc,ceramic,110)
    o(0,D*.119,.377*sc,.358*sc,D*.664,.087*sc,ceramic,69)
    o(0,D*.126,.428*sc,.255*sc,D*.437,.042*sc,'#B8C8C7',55)
    o(0,D*.126,.461*sc,.173*sc,D*.306,.014*sc,'#869C9E',33)
    if(m.accessible){
      for(const sign of dirs){
        bar(sign*.459,-v+.034,.745,sign*.459,v+.176,.745,.023,zinc,46)
        bar(sign*.459,-v+.034,.28,sign*.459,-v+.034,.745,.023,zinc,46)
      }
    }
    break
  }
  case 'urinal':{
    b(0,-v+.057,.284,.321,.09,.892,ceramic,78)
    b(0,-v+.11,.467,.23,.04,.468,'#CED8D6',54)
    b(0,-v+.108,1.026,.068,.023,.08,silver,28)
    o(0,.042,.256,.385,.367,.329,ceramic,65)
    o(0,.052,.53,.283,.247,.068,'#AFBFBF',42)
    for(const s of dirs)b(.159*s,-.064,.417,.051,.171,.541,ceramic,39)
    b(-u+.02,-.005,.13,.034,D-.02,1.218,'#CCCBBD',90)
    break
  }
  case 'basin':{
    const y=n.includes('유아')?.607:n.includes('휠체어')?.757:.823
    b(0,0,y-.104,L-.012,D-.011,.102,'#E7E1D4',110)
    b(0,v-.009,y-.108,L-.008,.016,.027,cork,48)
    b(0,-v+.03,y+.081,L-.028,.04,1.042,ink,100)
    b(0,-v+.053,y+.112,L-.065,.012,.987,'#9BADA9',95)
    b(0,-v+.064,y+1.053,L-.085,.014,.034,'#FFE6BA',53,'glow')
    const cell=L/m.count
    for(let j=0;j<m.count;j++){
      const X=(j+.5)*cell-u
      o(X,.039,y-.022,.493,.357,.104,ceramic,65)
      o(X,.041,y+.035,.39,.263,.054,'#BFCCCA',48)
      cir(X,.042,y+.089,.022,.005,zinc,18)
      bar(X,-.164,y,X,-.164,y+.198,.018,silver)
      bar(X,-.164,y+.198,X,-.042,y+.198,.018,silver)
      cir(X,-.041,y+.156,.018,.048,zinc)
      if(j===0){cir(X-.261,-.165,y,.041,.125,'#C8945A');b(X-.248,-.165,y+.13,.06,.019,.019,ink,14)}
      if(n==='세면')b(X,-.168,.013,.094,.128,y-.119,'#9FA9A3',43)
    }
    break
  }
  case 'partition':{
    b(0,0,.006,L,D,n.includes('나눔벽')?2.72:2.091,light,205)
    b(0,0,.036,L,D+.01,.092,ink,80)
    b(0,0,2.061,L,D+.012,.056,cork,105)
    if(n.includes('남녀 안내')){
      g.T(id==='B1-03'?'←  남     |     여  →':'←  여     |     남  →',0,v+.004,1.49,1.26,.211,ceramic,ink)
      for(let j=-5;j<=5;j++)b(j*.166,v+.007,.208,.024,.014,.998,cork,29)
    }
    break
  }
  case 'seat':{
    cir(0,0,.007,.174,.032,silver,49);cir(0,0,.038,.048,.365,navy,45)
    cir(0,0,.404,.198,.078,cork,75);o(0,0,.446,.387,.387,.075,'#B68979')
    break
  }
  case 'work':{
    b(0,-v+.022,.185,L-.02,.044,.686,cork,84)
    b(0,0,.791,L-.01,D-.005,.056,light,110)
    if(n.includes('파우더')){
      b(0,-v+.026,.899,L-.046,.046,.897,'#9BA9AC',85)
      b(0,-v+.051,1.754,L-.06,.012,.037,'#FFF1E1',27,'glow')
    }else{
      o(0,.016,.847,L*.944,D*.856,.076,ceramic)
      for(const s of dirs)b(s*(u-.039),0,.846,.059,D,.081,cork,48)
    }
    break
  }
  case 'machine':{
    if(n==='청소 대차'){
      for(const s of dirs)for(const k of dirs)wheel(s*(u-.103),k*(v-.085))
      b(0,0,.148,L,D,.076,ink)
      b(-.191,.015,.222,.36,D-.104,.467,'#C2A04E')
      b(.182,.015,.222,.32,D-.104,.348,green)
      for(const k of dirs)b(.364,k*.197,.199,.03,.03,.784,zinc)
      bar(.364,-.23,.971,.364,.23,.971,.024,ink)
      bar(-.117,-.112,.219,-.233,-.113,1.249,.017,navy)
    }else{
      b(0,-.016,.006,L-.009,D-.045,.957,light,123)
      b(0,v-.038,.748,L-.036,.023,.147,ink,59)
      b(-.147,v-.021,.802,.209,.022,.064,'#80B1B7',21)
      for(const [r,p,c]of [[.242,.043,silver],[.212,.029,navy],[.14,.019,'#77888D']])bar(0,v-p-.01,.411,0,v-p+.013,.411,r,c,59)
      bar(.21,v-.026,.819,.21,v-.005,.819,.046,ceramic,19)
    }
    break
  }
  case 'pallet':{
    b(0,0,.146,L-.014,D-.017,.06,'#779297',121)
    for(const s of dirs)for(const k of dirs){
      wheel((u-.071)*s,(v-.073)*k)
      b((u-.024)*s,(v-.028)*k,.195,.027,.028,1.43,zinc,64)
    }
    for(const s of dirs){
      for(let j=0;j<4;j++)b((u-.023)*s,0,.364+j*.413,.021,D-.033,.025,zinc,24)
      b((u-.022)*s,0,.211,.022,.024,1.392,zinc,14)
    }
    for(let j=0;j<3+i%2;j++){
      const y=.208+j*.318
      b(0,0,y,L-.103,D-.12,.308,['#B18962','#C4AA82','#A99377'][i%3],78)
      b(0,v-.056,y+.076,.189,.008,.111,ceramic,15)
      b(0,0,y+.309,.048,D-.119,.007,'#D7C5AA',14)
    }
    break
  }
  case 'shelf':{
    b(0,-.018,.014,L-.017,D-.042,1.85,'#A1ACA4',120)
    for(const k of dirs){
      b(k*u*.495,v-.038,.089,u-.016,.027,1.73,light,66)
      b(k*.067,v-.016,.809,.031,.032,.239,ink,29)
    }
    break
  }
  default:throw Error('Unknown B1 room fixture '+JSON.stringify(q))
  }
  return true
}
