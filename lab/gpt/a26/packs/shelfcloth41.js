/* AN'S 41 – Hanging and folded stock. Keep Goods40A, seasonal dye, printed art and picking intact. */
;(function(G){
'use strict'
const api=G.Goods40A
if(!api||G.ANS_SHELF41||new URLSearchParams(G.location?.search||'').get('shelfcloth41')==='0')return
const {min,max,abs,sin,cos,atan2}=Math,stats={}
function hash(s){
 let k=13
 for(let i=0;i<s.length;i++)k=Math.imul((k^s.charCodeAt(i)),16777619)
 return (k^(k>>>15))>>>0
}
function pigment(k){
 // Alternate nearby warm and cool dye lots without changing the collection.
 let h=hash(k+'lot'),a=(h&255)/255-.5,b=(h>>>8&255)/255-.5
 return [1+a*.171+b*.10,1+a*.117-b*.072,1+a*.148-b*.162]
}
function pieces(stock,groups,pos,col){
 const parts=[]
 for(const g of groups){
  const r=stock[g.row],items=r?.sku
  if(!items)continue
  const hang=items.filter(s=>/^(짧은옷|긴옷|바지)$/.test(s[2]))
  const fold=items.filter(s=>/^(좁?갠옷)$/.test(s[2]))
  if(!hang.length&&!fold.length)continue
  // A single retail group can contain both accessories and several distinct garments.
  // Inspect the baked panels before Goods40A adds finish bits to the material byte.
  let parent=null,i=g.v,stop=i+g.nv,prev=0,pn=0,num=0
  while(i<stop){
   const j=i*4,k=col[j+3]
   let end=i+1
   while(end<stop&&col[end*4+3]===k&&col[end*4]===col[j]&&col[end*4+1]===col[j+1]&&col[end*4+2]===col[j+2])end++
   const n=end-i
   const sleeve=hang.length&&n===20&&(k===1||k===3)&&prev===1&&(pn===10||pn===26)
   const body=hang.length&&(sleeve||n===24&&prev===6&&pn===11&&(k===1||k===3))
   const stack=fold.length&&k===1&&(n===32||n===24)&&end+8<=stop&&col[4*end+3]===1
   if(body||stack){
    let x=0,z=0,y0=Infinity,y1=-Infinity
    for(let v=i;v<end;v++){
     x+=pos[3*v];z+=pos[3*v+2];const y=pos[3*v+1]
     y0=min(y0,y);y1=max(y1,y)
    }
    x/=n;z/=n
    const h=y1-y0
    if(body?h>(sleeve?.07:.207)&&h<1.84:h>.015&&h<.163){
     // Fit the two panel axes in the display's local frame, including curved and crossed rails.
     let m=0,b=0
     for(let v=i;v<end;v++){
      let X=pos[3*v]-x,Z=pos[3*v+2]-z,U=g.c*X-g.s*Z,V=g.s*X+g.c*Z
      m+=U*U-V*V;b+=2*U*V
     }
     let angle=.5*atan2(b,m)
     if(body&&angle<-.7854)angle+=Math.PI
     if(stack&&abs(angle)>.7854)angle+=angle>0?-Math.PI/2:Math.PI/2
     const c=g.c*cos(angle)+g.s*sin(angle),s=g.c*sin(angle)-g.s*cos(angle)
     let lo=Infinity,hi=-Infinity,near=Infinity,far=-Infinity
     for(let v=i;v<end;v++){
      let X=pos[v*3]-x,Z=pos[v*3+2]-z,U=X*c+Z*s,V=-X*s+Z*c
      lo=min(lo,U);hi=max(hi,U);near=min(near,V);far=max(far,V)
     }
     let w=hi-lo,d=far-near
     if(body?w>(sleeve?.048:.10)&&d<.14&&w>d*(sleeve?1.08:1.8):w>.092&&d>.085&&w<.70&&d<.61){
      const list=body?hang:fold
      const spec=list[min(list.length-1,Math.floor(g.num*list.length/max(1,list.length+1)))]
      const key=sleeve&&parent?parent:r.name+'/'+g.row+'/'+g.num+'/'+num++,seed=hash(key)
      if(!sleeve)parent=key
      const label=spec[1]||'',trouser=body?hang.every(a=>a[2]==='바지')||w<.283&&hang.some(a=>a[2]==='바지'):
       fold.every(a=>/바지|치마|스커트|타이츠/.test(a[1]))
      const knit=/니트|털실|골지|스웨터|가디건|뜨개/.test(label),denim=/데님|진청|청바지|청재킷/.test(label)
      const code=knit?0:denim?2:k===3||/단추|셔츠|재킷|남방|코트|외투|블라우스|자켓/.test(label)?1:seed%3===1?1:0
      const style=sleeve?14:trouser?(body?13:15):(body?7:10)+code
      parts.push({i,end,x,z,y0,h,c,s,lo,w,near,d,body,style,key,seed,row:g.row,num:g.num})
     }
    }
   }
   prev=k;pn=n;i=end
  }
 }
 return parts
}

// Use the finish nibble above the six product finishes and the unused UV pair of plain cloth.
// Art decals, woven prints, metal fittings and timber hangers keep all their original channels.
function dress(list,pos,col,uv){
 for(const part of list){
  const {i,end,x,z,y0,h,c,s,lo,w,near,d,body,style,key,seed}=part
  const ink=pigment(key)
  for(let j=i;j<end;j++){
   const t=4*j,k=col[t+3]&15
   if(k!==1&&k!==3)continue
   const X=pos[j*3]-x,Z=pos[j*3+2]-z
   let u=(X*c+Z*s-lo)/w,side=(-X*s+Z*c-near)/d,rise=(pos[j*3+1]-y0)/h
   const v=body?1-rise:side
   col[t+3]=k+16*style
   uv[2*j]=Math.round((.005+.98*u+(seed&1))*32768)
   uv[2*j+1]=Math.round((.005+.98*v+((seed>>>1)&1))*32768)
   for(let ch=0;ch<3;ch++){
    const old=col[t+ch]*(body?1:.81+.19*min(1,rise*2.6))
    col[t+ch]=min(255,max(0,Math.round(old*ink[ch]+((seed>>4&15)-7.5)*.63)))
   }
  }
 }
}
const finish40=api.finish,item40=api.item4
api.finish=function(T,f,plan,what,stock,groups,pos,col,uv){
 const panels=pieces(stock,groups,pos,col)
 finish40(T,f,plan,what,stock,groups,pos,col,uv)
 dress(panels,pos,col,uv)
 const logs={hanging:0,folded:0,sleeves:0}
 for(let p of panels)logs[p.style===14?'sleeves':p.body?'hanging':'folded']++
 stats[f+'F']=logs
}
api.item4=function(q,s,e,item,g){
 item40(q,s,e,item,g)
 if(!(g==='갠'||g==='옷')||!/^#[0-9a-f]{6}$/i.test(item.dyed))return
 item.cloth41=/바지|걸브라|치마|스커트/.test(s.form)||s.has?.(/바지|스커트|치마/)?4:
  s.has?.(/니트|골지|카디건|가디건|뜨개|스웨터/)?1:s.has?.(/데님|진청/)?3:2
 const key=[q.room,s.번호,item.position,item.depthIndex,item.layer].join('/'),ink=pigment(key)
 let dye=''
 for(let n=0;n<3;n++)dye+=min(255,Math.round(parseInt(item.dyed.slice(n*2+1,n*2+3),16)*ink[n])).toString(16).padStart(2,'0')
 item.dyed='#'+dye
 const k=stats['4F']||(stats['4F']={hanging:0,folded:0})
 k[g==='옷'?'hanging':'folded']++
}

const weave41=`
// Local garment coordinates. +t points towards the hem. fwidth filters individual threads only.
{
 vec2 pt41=panel41;
 float u=pt41.x-.5,v=pt41.y,a=abs(u);
 float w=max(.0001,max(step41.x,step41.y));
 float grain=1.-smoothstep(.0028,.012,w);
 float stitches=1.-smoothstep(.009,.046,w);
 float detail=1.-smoothstep(.025,.125,w);
 float rnd=fract(seed41*17.17+.18);
 float material=floor(mod(type41,3.));
 bool rib=material<.5,jean=material>1.5;
 float x=u+.008*sin(13.*v+4.*rnd)+.012*sin(19.*v-7.*u)*u;
 float y=v+.007*sin(14.*u+2.*rnd)+.004*sin(23.*v+11.*u);
 float spun=0.;
 if(grain>0.){
  float fuzz=fract(52.982*fract(dot(floor(vec2(x*142.,y*191.)),vec2(.06711,.005837))))-.5;
  if(rib){
   float loop=abs(fract(x*65.)-.5);
   spun=.071*cos(408.4*x)+.051*cos(486.*y+5.8*loop)+.05*fuzz;
  }else if(jean){
   spun=.089*cos(768.*(x-.67*y))+.046*cos(866.*(x+.61*y))+.061*fuzz;
  }else{
   float p=cos(876.*x),q=cos(921.*y);
   spun=.039*(p+q)+.041*p*q+.061*fuzz;
  }
 }
 float fold=0.;
 if(drop41){
   float ridge=x*(1.20-.28*v)+.014*sin(5.3*y+3.*rnd)+.019*sin(12.*v+7.*u);
   float pin=sin(ridge*(37.+9.*rnd)+5.*rnd)+.44*sin(ridge*76.+7.*y)+.22*sin(ridge*121.+2.6);
   float pleat=smoothstep(.01,.36,v)*(.67+.33*smoothstep(.02,.29,a));
   float waist=y-.68-.33*a+.025*sin(12.*x+4.*rnd);
   fold+=pleat*(.089*pin-.09*max(0.,-pin));
   fold+=.057*sin(88.*waist)*max(0.,1.-abs(waist)*6.4);
   float arm=y-.253-.94*(a-.319);
   fold-=.182*max(0.,1.-abs(arm)/.047)*smoothstep(.20,.325,a);
   fold+=.068*max(0.,1.-abs(arm+.043)/.048)*smoothstep(.20,.325,a);
   float hem=abs(y-.946);
   fold+=.092*max(0.,1.-hem/.021)-.177*max(0.,1.-abs(hem-.013)/.009);
   fold-=.073*smoothstep(.44,.5,a);
 }else{
   // Compression along the fold, rolled-under sides and the second layer under the lip.
   float along=y+.041*sin(6.*x+4.*rnd)+.026*u;
   float trough=.73+.032*sin(6.7*rnd);
   float turn=along-trough;
   float foldX=a-.345+.026*sin(7.*y+4.*rnd);
   fold+=.052*sin(31.*along)+.023*sin(57.*along+3.*rnd);
   fold+=.128*max(0.,1.-abs(turn+.038)/.06)-.187*max(0.,1.-abs(turn)/.034);
   fold+=.062*sin(51.*foldX)-.168*max(0.,1.-abs(foldX)/.038);
   fold-=.147*smoothstep(.409,.51,a);
   fold-=.121*smoothstep(.92,1.01,v);
 }
 float work=0.;
 if(front41>.1&&detail>0.){
   float neck=drop41?.16:.21;
   float rim=length(vec2(x,v*1.13)) - neck;
   float seam=abs(rim);
   float round41=.14*(1.-smoothstep(.013,.038,seam))-.34*(1.-smoothstep(.001,.018,abs(rim+.012)));
   round41-=.36*(1.-smoothstep(-.058,-.01,rim));
   if(rib||!open41){
    work+=round41+.085*stitches*max(0.,1.-seam/.028)*cos(420.*x);
   }else{
    float stop=drop41?.95:jean?.95:.625;
    float start=drop41?.135:.162;
    float band=smoothstep(start-.008,start+.018,v)*(1.-smoothstep(stop-.02,stop,v));
    float flap=abs(x);
    float dots=smoothstep(-.44,.12,cos(362.*v))*stitches;
    float edge=1.-smoothstep(.002,.008+.43*w,abs(flap-.032));
    work+=band*(.102-.294*edge+.106*dots*edge)*max(0.,1.-smoothstep(.03,.056,flap));
    work-=.125*band*(1.-smoothstep(.003,.013,abs(x-.037)));
    float pitch=drop41?.136:.216;
    float off=fract((v-start-.074)/pitch+.5)-.5;
    vec2 local41=vec2(x,off*pitch*(drop41?1.51:1.));
    float button=length(local41);
    float size41=drop41?.016:.0215;
    float hole=length(vec2(max(0.,abs(x-.012)-.019),local41.y));
    float button41=(1.-smoothstep(.68*size41,size41+.22*w,button))*band;
    work-=band*(.31*(1.-smoothstep(.001,.005+.24*w,hole))+.33*(1.-smoothstep(.011,.032,length(local41-vec2(.004,.008)))));
    work+=button41*(.54-.13*local41.y/size41+.28*(1.-smoothstep(.002,.007,length(local41+.005))));
    float t=v/(drop41?.209:.264);
    float tip=drop41?.164:.211;
    float in41=max(.006,(1.-t)*tip);
    float out41=tip*1.33-.077*t;
    float border=max(max(in41-flap,flap-out41),.57*(v-(drop41?.232:.274)+.65*abs(flap-.11)));
    float lapel=1.-smoothstep(-.005,.006+.4*w,border);
    work+=.94*round41;
    work-=.33*(1.-smoothstep(.002,.032,abs(border-.015)))*smoothstep(.04,.12,v);
    work=mix(work,.178-.526*(flap-in41)+.102*(1.-smoothstep(.003,.014,abs(border+.012))),lapel);
    if(jean&&drop41){
     float pocket=abs(v-.332-.22*abs(flap-.192));
     work-=.169*(1.-smoothstep(.004,.015+.3*w,pocket))*max(0.,1.-smoothstep(.081,.09,abs(flap-.192)));
    }
   }
 }
 float shade41=clamp(1.+grain*spun+.84*fold+front41*detail*work,.46,1.54);
 col=col*shade41+sqrt(max(col,vec3(0.)))*max(0.,shade41-1.)*.164;
}`


// 2F / 3F share the baked display format. 4F has instanced local coordinates instead.
api.surface+=`
    vec2 packed41=vec2(st.x,1.-st.y);
    vec2 footprint41=fwidth(packed41)/.98;
    if(style40>6.5){
     bool drop41=style40<9.5||(style40>12.5&&style40<14.5);
     vec2 panel41=(fract(packed41)-.005)/.98;
     vec2 step41=footprint41;
     float type41=mod(style40-7.,3.);
     float seed41=dot(floor(packed41),vec2(.163,.281));
     float front41=drop41?1.-smoothstep(.38,.8,abs(n.y)):smoothstep(.45,.83,n.y);
     bool pants41=style40>12.5;
     bool open41=type41>.5;
     if(pants41)front41=0.;
     ${weave41}
    }`
api.shader4+=`
    vec2 step41=fwidth(uv);
    bool pile41=code==20.&&grid.z>40.5;
    float part41=pile41?grid.z-40.:grid.y-40.;
    if(pile41||part41>.5&&(code==1.||code==2.||code==3.||code==4.)){
     bool drop41=code!=2.&&!pile41;
     vec2 panel41=vec2(uv.x,1.-uv.y);
     float type41=min(2.,part41-1.);
     float seed41=seed;
     if(pile41){
      float height41=clamp(p.y,0.,.9999)*max(1.,grid.y);
      float layer41=floor(height41);
      seed41=fract(seed+.313*layer41);
      if(abs(face.y)<.72){
       float level41=fract(height41+.012*sin(10.*uv.x+seed41*7.));
       panel41.y=1.-level41;
       step41.y*=max(1.,grid.y);
       float val41=sin(layer41*2.38+seed41*3.2);
       col*=vec3(1.+.063*val41,1.+.014*val41,1.-.043*val41);
       col*=.88+.15*smoothstep(.0,.32,level41);
      }
     }
     bool pants41=part41>3.5||code==3.||code==4.||code==2.&&grid.z>.5;
     bool open41=code==1.?grid.x>.5:feat!=1.&&feat!=3.;
     float front41=pants41?0.:drop41?smoothstep(.48,.89,face.z):smoothstep(.58,.86,face.y);
     ${weave41}
    }`
G.ANS_SHELF41=Object.freeze({stats,pieces})
})(window)
