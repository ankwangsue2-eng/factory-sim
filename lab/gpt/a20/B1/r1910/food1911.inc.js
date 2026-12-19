// 19.11 · B1 food fittings. Shared meshes in local coordinate space, no extra render passes.
{
 let serial20=0
 const openEnds20=new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 52, 53, 54])
 const audit=report.food1911={gates1913:[],equipment:{},byRoom:{},popup:[],flaps:[],lod:{}}
 const red='#AD3521',gold='#E5AA48',bread='#CC853C',pink='#E8B8A2',cream='#F8E2AF',brown='#834428',green='#62834C',salad='#9DB954',rust='#913522',ink='#28333B',peach='#DF7654',cherry='#B73332',beige='#DDC49A',tan='#B58A58',cold='#CAD4D4',nickel='#949E9F',coal='#494E4D'
 const dishes=[red,green,bread,pink,peach,salad,cream,rust]
 const shop=['',red,'#204D64','#AD5020','#923524','#6E904B','#9B706A','#995125','#709E9F','#913B2F','#BE6928','#326056','#793320','#195344','#81603D','#844024','#996037']
 const canteen=['#80624B','#677559','#A03726','#39383B','#973727','#447163','#CC7627']
 const duo=[-1,1], mat=[cold,steel,metal]
 const num=(t,k)=>t[k]=(t[k]||0)+1
 for(const [room,t,n,x,z,w,d,a,_,solid,L,D,k] of fixtures){
  if(t!=='food1911')continue
  const g=fr(x,z,a),r=+room.substr(3),l=L/2,h=D/2
  let hot=false,edgeHot=-Infinity
  const U0=i=>hot?-.335+.742*i:i
  const b=(i,j,y,w,d,height,...args)=>{
    const W=hot?w*.742:w,X=U0(i)
    if(hot)edgeHot=max(edgeHot,X+W/2)
    g.B(X,j,y,W,d,height,...args)
  }
  const c=(i,j,y,rad,...args)=>{
    const R=hot?rad*.742:rad,X=U0(i)
    if(hot)edgeHot=max(edgeHot,X+R)
    g.C(X,j,y,R,...args)
  }
  const p=(i,j)=>g.P(U0(i),j)
  num(audit.equipment,n);num(audit.byRoom,room)
  const oval=(u,v,y,W,H,Z,color)=>b(u,v,y,W,H,Z,color,'fish')
  const bar=(u,v,y,U,V,Y,Rad=.012,color=steel)=>rod(...p(u,v),y,...p(U,V),Y,Rad,color)
  const tileRows=(span,count,fun,off=0)=>{for(let j=0;j<count;j++)fun(off+span*((j+.5)/count-.5),j)}
  const spread=(width,depth,nx,nz,fn,X=0,Z=0)=>tileRows(width,nx,(u,i)=>tileRows(depth,nz,(v,j)=>fn(u,v,i+j*nx),Z),X)
  const pile=(u,v,y,R,clr=ivory,count=5)=>{for(let j=0;j<count;j++)c(u,v,y+j*.018,R,.017,j%2?clr:tile)}
  const tub=(u,v,y,R,H,fill,clr=cold)=>{c(u,v,y,R,H,clr);c(u,v,y+H,R*.89,.009,fill)}
  const bottle=(u,v,y,clr)=>{c(u,v,y,.038,.145,clr);c(u,v,y+.145,.023,.034,clr);c(u,v,y+.179,.011,.051,ivory)}
  const bowl=(u,v,y,R,color)=>{c(u,v,y,R*.8,.047,ivory);tub(u,v,y+.047,R,.046,color);for(let j=0;j<4;j++)oval(u+Math.sin(j*2.1)*R*.45,v+Math.cos(j*2.1)*R*.48,y+.097,.032,.024,.015,[green,cream,green,red][j])}
  const pan=(u,v,y,W,H,fill)=>{b(u,v,y,W,H,.052,nickel);b(u,v,y+.052,W-.019,H-.019,.008,fill)}
  const gn=(u,v,y,W,H,nx,nz,pal=dishes)=>{
   spread(W,H,nx,nz,(i,j,o)=>{
    const clr=pal[(o+k)%pal.length],A=W/nx-.008,F=H/nz-.008
    pan(i,j,y,A,F,clr)
    for(let f=0;f<3;f++)oval(i+A*(f-1)*.25,j+.02*Math.cos(f*4),y+.058,A*.27,F*.61,.029,f===0&&o%3===0?green:clr)
   },u,v)
  }
  const faucet=(u,v,y)=>{c(u,v,y,.031,.24,steel);bar(u,v,y+.23,u,v+.19,y+.23,.021);c(u,v+.19,y+.176,.019,.049,steel)}
  const hood=(width=L,v=0,depth=D)=>{
    b(0,v,1.96,width,depth,.111,nickel,'suspend')
    b(0,v-.035,2.07,width*.88,depth*.83,.183,cold,'suspend')
    b(0,v-.1,2.24,width*.35,depth*.43,1.36,nickel,'suspend')
    b(0,v,1.947,width-.08,depth*.61,.018,coal,'suspend')
    b(0,v+depth*.411,1.935,width*.9,.028,.025,ww,'suspend')
    tileRows(width-.12,7,u=>b(u,v,1.941,.013,depth*.56,.014,steel,'suspend'))
  }
  const guard=(u,v,y,W,H,Z)=>{
    b(u,v+H*.5,y,W,.012,Z,glassTint)
    b(u,v,y+Z,W,H,.013,glassTint)
    b(u,v+H*.5,y+Z,W,.024,.025,nickel)
    b(u,v-H*.468,y+Z-.018,W,.032,.022,ww,'glow')
    for(let j of duo){b(u+j*(W/2-.01),v,y,.012,H,Z,glassTint);b(u+j*(W/2-.01),v+H*.5,y,.02,.02,Z,steel)}
  }
  const till=(u,v,y)=>{
    b(u,v,y,.19,.14,.03,coal);b(u,v,y+.026,.071,.05,.181,nickel)
    b(u,v,y+.174,.325,.061,.227,ink);g.I('POS',u,v+.032,y+.287,.289,.187,'art')
    b(u+.09,v+.16,y,.114,.154,.056,ink);b(u+.09,v+.16,y+.056,.089,.111,.003,blue)
    b(u+.09,v+.128,y+.06,.032,.008,.006,green,'glow')
  }
  const bench=(height=.85,clr=nickel,top=cold)=>{
    for(let s of duo)for(let j of duo)c((l-.07)*s,(h-.065)*j,.005,.026,.144,coal)
    b(0,0,.127,L-.031,D-.04,height-.172,clr)
    b(0,0,height-.045,L,D,.045,top)
    let amount=max(1,round(L/.61))
    tileRows(L-.06,amount,u=>{b(u,h-.018,.163,(L-.065)/amount-.016,D*.02,height-.247,top);b(u,h-.004,height-.172,.16,.026,.034,coal)})
  }
  const hotbase=(Y=.85)=>{
    bench(Y);hood()
    b(0,h-.011,Y-.19,L-.048,.028,.138,coal)
    tileRows(L*.8,max(2,round(L/.28)),u=>b(u,h+.008,Y-.151,.056,.026,.056,steel))
    b(l-.073,h+.005,Y-.106,.014,.009,.018,red,'glow')
  }
  const stove=(u,v,y,diameter,fill)=>{
    c(u,v,y,diameter*.5,.075,ink);c(u,v,y+.075,diameter*.438,.032,'#8CB5CC','glow')
    tub(u,v,y+.107,diameter*.416,diameter*.51,fill)
    b(u,v,y+.107+diameter*.43,diameter*.974,.039,.032,nickel)
    for(let j=0;j<6;j++)oval(u+Math.cos(j*2.4)*diameter*.23,v+Math.sin(j*1.4)*diameter*.24,y+.114+diameter*.51,.05,.065,.021,j%2?green:cream)
  }
  const fry=(u,v,y,W,H)=>{
    pan(u,v,y,W,H,'#966020')
    for(let s of duo){
      let X=u+s*W*.225
      for(let t of duo)b(X+t*W*.187,v,y+.062,.011,H*.765,.081,nickel)
      tileRows(W*.35,5,i=>b(i,v,y+.066,.022,H*.59,.021,gold),X)
      bar(X,v+H*.29,y+.082,X,v+H*.58,y+.209,.01)
      b(X,v+H*.55,y+.191,.052,.117,.043,dark)
    }
    b(u,v-H*.42,y+.063,W,.072,.19,metal)
    b(u,v-H*.379,y+.138,W*.65,.011,.071,dark)
  }
  const fish=(u,v,y,scale,clr)=>{
    oval(u,v,y,.174*scale,.094*scale,.049*scale,clr)
    for(let s of duo)bar(u+.067*scale,v,y+.023*scale,u+.107*scale,v+.032*scale*s,y+.023*scale,.012*scale,clr)
    c(u-.052*scale,v+.015*scale,y+.04*scale,.007*scale,.008,ink)
    for(let s of [-1,0,1])b(u+.015*s*scale,v,y+.048*scale,.006*scale,.042*scale,.003,brown)
  }
  const jar=(u,v,y,clr)=>{
    tub(u,v,y,.089,.149,clr);c(u,v,y+.159,.079,.018,nickel)
    bar(u-.08,v,y+.062,u-.151,v,y+.164,.022);b(u+.101,v,y+.064,.038,.013,.097,coal)
  }
  const cakes=(u,v,y,scale=1)=>{
    c(u,v,y,.117*scale,.012,white);c(u,v,y+.012,.099*scale,.079,cream)
    c(u,v,y+.09,.103*scale,.024,ivory)
    for(let j=0;j<5;j++)oval(u+Math.cos(j*1.257)*.067*scale,v+Math.sin(j*1.257)*.067*scale,y+.112,.043,.043,.049,cherry)
  }
  // Food portion on each individual street stall.
  const samples=(p0,u,v,Y)=>{
    let Y2=Y+.06
    pan(u,v,Y,.923,.425,[1,4].includes(p0)?red:[3,7,10,14].includes(p0)?beige:p0===2?'#916338':ink)
    switch(p0){
    case 1:spread(.72,.298,6,4,(i,j,t)=>oval(i,j,Y2,.093,.035,.026,t%4===0?green:t%3===0?peach:cream),u,v)
      for(let s of duo)oval(u+s*.391,v,Y2,.063,.079,.058,ivory);break
    case 2:case 3:case 4:
      tileRows(.79,8,(i,t)=>{
        if(p0===2){bar(i,v+.13,Y2,i,v-.15,Y2+.251,.007,beige)
          for(let z=0;z<5;z++)oval(i+(z%2?.012:-.012),v+.103-z*.04,Y2+z*.036,.066,.061,.061,beige)}
        else{b(i,v,Y2+.022,.01,.371,.01,beige)
          if(p0===3){oval(i,v-.038,Y2,.078,.226,.081,t%3?gold:bread);for(let j=0;j<3;j++)b(i,v-.05+j*.037,Y2+.08,.043,.011,.007,red)}
          else for(let j=0;j<4;j++)oval(i,v-.13+.064*j,Y2,.076,.061,.079,j%2?red:ivory)}
      },u);break
    case 5:case 8:gn(u,v,Y2,.865,.383,6,2,p0===8?[cream,pink,salad,brown,white,'#AA7394']:dishes);break
    case 6:tileRows(.78,6,(i,j)=>{tub(i,v,Y2,.061,.191,j%2?beige:cream,beige);c(i,v,Y2+.199,.069,.013,ivory);c(i,v,Y2+.212,.009,.09,coal)
      for(let l=-1;l<2;l++)oval(i+l*.021,v+.056,Y2+.024,.018,.018,.018,ink)},u); break
    case 7:spread(.78,.31,3,6,(i,j,t)=>{oval(i,j,Y2,.228,.046,.041,t%2?gold:bread);b(i,j,Y2+.038,.196,.007,.004,cream)},u,v);break
    case 9:for(let s of duo){
      let i=u+s*.225;c(i,v,Y2,.185,.049,bread);c(i,v,Y2+.049,.162,.009,cream)
      for(let j=0;j<9;j++)c(i+cos(j*2.4)*.108,v+sin(j*2.4)*.108,Y2+.058,.023,.009,j%4?red:green)
    }break
    case 10:spread(.8,.33,8,4,(i,j,t)=>{oval(i,j,Y2,.111,.099,.098,t%2?rust:bread);oval(i,j,Y2+.088,.032,.018,.012,cream)},u,v);break
    case 11:spread(.81,.312,9,3,(i,j,t)=>{c(i,j,Y2,.043,.04,ink);c(i,j,Y2+.04,.036,.004,ivory);c(i,j,Y2+.044,.018,.005,t%2?salad:gold)},u,v);break
    case 12:spread(.8,.32,3,2,(i,j,t)=>{oval(i,j,Y2,.237,.134,.012,coal);fish(i,j,Y2+.012,1.05,t%2?gold:bread)},u,v);break
    case 13:c(u,v,Y2,.199,.036,coal)
      for(let j=0;j<6;j++){let x=u+.108*cos(j*1.047),z=v+.108*sin(j*1.047);c(x,z,Y2+.036,.052,.027,bread);c(x,z,Y2+.063,.044,.003,gold)}
      for(let s of duo){c(u+s*.314,v,Y2,.085,.019,cold);c(u+s*.314,v,Y2+.019,.017,.11,steel);b(u+s*.314,v,Y2+.118,.151,.04,.033,walnut)}break
    case 14:tileRows(.846,3,(i,j)=>{
      for(let l=0;l<=j;l++)tub(i,v,Y2+l*.072,.135,.064,beige,tan)
      for(let l=0;l<5;l++)oval(i+.081*cos(l*1.256),v+.081*sin(l*1.256),Y2+.072*(j+1),.076,.058,.054,cream)
    },u);break
    case 15:spread(.829,.34,9,4,(i,j,t)=>{c(i,j,Y2,.042,.008,coal);oval(i,j,Y2+.004,.074,.074,.069,t%3?bread:gold);b(i,j,Y2+.067,.046,.008,.008,brown)},u,v);break
    case 16:tileRows(.8,3,i=>{b(i,v,Y2,.225,.258,.042,gold);for(let s=-2;s<=2;s++){b(i+s*.04,v,Y2+.042,.011,.25,.011,bread);b(i,v+s*.04,Y2+.042,.22,.011,.011,bread)}},u);break
    }
  }
  // R19.13. A hollow cabinet with an inset bowl, not a picture on a solid slab.
  // W is the cabinet width; BW*BD is the clear internal size of each bowl.
  function wash(U,W,BW,BD,Y,style){
    const scoop=style==='scoop',pop=style==='popup',tapU=U-(scoop?.105:pop?.036:0),V=.022
    const bottom=Y-.20,f=V-BD/2,back=V+BD/2,lo=U-W/2,hi=U+W/2,left=tapU-BW/2,right=tapU+BW/2
    const chrome='#E6EBEA',neutral='#B5C2C5',wet='#6B838D',steelBlue='#899CA2'
    const panel=(a,b0,c0,d0,y0,h0,color)=>b((a+b0)*.5,(c0+d0)*.5,y0,b0-a,d0-c0,h0,color)
    // Four independent cuts leave the whole recess visible in plan.
    for(const [m0,m1,n0,n1] of [[lo,left,-h,h],[right,hi,-h,h],[left,right,-h,f],[left,right,back,h]]){
      panel(m0,m1,n0,n1,Y-.038,.038,cold)
    }
    b(U,0,.094,W-.024,D-.038,.03,nickel)
    b(U,-h+.021,.12,W-.023,.022,Y-.16,nickel)
    b(U,h-.024,.133,W-.033,.019,Y-.189,neutral)
    b(U,h-.01,Y-.149,min(.167,W*.61),.019,.028,coal)
    for(const side of duo){
      b(U+side*(W*.5-.013),0,.111,.018,D-.033,Y-.15,steel)
      for(const end of duo)c(U+side*(W*.5-.05),end*(h-.052),.007,.021,.091,coal)
      // Copper cold/hot feeds, stop valves and a separate trapped waste pipe.
      const u=tapU+side*.071
      c(u,-h+.065,.125,.01,Y-.149,side===1?'#AB7257':'#668B9B')
      c(u,-h+.065,.308,.016,.034,nickel)
      b(u,-h+.065,.325,.055,.016,.011,side===1?red:blue)
    }
    c(tapU,V,bottom-.219,.022,.216,'#DFE4DE')
    bar(tapU,V,bottom-.215,tapU,-h+.076,bottom-.215,.021,'#DFE4DE')
    c(tapU,-h+.076,.01,.021,bottom-.22,'#DFE4DE')
    panel(left,right,f,back,bottom-.008,.008,steelBlue)
    for(const j of duo){
      b(tapU+j*(BW/2+.004),V,bottom,.008,BD,.184,j===1?nickel:neutral)
      b(tapU,V+j*(BD/2+.004),bottom,BW,.008,.183,j===1?steelBlue:neutral)
      b(tapU+j*(BW/2+.008),V,Y,.016,BD+.031,.006,chrome)
      b(tapU,V+j*(BD/2+.008),Y,BW,.016,.006,chrome)
    }
    c(tapU,V,bottom,.037,.005,coal)
    c(tapU,V,bottom+.005,.028,.004,steel)
    for(let j=0;j<6;j++)c(tapU+.019*cos(j*PI/3),V+.019*sin(j*PI/3),bottom+.009,.004,.003,coal)
    // Bent gooseneck, aerator and a mixer lever. The outlet is over the drain.
    const from=-h+.041,reach=V-from,high=Y+(pop?.268:.235)
    c(tapU,from,Y,.031,.021,nickel);c(tapU,from,Y+.021,.017,high-Y-.022,neutral)
    for(let j=0;j<10;j++){
      const P=t=>[tapU,from+.5*reach*(1-cos(t)),high+.099*sin(t)]
      bar(...P(j*PI/10),...P((j+1)*PI/10),.013,j<5?chrome:neutral)
    }
    c(tapU,V,high-.042,.019,.046,nickel)
    b(tapU+.038,from,Y+.081,.078,.017,.012,chrome)
    b(tapU+.061,from,Y+.091,.017,.011,.006,'#408DA4')
    if(style!=='existing'){
      b(U,-h+.008,Y,W,.016,.135,neutral)
      const u=hi-.052,v=h-.083
      c(u,v,Y,.031,.111,'#709E9F');c(u,v,Y+.109,.02,.024,ivory)
      c(u,v,Y+.132,.008,.023,metal);b(u-.013,v,Y+.155,.054,.015,.01,ivory)
      const tx=hi-.088
      b(tx,-h+.015,Y+.084,.055,.019,.279,steelBlue)
      b(tx,-h+.057,Y+.246,.152,.089,.182,ivory)
      b(tx,-h+.104,Y+.258,.097,.007,.019,coal)
      b(tx,-h+.111,Y+.207,.075,.005,.055,white)
    }
    if(scoop){
      const sx=U+.233
      c(sx,-.044,Y,.093,.101,nickel);c(sx,-.044,Y+.101,.084,.008,'#86C9D5')
      c(sx,-.193,Y,.016,.216,steelBlue);bar(sx,-.193,Y+.214,sx,-.043,Y+.214,.012,chrome)
      c(sx,-.043,Y+.186,.013,.032,steel);c(sx,-.043,Y+.109,.005,.077,'#C0ECF4','glow')
      bar(sx+.034,-.023,Y+.091,sx+.045,.075,Y+.188,.011,leg)
      oval(sx+.034,-.018,Y+.089,.044,.061,.026,chrome)
    }
    const P=p(tapU,V),stand=p(tapU,h+.35)
    ;(audit.water1913??=[]).push({room,k,x,z,a,style,bowl:P,width:BW,depth:BD,bottom,rim:Y,spout:[...P,high-.042],stand,approach:.70,cabinet:[...p(U,0),W,D]})
  }
  if(n!=='gate')shade(x,z,L,D,.21,a)
  switch(n){
    case 'gate':{
      if(openEnds20.has(++serial20))break
      audit.flaps.push([room,x,z,a,L-.048])
      // Match the finished top rather than the cabinet body. The side of the
      // opening nearest the counter is always -u in the 19.11 survey.
      const mate=fixtures.find(q=>{
        if(q[0]!==room||!['counter','tasting','front','weigh','shopPOS','coffee','wrap','service'].includes(q[1]==='food1911'?q[2]:q[1]))return false
        const [X,Z]=p(-l-.026,0)
        return abs(q[3]-X)<=q[5]/2+.001&&abs(q[4]-Z)<=q[6]/2+.001
      })
      if(!mate)throw Error('No matching counter '+[room,x,z])
      const type=mate[1]==='food1911'?mate[2]:mate[1],belt=r===12&&type==='counter',sample=r===12&&type==='tasting',scale=type==='weigh'
      const [Y,H,top,body]=belt?[.922,.042,dark,tile]:sample?[.84,.04,oak,tile]:scale?[.85,.045,cold,steel]:[.903,.061,ivory,oak]
      const depth=abs(sin(a))>.5?mate[5]:mate[6],width=abs(sin(a))>.5?mate[6]:mate[5]
      const setback=sample?.04:belt?.0305:0
      const bridge=round((hypot(x-mate[3],z-mate[4])-l-width/2+setback)*100000)/100000
      const dep=depth-(sample?.08:belt?.065:0)
      if(bridge>.0005)b(-l-bridge*.5,0,Y-H,bridge,dep,H,top)
      for(const side of duo){
        b(side*(l-.01),0,.039,.018,.072,Y-H-.055,body)
        b(-l+.005,side*dep*.32,Y-.005,.014,.058,.008,steel)
      }
      const id='B1-G'+String(serial20).padStart(2,'0')
      ;(audit.gates1913??=[]).push({id,room,x,z,a,L,D:dep,type,Y,H,top:col(top),body:col(body),bridge,gap:.004})
      break
    }
    case 'front':
      desk(g,L,D,false);b(0,h-.004,.153,L-.061,.016,.589,shop[k]);b(0,h+.005,.739,L-.064,.013,.015,ww,'glow')
      tileRows(L-.108,14,u=>b(u,h+.005,.154,.013,.011,.575,shop[k]))
      till(.666,-.038,.906);samples(k,-.422,-.01,.906)
      guard(-.424,-.014,.91,1.018,.473,.441)
      if([3,4,7,10,15,16].includes(k))for(let s of duo)bottle(.23+s*.052,.018,.905,s<0?red:gold)
      else pile(.23,.03,.905,.077,ivory,7)
      break
    case 'popup':{
      audit.popup.push([k,x,z])
      wash(1.01,.67,.40,.34,.85,'popup')
      hot=true
      bench()
      // Bridge the 12 mm seam between the dry and wet worktops.
      g.B(.66899,0,.805,.01202,D,.045,cold)
      let y=.85
      const warm=![5,6,8,11].includes(k)
      if(warm)hood(1.72/.742,0,.541)
      if([3,4,7,10].includes(k)){fry(-.469,0,y,.724,.434);pan(.426,0,y,.942,.44,coal);samples(k,.426,0,y+.06)}
      else if([1,2,11,14].includes(k)){stove(-.537,0,y,.49,k===1?red:cream);samples(k,.349,0,y)}
      else if([5,6].includes(k)){
        for(let s of duo){
          const u=s*.195-.49
          b(u,0,y,.26,.292,.147,coal)
          c(u,0,y+.147,.108,.301,k===6?tan:s===1?peach:salad)
          c(u,0,y+.447,.125,.044,dark);b(u+.127,0,y+.214,.036,.029,.16,steel)
          if(k===6)b(u,.126,y+.162,.045,.079,.032,coal)
        }
        gn(.185,0,y,.677,.392,4,2,k===5?[red,gold,green,pink]:[ink,brown,cream])
      }else if(k===8){pan(-.45,0,y,.748,.41,coal);faucet(-.448,-.221,y);gn(.328,0,y,.864,.4,4,2,[pink,brown,cream,gold])}
      else if(k===9){b(-.352,0,y,.956,.477,.508,ink);b(-.351,.24,y+.072,.826,.021,.246,brown);b(-.35,.257,y+.113,.72,.014,.112,gold,'glow');gn(.538,0,y,.62,.432,3,2,[red,green,cream])}
      else if(k===12){for(let s of duo){jar(-.58+s*.193,0,y,cream);tub(.438+s*.177,0,y,.142,.121,s===1?cream:'#752D29')} }
      else if(k===13){for(let s of duo)tub(-.483+s*.17,0,y,.15,.143,s===1?brown:cream)
        spread(.601,.357,4,2,(i,j)=>oval(i,j,y,.135,.136,.101,cream),.381);bottle(.815,.01,y,gold)}
      else {samples(k,-.227,0,y);if(k===16)for(let s of duo){b(-.227+s*.209,-.21,y+.06,.398,.047,.346,coal);b(-.227+s*.209,-.206,y+.404,.246,.069,.04,metal)}
        for(let j=0;j<3;j++)bottle(.47+j*.105,.017,y,[red,ivory,brown][j])}
      if(k===5||k===6){
        // Cup sealer, under-counter ice maker and drink dispensers.
        b(.824,0,y,.274,.43,.062,coal);b(.824,-.171,y+.059,.263,.078,.476,nickel)
        b(.824,0,y+.431,.27,.42,.164,ivory);b(.824,.214,y+.476,.169,.011,.072,blue)
        c(.824,.047,y+.061,.09,.047,metal);tub(.824,.047,y+.109,.064,.194,beige,ivory)
        b(-.484,h+.005,.173,.5,.019,.57,steel);b(-.484,h+.02,.465,.39,.021,.19,coal)
      }
      if(k===7){
        // Hand driven churro dough press. Drum above the steel draining tray.
        b(-.113,-.155,y,.21,.164,.074,nickel)
        bar(-.113,-.155,y+.073,-.113,-.155,y+.815,.029,steel)
        b(-.228,-.155,y+.761,.271,.11,.063,metal)
        c(-.326,-.14,y+.317,.099,.389,cold);c(-.326,-.14,y+.268,.028,.049,nickel)
        c(-.326,-.14,y+.682,.118,.052,coal)
        bar(-.326,-.14,y+.732,-.326,-.14,y+.941,.017,steel)
        bar(-.326,-.14,y+.916,-.608,-.14,y+.978,.022,steel)
        bar(-.608,-.14,y+.978,-.694,-.14,y+.99,.033,walnut)
      }
      if(k===15){
        jar(-.861,0,y,cream);tub(.854,.011,y,.08,.114,walnut)
        for(let j=-2;j<=2;j++)bar(.854+.011*j,0,y+.111,.854+.032*j,.015,y+.339,.004,steel)
      }
      for(let i of duo){pile(1.111,.109*i,y,.083,ivory,8);b(-1.119,.111*i,y,.21,.179,.238,i===1?beige:ivory)}
      hot=false
      if(edgeHot>.675)throw Error('Cooking line crosses wet area '+[k,edgeHot])
      ;(audit.hot1913??=[]).push([k,edgeHot,.675])
      break
    }
    case 'service':{
      const tone=canteen[k-14]
      desk(g,L,D,false)
      b(0,h-.01,.15,L-.062,.019,.558,tone)
      b(0,h+.002,.685,L-.06,.018,.019,ww,'glow')
      tileRows(L-.13,round(L/.13),u=>b(u,h+.003,.167,.018,.012,.486,tone))
      till(l-.31,-.023,.904)
      const samplesAt=-l+.387
      b(samplesAt,0,.906,.59,.44,.028,walnut)
      if(k===20){
        for(let i=0;i<2;i++){
          let X=samplesAt-.14+i*.281
          c(X,0,.934,.11,.041,bread);c(X,0,.975,.119,.018,green);c(X,0,.993,.115,.038,brown)
          b(X,0,1.031,.214,.222,.018,gold);oval(X,0,1.048,.225,.225,.105,bread)
          for(let u of duo)oval(X+u*.046,0,1.143,.015,.01,.006,cream)
        }
      }else{
        bowl(samplesAt-.064,0,.934,.144,[cream,beige,red,tan,'#4F3026',gold][k-14])
        for(let j of duo)bowl(samplesAt+.157,.097*j,.934,.062,j===1?green:red)
        if(k!==14)for(let m=-2;m<=2;m++)b(samplesAt-.057,.017*m,1.04,.134,.011,.013,cream)
      }
      if(L>1.6){
        if(k===16){samples(1,.012,0,.906);guard(.012,0,.906,1.024,.49,.361)}
        else {for(let s of duo)pile(-.078,.112*s,.906,.094,ivory,7);for(let j=0;j<3;j++)bottle(.164+j*.115,-.033,.905,[red,cream,coal][j])}
        tileRows(.38,6,u=>b(u,.224,.906,.023,.162,.011,metal),.213)
      }
      if(k===20){gn(-.847,0,.905,.601,.448,2,2,[salad,gold,red]);gn(1.186,0,.905,.596,.478,2,1,[bread,gold])}
      break
    }
    case 'walkin':case 'cold':case 'freezer':case 'uv':case 'iceMachine':{
      const height=n==='walkin'?2.44:n==='iceMachine'?1.8:1.941
      b(0,0,.009,L-.074,D-.055,.128,coal)
      b(0,0,.132,L,D-.024,height-.141,n==='walkin'?tile:nickel)
      let nn=L>1.02?2:1,rows=n==='walkin'||n==='iceMachine'?1:2
      const nx=L/nn,depth=(height-.47)/rows
      tileRows(L-.032,nn,(i,o)=>{
        for(let j=0;j<rows;j++){
          const Y=.156+depth*j,U=i+(o===0?1:-1)*nx*.358
          b(i,h-.013,Y,nx-.036,.033,depth-.012,cold)
          if(n==='uv'||n==='iceMachine')b(i,h+.005,Y+.07,nx*.72,.01,depth-.144,n==='uv'?blue:coal)
          b(U,h+.025,Y+.17,.023,.032,.294,coal)
          b(U,h+.043,Y+.19,.019,.018,.256,steel)
        }
      })
      b(0,h-.009,height-.286,L-.033,.031,.238,mat[2])
      for(let j=0;j<5;j++)b(-.09,h+.009,height-.245+.034*j,L*.53,.012,.012,coal)
      b(l-.121,h+.011,height-.208,.128,.017,.072,dark)
      g.T(n==='freezer'||n==='walkin'&&k===2?'−18°':'3°',l-.121,h+.022,height-.17,.091,.046,'#77CCA1',ink)
      break
    }
    case 'handwash':{
      wash(0,L,k?.422:.31,k?.39:.26,.85,k?'scoop':'hand')
      break
    }
    case 'sink':{
      const sets=k===3?3:r===22||L>=1?2:1
      tileRows(L,sets,u=>wash(u,L/sets,L/sets-.084,D-.184,.812,'existing'))
      b(0,-h+.009,.812,L,.018,.119,steel)
      break
    }
    case 'washer':case 'conveyor':
      bench();b(0,-.021,.85,L-.019,D-.049,.387,nickel);b(0,.017,.862,L*.874,D-.03,.206,coal)
      if(n==='conveyor')tileRows(L-.16,29,u=>b(u,.034,.863,.029,D-.052,.03,cold))
      b(0,h-.027,1.081,L-.037,.03,.127,cold);b(l-.161,h-.01,1.103,.19,.012,.077,ink)
      for(let j=0;j<3;j++)b(l-.213+.055*j,h,1.139,.016,.012,.018,[red,gold,green][j],'glow')
      break
    case 'broth':case 'tilt':{
      const scale=min(L,D),diameter=.83*scale,R=diameter/2,top=.87,base=.36,depth=.40
      const lift=top-depth,axle=.679,post=R+(l-R)*.38,postW=min(.083,(l-R)*.69)
      hood()
      // A jacketed bowl on two trunnions. Local Y at bottom is .47,
      // bearer height is .36 and the rolled rim finishes at .87.
      b(0,0,lift,diameter,diameter,depth,'#CBD0D0','kettle1913',0,92)
      c(0,0,top-.051,R*.934,.009,[cream,'#F4E9CA','#A86936','#956A4A','#483126'][k],'stock1913')
      for(const sign of duo){
        const U=post*sign
        b(U,0,.024,postW+.018,.66*scale,.06,coal)
        for(const j of duo)b(U,.26*j*scale,0,postW,.083,.026,leg)
        b(U,0,.084,postW,.246*scale,base-.084,nickel)
        b(U,0,base,postW-.007,.121,axle-base+.048,cold)
        b(U,.066,.421,postW-.015,.016,.125,ink)
        b(U,.078,.511,.018,.008,.017,sign===1?green:red,'glow')
        bar(sign*(R-.06),0,axle,sign*(post+postW/2+.007),0,axle,.043,nickel)
        bar(U,0,axle,U,.077,axle,.033,steel)
      }
      // Compact hand wheel on the drive side, clear of the next unit.
      const wh=l-.027,wr=min(.122,.137*scale)
      bar(post,0,axle,wh,0,axle,.023,coal)
      for(let j=0;j<20;j++){
        const A=2*PI*j/20,B0=A+PI/10,V=wr*cos(A),Y=axle+wr*sin(A)
        bar(wh,V,Y,wh,wr*cos(B0),axle+wr*sin(B0),.0105,leg)
        if(j%5===0)bar(wh,0,axle,wh,V,Y,.006,steel)
      }
      bar(wh,wr,axle,wh-.042,wr,axle,.014,walnut)
      // Folded pouring lip on the service side. Fit a tapered channel and cheeks.
      const lip=(u,v,y)=>{const [X,Z]=p(u*scale,R+v*scale);return [X,y,Z]}
      const ch=[lip(-.088,-.026,.858),lip(.088,-.026,.858),lip(.045,.074,.813),lip(-.045,.074,.813)]
      surface('prop',ch,nickel,[0,.91,.41])
      for(const sign of duo)surface('prop',[lip(sign*.088,-.026,.858),lip(sign*.045,.074,.813),lip(sign*.045,.074,.848),lip(sign*.088,-.026,.869)],steel,[sign*cos(a),0,sign*sin(a)])
      for(let j=0;j<12;j++){
        const t=j*2.4+.43*k,q=R*(.20+.046*j),sx=q*cos(t),sz=q*sin(t)
        oval(sx,sz,.824,.034*scale,.049*scale,.012,[green,cream,rust,beige][(j+3*k)%4])
      }
      const working=n==='tilt'&&(k===1||k===3)
      const U=working?.153:R*.74,V=working?.544:R*.73,Y=working?1.018:.939
      c(-.077,0,.829,.064*scale,.016,steel)
      c(-.077,0,.845,.048*scale,.004,nickel)
      bar(-.077,0,.844,U,V,Y,.009,steel)
      bar(U*.71-.022,V*.71,.844+(Y-.844)*.71,U,V,Y,.017,walnut)
      const handle=[...p(U,V),Y]
      ;(audit.kettles??=[]).push({room,n,x,z,diameter,base,depth,top,was:.632+.51*scale,handle,working})
      break
    }
    case 'toryeom':
      hotbase(.623);stove(0,0,.624,.546,'#D4A963')
      bar(-.068,.023,1.027,.244,-.241,1.238,.009,steel);c(-.068,.023,1.025,.071,.018,steel);break
    case 'burner':{
      if(r===14){hotbase(.476);spread(.852,.583,3,2,(i,j)=>stove(i,j,.476,.25,beige));break}
      hotbase()
      const nx=L>1.15?4:3
      tileRows(L-.04,nx,(u,j)=>stove(u,.011,.85,.267,j%2?red:tan))
      break
    }
    case 'wok':
      hotbase(.765);c(0,0,.764,.335,.105,coal);oval(0,0,.83,.65,.65,.253,ink);c(0,0,1.0,.322,.102,ink);tub(0,0,1.102,.323,.008,brown,ink)
      spread(.331,.322,5,4,(i,j,o)=>oval(i,j,1.12,.076,.089,.045,[green,red,bread,cream][o%4]))
      bar(.252,.17,1.071,.393,.39,1.176,.023,walnut)
      break
    case 'noodles':
      hotbase();pan(0,0,.85,L-.078,D-.084,coal)
      spread(L-.108,D-.104,k===12?4:3,k===12?3:2,(i,j,o)=>{
        tub(i,j,.914,.087,.097,o%3?cream:tan);bar(i+.066,j,1.01,i+.09,j+.085,1.159,.011,metal)
        b(i+.089,j+.081,1.133,.033,.038,.104,dark)
      });break
    case 'fryer':
      hotbase(.795);fry(0,-.021,.795,L-.035,D-.174);break
    case 'steamRice':{
      bench(1.49)
      for(let m=0;m<3;m++){
        let Y=.18+m*.415
        b(0,h+.011,Y,L-.074,.035,.397,steel)
        b(0,h+.035,Y+.175,L-.208,.037,.044,coal)
        b(0,h+.045,Y+.18,L-.26,.035,.033,cold)
        b(l-.125,h+.039,Y+.31,.107,.009,.055,dark)
        b(l-.142,h+.044,Y+.33,.044,.01,.016,green,'glow')
      }break
    }
    case 'spinner':{
      c(0,0,.045,.32,.77,nickel);tub(0,0,.815,.35,.053,green);b(.21,-.15,.93,.138,.122,.234,steel)
      b(0,0,.968,.52,.07,.066,steel);break
    }
    case 'return':case 'trayCart':{
      for(let s of duo)for(let j of duo){
        let x=s*(l-.033),z=j*(h-.03)
        b(x,z,.093,.029,.029,.945,metal);oval(x,z,.009,.063,.087,.094,dark)
      }
      for(let m=0;m<3;m++)b(0,0,.142+m*.33,L,D,.042,nickel)
      if(n==='trayCart'){
        for(let j=0;j<8;j++)b(-.082,0,.844+.021*j,.364,.29,.019,steel)
        for(let j=0;j<4;j++)b(-.218+.089*j,-.05,1.011,.075,.1,.01,nickel)
        for(let s of duo){tub(.216,.129*s,.846,.076,.125,ink)
          for(let j=-2;j<3;j++)c(.216+.019*j,.129*s,.958,.007,.115+j*.01,steel)}
      }else{
        for(let j=0;j<3;j++)for(let s of duo)pile(.25*s,0,.184+.33*j,.143,ivory,j+4)
      }break
    }
    case 'rice':
      bench();tileRows(L,L>1?2:1,u=>{
        tub(u,0,.85,.21,.278,cream,ivory);oval(u,0,1.135,.439,.44,.121,cold);b(u,0,1.241,.145,.039,.029,coal)
        b(u,.204,.907,.131,.02,.083,coal);b(u,.218,.933,.078,.007,.029,green,'glow')
      });break
    case 'stock':case 'snack':case 'spicy':case 'warmer':{
      hotbase();let id={stock:2,snack:3,spicy:1,warmer:10}[n]
      if(n==='warmer'){
        pan(0,0,.85,L-.05,D-.063,tan)
        spread(L-.117,D-.151,19,2,(i,j,t)=>b(i,j,.911,.035,.184,.037,t%3?gold:bread))
        tileRows(L-.135,3,u=>b(u,0,1.298,.183,.342,.033,gold,'glow'))
      }else samples(id,0,0,.85)
      if(n==='snack'||n==='warmer')guard(0,0,.85,L-.043,D-.082,.505)
      break
    }
    case 'griddle':case 'grill':
      hotbase()
      pan(0,0,.852,L-.042,D-.037,ink)
      spread(L*.901,D*.872,3,2,(i,j,o)=>{
        c(i,j,.912,.11,.044,brown)
        if(o%2)b(i,j,.956,.174,.169,.013,k?beige:gold)
        else for(let t=-1;t<=1;t++)b(i+t*.045,j,.955,.011,.124,.005,'#422A23')
      })
      if(n==='grill'){b(0,-h+.044,.913,L,.067,.417,metal);b(0,0,1.297,L,D,.07,cold);b(0,0,1.285,L*.83,D*.683,.012,peach,'glow')}
      break
    case 'toast':
      bench();b(0,0,.85,.623,.456,.364,steel);b(0,.229,.887,.538,.013,.169,ink)
      for(let s of duo)oval(s*.124,.231,.901,.195,.19,.084,bread)
      break
    case 'bowls':case 'cups':
      bench();spread(L-.117,D-.096,Math.floor(L/.222),2,(i,j,t)=>pile(i,j,.85,n==='cups'?.068:.103,n==='cups'?steel:ivory,6+t%6))
      if(r===19){b(0,h+.005,.218,L-.04,.036,.548,steel);b(0,h+.031,.656,.33,.033,.032,ink);b(.114,h+.031,.513,.129,.012,.067,blue)}
      break
    case 'dough':case 'flour':case 'dry':case 'rack':{
      if(n==='dry'||n==='rack'){
        let steps=n==='rack'?15:4
        for(let s of duo)for(let j of duo){b(s*(l-.033),j*(h-.03),.075,.029,.029,1.716,metal);b(s*(l-.033),j*(h-.03),.006,.058,.076,.094,ink,'fish')}
        for(let m=0;m<steps;m++){
          const y=.159+m*(1.62/steps)
          b(0,0,y,L-.021,D-.022,.023,n==='rack'?nickel:cold)
          if(n==='rack'){
            if(m%2===0)tileRows(L-.048,3,i=>oval(i,0,y+.023,.168,.383,.079,bread))
          }else tileRows(L-.074,max(2,floor(L/.23)),(i,j)=>{
            const tone=[ivory,cream,beige,steel][(j+m)%4]
            if(m%2){c(i,0,y+.023,.105,.203,tone);c(i,0,y+.226,.107,.031,red)}
            else{b(i,0,y+.023,.21,D*.71,.291,tone);b(i,D*.36,y+.093,.141,.013,.088,m===2?red:salad)}
          })
        }
      }else if(n==='flour'){
        b(0,0,.005,L-.06,D-.034,.102,walnut)
        spread(L-.09,D-.07,3,2,(i,j)=>{oval(i,j,.107,.263,.298,.61,ivory);b(i,j,.686,.204,.041,.036,beige);b(i,j+.139,.341,.128,.017,.138,'#A55A38')})
      }else{
        bench(.85,nickel,beige);spread(.68,.53,4,3,(i,j)=>oval(i,j,.85,.158,.151,.101,cream),-.294)
        b(.356,0,.85,.582,.5,.023,cream);bar(.327,-.315,.926,.327,.315,.926,.029,tan);bar(.327,-.186,.926,.327,.186,.926,.062,bread)
      }break
    }
    case 'roller':
      bench();b(0,-.124,.851,.523,.274,.423,ivory);b(0,.087,.853,.416,.389,.062,steel)
      for(let t=0;t<2;t++)bar(-.221,.031,.984+t*.139,.221,.031,.984+t*.139,.066,metal)
      tileRows(.359,19,i=>bar(i,.044,1.047,i,.267,.919,.006,cream))
      break
    case 'prep':case 'board':
      bench();b(-.131,.009,.852,L*.612,D*.63,.027,r===6?'#BBDBDF':beige)
      b(l-.188,.023,.855,.183,.376,.023,steel);b(l-.186,.176,.879,.049,.161,.028,walnut)
      if(r===6)fish(-.153,0,.879,2.5,nickel)
      else if(r===22){
        spread(.583,.392,3,2,(i,j)=>oval(i,j,.88,.162,.161,.118,cream),-.131)
        for(let i of duo)b(i*(l-.048),-h+.039,.85,.031,.028,1.123,metal)
        for(let y of [1.415,1.762]){
          b(0,-h+.172,y,L,.315,.033,cold)
          tileRows(L-.09,4,(i,j)=>{
            if(y>1.5){c(i,-h+.167,y+.033,.093,.185,ivory);c(i,-h+.167,y+.218,.101,.021,red)}
            else{oval(i,-h+.171,y+.034,.221,.231,.265,ivory);b(i,-h+.284,y+.108,.104,.009,.067,j%2?red:blue)}
          })
        }
      }
      else spread(.565,.291,7,3,(i,j,t)=>oval(i,j,.879,.065,.091,.035,t%3===0?green:t%2?peach:cream),-.12)
      break
    case 'crate':bench();pan(0,0,.851,L-.06,D-.061,ivory);tileRows(D-.11,4,v=>fish(0,v,.912,1.35,nickel));break
    case 'rollprep':
      bench();gn(0,-.142,.85,L-.049,.331,4,2,[cream,peach,green,gold])
      b(-.15,.166,.852,.513,.24,.011,beige)
      for(let j=-5;j<=5;j++)b(-.15+j*.044,.166,.863,.011,.216,.008,bread)
      bar(-.298,.126,.917,.034,.126,.917,.048,ink)
      pile(.265,.159,.85,.107,ivory,6)
      break
    case 'allium':case 'kimchi':case 'pho':case 'ramen':case 'veg':
      bench();gn(0,0,.85,L-.077,D-.084,4,2,{allium:[green,salad,ivory],kimchi:[red,peach,rust],pho:[pink,green,cream,salad],ramen:[cream,brown,green,gold],veg:[green,salad,red,pink]}[n]);break
    case 'ice':case 'deli':case 'cake':case 'gelato':{
      const sweet=n==='cake'||n==='gelato',sea=n==='ice',tone=sea?'#315568':sweet?r===24?'#353537':r===23?'#DCB6AD':oak:'#607449'
      b(0,0,.008,L-.09,D-.082,.113,coal);b(0,0,.121,L-.016,D-.016,sweet?.38:.553,tone)
      const Y=sweet?.501:.674
      b(0,0,Y,L,D,.042,nickel);b(0,h-.003,Y-.022,L,.014,.036,bronze)
      b(0,h+.003,Y+.022,L,.011,.011,ww,'glow')
      if(sweet){
        guard(0,0,Y+.042,L-.021,D-.026,.862)
        for(let m=0;m<3;m++){
          const yt=Y+.059+m*.281
          if(m)b(0,0,yt-.013,L-.074,D-.044,.013,glassTint)
          let count=m===0?5:7
          spread(L-.093,D-.119,count,2,(u,v,j)=>{
            if((j+m+k)%4===0||m===0&&r!==24)cakes(u,v,yt,m===0?1.22:.916)
            else{
              const tint=[pink,brown,cream,r===24?'#BEB4A9':salad][(j+k*m)%4]
              b(u,v,yt,.175,.249,.026,ivory);b(u,v,yt+.026,.119,.179,.079,tint);b(u,v,yt+.105,.112,.183,.016,cream)
              oval(u,v,yt+.121,.059,.062,.04,red)
            }
          })
        }
      }else if(sea){
        if(k>5)guard(0,0,.716,L-.027,D-.029,.501)
        for(let level=0;level<3;level++){
          const y=.719+(2-level)*.039,v=(level-1)*D*.306
          b(0,v,y,L-.079,D*.301,.057,'#DDEAEA')
          tileRows(L-.105,floor(L/.39),(u,j)=>{
            if(k%3!==2)fish(u,v,y+.057,1.61,[nickel,peach,'#6F828A',metal][(level+j+k)%4])
            else for(let o=-1;o<2;o++)oval(u+.112*o,v,y+.056,.117,.161,.054,o===1?beige:coal)
          })
        }
      }else{
        guard(0,0,.716,L-.025,D-.036,.51)
        gn(0,0,.718,L-.102,D-.156,5,2,k<2?[gold,rust,brown,red,peach]:dishes)
        if(k<2)tileRows(L*.841,4,u=>b(u,0,1.18,.138,.34,.024,'#FFC284','glow'))
      }
      tileRows(L-.104,5,u=>b(u,h+.01,Y-.078,.136,.011,.067,ivory))
      break
    }
    case 'tank':
      bench(.503,nickel,steel)
      for(let m=0;m<2;m++){
        const y=.503+.62*m
        b(0,0,y,L,D,.044,metal)
        b(0,-h+.03,y+.044,L-.039,.022,.549,'#397080')
        b(0,0,y+.047,L-.038,D-.038,.015,'#82ACB7')
        for(let s of duo){
          b((l-.012)*s,0,y+.049,.019,D,.542,glassTint)
          b((l-.015)*s,h-.013,y+.044,.025,.022,.575,steel)
        }
        b(0,h-.009,y+.044,L-.019,.014,.548,glassTint)
        tileRows(L-.143,4,(u,j)=>fish(u,.108*(j%2?1:-1),y+.164+.047*sin(j*1.83+k+m),1.771,k===5?'#829FA5':cold))
        b(0,0,y+.592,L,D,.027,metal);b(0,.224,y+.581,L-.045,.051,.011,'#CCFAFF','glow')
      }break
    case 'weigh':
      bench(.85,steel)
      for(let s of duo){
        let u=s*.327
        b(u,0,.85,.388,.417,.149,ivory);b(u,0,.999,.37,.32,.036,steel)
        b(u,-.176,1.008,.036,.032,.238,nickel);b(u,-.176,1.222,.279,.046,.116,coal)
        g.T(s<0?'  0.35 kg':'  0.75 kg',u,-.151,1.28,.199,.054,'#AAEBC0',dark)
      }break
    case 'shopPOS':
      desk(g,L,D,false);till(.21,-.014,.904)
      if(r===24){
        b(-.29,h+.008,.162,.562,.035,.595,nickel);b(-.29,h+.033,.439,.416,.022,.222,coal)
        for(let j=0;j<6;j++)b(-.29,h+.032,.211+j*.031,.414,.014,.01,coal)
      }
      for(let m=0;m<3;m++){
        b(-l+.22,.081,.904+m*.061,.298,.268,.058,r===23?pink:r===24?ivory:beige)
        b(-l+.22,.082,.962+m*.061,.033,.269,.003,r===23?ivory:brown)
      }
      break
    case 'coffee':
      desk(g,L,D,false)
      if(r===24){b(0,h+.005,.182,L-.066,.033,.523,steel);b(0,h+.029,.608,.406,.039,.033,dark);b(.237,h+.025,.479,.133,.019,.072,blue)}
      b(0,-.13,.904,.712,.315,.531,nickel);b(0,.032,.916,.711,.519,.036,coal);b(0,.109,1.262,.707,.331,.174,cold)
      for(let s of duo){
        const u=s*.184;c(u,.14,1.192,.063,.073,coal);b(u,.205,1.202,.028,.116,.023,dark)
        tub(u,.139,.951,.061,.106,brown,ivory)
        for(let j=-1;j<=1;j++)b(u+.037*j,.276,1.329,.021,.011,.029,j===1?green:coal)
        pile(u,0,1.436,.061,ivory,4)
      }
      break
    case 'wrap':
      desk(g,L,D,false)
      tileRows(L-.158,3,(u,j)=>{
        b(u,0,.904,.279,.32,.158,j===0?ivory:pink);b(u,0,1.062,.288,.323,.043,white)
        b(u,0,1.105,.033,.325,.003,red);b(u,0,1.107,.291,.03,.004,red)
        for(let s of duo)oval(u+.029*s,0,1.111,.064,.042,.041,cherry)
      });break
    case 'trays':
      desk(g,L,D,false)
      for(let m=0;m<9;m++)b(-.256,0,.905+m*.019,.433,.332,.018,m%2?walnut:oak)
      tileRows(.472,6,u=>{bar(u-.017,-.116,.923,u,.136,.969,.009);bar(u+.017,-.116,.923,u,.136,.969,.009)},.237)
      break
    case 'breadWall':case 'bread':case 'cookie':{
      const wall=n==='breadWall'||n==='cookie'&&!k
      const y=wall?.337:.696
      b(0,0,.005,L-.112,D-.092,.097,walnut);b(0,0,.102,L-.06,D-.049,y-.102,n==='cookie'?walnut:oak)
      if(wall){b(0,-h+.025,.323,L-.04,.047,1.296,oak);tileRows(L-.094,4,u=>b(u,-h+.052,.347,.033,.037,1.258,coal))}
      for(let j=0;j<(wall?3:1);j++){
        const Y=y+.43*j
        b(0,0,Y,L,D,.042,oak);b(0,h-.007,Y+.043,L,.029,.04,bronze)
        if(wall)b(0,h-.105,Y-.014,L-.083,.022,.015,ww,'glow')
        const cols=round(L/.612),rows=wall?1:2
        spread(L-.054,D-.043,cols,rows,(u,v,o)=>{
          let W=(L-.054)/cols-.024,H=(D-.043)/rows-.016
          for(let m=0;m<3;m++){
            const V=v+(m-1)*H/3,dY=Y+.045+(wall?(2-m)*H*.085:0)
            b(u,V,dY,W,H/3,.026,beige)
            if(n==='cookie'&&k){
              b(u,V,dY+.027,W-.055,H/3-.012,.078,o%2?pink:cream)
              b(u,V,dY+.105,.036,H/3-.01,.006,red)
            }else if((o+j)%3===0&&n!=='cookie'){
              oval(u,V,dY+.026,W*.93,H*.287,.077,bread)
              for(let j=-2;j<3;j++)b(u+j*.071,V,dY+.098,.014,.041,.006,cream)
            }else tileRows(W-.03,4,(i,s)=>{
              const tone=[gold,bread,brown,tan][(o+s+j)%4]
              oval(i,V,dY+.026,W*.229,H*.287,.101,tone)
              if(n==='cookie')c(i,V,dY+.122,.027,.011,brown)
            },u)
          }
          for(let s of duo)b(u+s*(W/2-.009),v,Y+.048,.014,H,.067,tan)
          b(u,v+H*.5,Y+.046,W,.021,.049,tan)
          b(u,v+H*.5+.013,Y+.051,.119,.008,.039,ivory)
        })
      }
      spot(x,z,L,D,ww,.26,a);break
    }
    case 'sheeter':{
      // Locked in the stowed position, with the belt ends folded up against the roller body.
      for(let u of duo)for(let v of duo){
        oval(u*.394,v*.348,.005,.119,.072,.126,coal)
        b(u*.394,v*.348,.079,.059,.064,.136,metal)
      }
      b(0,0,.153,.943,.87,.086,nickel)
      b(0,0,.239,.553,.646,.529,ivory)
      b(0,0,.767,.895,.978,.131,cold)
      for(let u of duo){
        const side=u*.514
        b(side,0,.914,.081,.831,.955,'#BAC0BB')
        for(let v of duo){
          b(side,v*.441,.845,.106,.051,1.06,ivory)
          b(side,v*.468,1.036,.077,.018,.058,dark)
          bar(side,v*.477,1.086,side,v*.477,1.791,.016,nickel)
          b(u*.584,v*.403,.872,.077,.064,.119,metal)
        }
        for(let y of [1.023,1.829])bar(side,-.418,y,side,.418,y,.062,steel)
        for(let j=0;j<5;j++)b(side+u*.046,0,1.102+j*.141,.009,.794,.018,steel)
      }
      for(let y of [1.006,1.238])bar(0,-.427,y,0,.427,y,.103,steel)
      for(let v of duo){
        b(0,v*.417,.811,.465,.117,.614,ivory)
        b(0,v*.488,1.032,.339,.033,.263,coal)
        b(0,v*.508,1.153,.21,.014,.096,blue)
        for(let u of duo)b(u*.071,v*.516,1.066,.045,.021,.045,u===1?green:red)
      }
      for(let j=-3;j<=3;j++)bar(j*.05,-.373,1.391,j*.05,.373,1.391,.009,nickel)
      bar(-.215,-.509,.981,.211,-.509,.981,.025,metal)
      bar(-.215,.517,.981,.211,.517,.981,.025,metal)
      break
    }
    case 'mixer':
      b(0,0,.039,L-.044,D-.045,.123,ivory);b(0,-.234,.162,.41,.291,1.101,ivory)
      b(0,0,1.134,.514,.701,.213,ivory);b(0,.353,1.155,.265,.023,.114,coal)
      tub(0,.102,.362,.29,.476,cream,nickel)
      bar(0,.074,.867,0,.074,1.137,.031,steel)
      for(let j=0;j<5;j++)bar(-.069,.043+.019*j,.881+j*.041,.058,.021+.019*j,.921+j*.042,.019,steel)
      break
    case 'proof':case 'deck':{
      const deck=n==='deck',tall=deck?2.17:1.921
      b(0,0,.023,L-.08,D-.072,.151,coal);b(0,0,.174,L,D-.058,tall-.184,nickel)
      const levels=deck?3:2
      for(let j=0;j<levels;j++){
        const y=.231+(tall-.38)*j/levels,H=(tall-.398)/levels
        b(0,h-.027,y,L-.038,.036,H-.023,cold)
        b(-.061,h-.005,y+.049,L-.212,.017,H-.194,ink)
        for(let i=0;i<3;i++)b(-.061,h+.005,y+.088+i*.081,L-.244,.006,.018,deck?'#DD9A58':'#8F8061')
        b(-.061,h+.003,y+H-.113,L-.246,.048,.042,coal)
        b(l-.082,h-.003,y+.063,.093,.028,H-.168,dark)
        for(let i=0;i<3;i++)b(l-.082,h+.011,y+.124+i*.075,.045,.013,.041,[green,gold,steel][i])
      }
      b(0,0,tall-.105,L,D,.105,cold);break
    }
    default:throw Error('Unhandled 19.11 shop fitting '+n)
  }
 }
}
