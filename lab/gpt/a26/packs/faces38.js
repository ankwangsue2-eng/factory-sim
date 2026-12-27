/* AN’S · faces38 | ci/33 · C | portrait controls in native millimetres
   사람 번호에서 한 번 생성. 기본 얼굴·머리·옷·원본 그리기 경로는 옷장34가 결정한다. */
;(function(G){
'use strict'
if(G.ANS_FACES38?.version===38)return
// eye half-distance, eye / brow / nose / lip / chin Y, amplitude, reference width
const anchors={
 guest_01:[33,1569,1586,1524,1498,1454,1,120],
 guest_02:[33,1568,1584,1524,1494,1449,1,126],
 guest_03:[31,1562,1582,1525,1502,1461,1,126],
 guest_04:[32,1565,1584,1520,1497,1453,0.84,126],
 guest_05:[29,1567,1588,1529,1499,1455,1,122],
 guest_06:[30,1564,1586,1522,1497,1452,1,125],
 guest_07:[30,1571,1588,1530,1496,1445,1,122],
 guest_08:[33,1568,1588,1526,1497,1451,1,123],
 guest_09:[33,1572,1589,1525,1498,1455,1,117],
 guest_10:[31,1569,1589,1521,1496,1444,0.92,133],
 guest_11:[35,1563,1583,1520,1492,1448,0.48,156],
 guest_12:[34,1564,1582,1517,1490,1444,0.48,153],
 guest_13:[33,1569,1587,1526,1498,1456,1,130],
 guest_14:[32,1573,1593,1529,1503,1456,1,124],
 guest_15:[29,1568,1589,1526,1499,1456,1,121],
 guest_16:[31,1574,1591,1537,1506,1456,1,123],
 guest_17:[34,1568,1587,1526,1499,1456,1,128],
 guest_18:[31,1574,1587,1530,1502,1457,1,125],
 guest_19:[28,1568,1588,1526,1498,1456,1,121],
 guest_20:[31,1573,1595,1530,1503,1456,1,123],
 brand:[28,1569,1589,1529,1500,1456,1,115],
 desk:[33,1574,1592,1529,1501,1456,0.84,124],
 security:[31,1576,1593,1530,1504,1457,1,126],
 cook:[32,1576,1578,1537,1488,1456,1,132],
 clean:[29,1572,1593,1529,1501,1456,1,122],
 tech:[32,1574,1588,1530,1503,1456,1,125],
 valet:[32,1571,1589,1530,1501,1456,1,124],
 parking:[31,1575,1596,1530,1504,1456,0.84,124],
 cinema:[33,1568,1596,1522,1498,1456,1,130],
 office:[34,1571,1587,1526,1500,1456,1,129],
 guest_26:[33,1571,1590,1526,1500,1458,1,120],
 guest_27:[34,1574,1589,1531,1502,1456,1,126],
 guest_21:[40,1567,1587,1526,1507,1473,0.48,182],
 guest_22:[36,1568,1588,1521,1498,1459,0.48,162],
 guest_23:[36,1568,1586,1527,1495,1461,0.48,150],
 guest_24:[35,1569,1590,1525,1507,1471,0.48,145]
}
// The original atlas, rest pose, skinning and light equation stay in use.
// All distances in the local face field below are millimetres.
const vertex38=`
uniform highp sampler2D people38;
uniform highp sampler2D anchors38;
varying highp vec4 detail38;
varying highp vec4 features38;
float bell38(float x){float a=max(1.-x*x,0.);return a*a;}
void portrait38(inout vec3 p,inout vec3 n,int row,int slot,out vec3 tint){
 vec4 a=texelFetch(people38,ivec2(0,row),0)*2.-1.;
 vec4 b=texelFetch(people38,ivec2(1,row),0)*2.-1.;
 vec4 c=texelFetch(people38,ivec2(2,row),0)*2.-1.;
 vec4 d=texelFetch(people38,ivec2(3,row),0)*2.-1.;
 vec4 r=texelFetch(anchors38,ivec2(0,slot),0);
 vec4 t=texelFetch(anchors38,ivec2(1,slot),0);
 float amp=t.z;
 tint=vec3(1.);if(amp<=0.)return;
 vec3 q=p*1000.;float x=abs(q.x),side=sign(q.x),y=q.y,z=q.z;
 float front=smoothstep(7.,68.,z),margin=1.-smoothstep(1596.,1645.,y);
 float sideMask=smoothstep(-20.,38.,z)*margin;
 float e=x-r.x,ey=y-r.y,ny=y-r.w,ly=y-t.x,cy=y-t.y;
 float eye=bell38(e/26.)*bell38(ey/20.)*front;
 float brow=bell38(e/30.)*bell38((y-r.z)/17.)*front;
 float nose=bell38(x/24.)*bell38(ny/32.)*front;
 float tip=bell38(x/16.)*bell38(ny/20.)*front;
 float mouth=bell38(x/43.)*bell38(ly/20.)*front;
 float jaw=bell38((cy-26.)/69.)*sideMask;
 float chin=bell38(cy/52.)*sideMask;
 float cheek=bell38((x-43.)/42.)*bell38((ny+5.)/46.)*sideMask;
 float bone=bell38((x-51.)/36.)*bell38((ey+21.)/42.)*sideMask;
 vec3 dp=vec3(0.);
 dp.x=side*((1.32*a.x+.062*a.y*e)*eye+.56*a.x*brow)
    +q.x*(.125*b.x*nose+.135*c.x*mouth+.067*c.z*jaw+.046*d.y*bone+.024*d.x*cheek);
 dp.y=eye*(ey*a.y*.108+.095*e*a.z+.75*a.w)+brow*2.8*a.w
    -3.25*b.y*nose+mouth*(ly*.158*c.y-1.22*b.y+1.45*b.w)-5.35*c.w*chin;
 dp.z=tip*(3.9*b.z)+cheek*3.5*d.x+bone*2.1*d.y+chin*(1.9*c.z+.65*c.w)+mouth*(1.15*c.y);
 dp*=amp;
 // 형상과 피부 기준점은 같은 줄에서 읽는다. 쇄골, 목, 머리 관절은 변형하지 않는다.
 vec4 shape38=texelFetch(people38,ivec2(5,row),0);
 vec4 life38=texelFetch(people38,ivec2(6,row),0);
 vec4 link38=texelFetch(people38,ivec2(4,row),0);
 vec4 style38=texelFetch(people38,ivec2(7,row),0)*2.-1.;
 vec3 form38=shape38.xyz*2.-1.;
 if(link38.z>.01){
  dp.x+=q.x*(.097*form38.x*jaw+.054*form38.z*cheek+.032*life38.y*bone)
         +side*link38.z*(1.04*style38.y*eye+.055*e*style38.z*eye+.12*x*style38.z*mouth);
  dp.y+=-6.3*form38.y*chin+(3.25*life38.y-2.1*life38.x)*brow-1.6*life38.x*eye
         +link38.z*(2.1*style38.y*brow+.092*style38.w*e*eye+(.18*ly*style38.w-1.7*style38.x)*mouth);
  dp.z+=cheek*(3.2*form38.z-2.8*shape38.w)+bone*2.6*shape38.w+chin*(2.1*form38.x+1.15*form38.y)
         +link38.z*(tip*2.5*style38.w+mouth*1.6*style38.z);
 }

 float mark=.5*(mod(floor((d.z+1.)*127.5+.5),2.)+fract(a.x*3.7+b.z*7.4+c.y*5.9+.476));
 // Byte 16 contains two 4-bit values. No extra texture for ageing.
 float packed38=floor((d.w+1.)*127.5+.5);
 float age=floor(packed38/16.)/15.;
 d.w=mod(packed38,16.)/7.5-1.;
 float skew=(mark<.5?-1.:1.)*side;
 dp.xy+=amp*vec2(.28*sideMask*chin+.13*eye,skew*(.45*brow+.27*eye+.37*mouth+.18*cheek));
 p+=.001*dp;
 // Mild normal correction for the change of breadth.
 n=normalize(n*vec3(1.-dp.x*side/max(x,28.),1.-.12*dp.y/34.,1.));
 tint=vec3(1.)+d.z*vec3(.073,.133,.154)*smoothstep(.0,.78,front+.22*sideMask);
 detail38=vec4(r.xy,r.z,d.w);
 features38=vec4(mark,age,t.x,r.w);
}
`
const fragment38=`
varying highp vec4 detail38;
varying highp vec4 features38;
float gauss38(float x){return exp2(-x*x);}
float grain38(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
uniform highp sampler2D people38,anchors38;
uniform highp vec2 grid;
float curve38(float x){float a=max(0.,1.-x*x);return a*a;}
// 원본 머리·눈매·입술별 기준점을 1024 좌표계에서 대응시킨다. 타일 밖과 채도가 다른 경계는 제외.
vec3 selectSkin38(vec3 base,int row){
 vec4 link=texelFetch(people38,ivec2(4,row),0);
 if(link.z<.01)return base;
 vec2 sheet=vT.xy*grid,cell=floor(sheet);
 int here=int(cell.x+cell.y*grid.x+.5);
 vec4 r=texelFetch(anchors38,ivec2(2,here),0);
 vec2 local=fract(sheet)*1024.;
 float x=abs(local.x-516.),side=sign(local.x-516.),y=local.y,e=x-r.x,dy=y-r.y,mouth=y-r.w;
 vec2 dx=dFdx(vT.xy),dd=dFdy(vT.xy);
 bool upper=dy<64.;
 float mask=upper?(1.-smoothstep(109.,136.,x))*smoothstep(-17.,-6.,y-r.z)*(1.-smoothstep(30.,56.,dy)):
   (1.-smoothstep(85.,137.,x))*smoothstep(-65.,-34.,mouth)*(1.-smoothstep(36.,71.,mouth));
 if(r.x<1.)return base;
 // 콧방울, 콧대, 코끝을 자기 얼굴에서만 움직인다. 인중에서 원위치로 돌아온다.
 float sn=curve38((mouth+61.)/42.)*curve38(x/71.);
 if(sn>.001){
  vec4 nose=texelFetch(people38,ivec2(1,row),0)*2.-1.;
  vec2 noseUV=local+sn*vec2(-side*x*.182*nose.x,-5.6*nose.y);
  base=textureGrad(map,(cell+noseUV/1024.)/grid,dx,dd).rgb;
  mask*=1.-smoothstep(.05,.42,sn);
 }
 if(mask<.001)return base;
 float src=floor((upper?link.x:link.y)*255.+.5);
 vec4 other=texelFetch(anchors38,ivec2(2,int(src)),0);
 vec4 style=texelFetch(people38,ivec2(7,row),0)*2.-1.;
 vec4 life=texelFetch(people38,ivec2(6,row),0);
 vec2 uv;
 if(upper){
  vec4 eyes=texelFetch(people38,ivec2(0,row),0)*2.-1.;
  float lift=curve38((dy+37.)/24.),lids=curve38(dy/24.)*curve38(e/66.);
  uv.x=516.+side*(x+(other.x-r.x)*smoothstep(0.,60.,x)+(e*(.091*style.z-.066*eyes.y)-4.8*eyes.x)*curve38(e/77.));
  uv.y=other.y+dy+(r.y-r.z-other.y+other.z)*lift+(5.0*style.y+2.55*eyes.w+.084*e*style.w)*lift+
    (dy*(.154*style.z-.062*eyes.y+.15*life.x)-e*(.077*style.w+.083*eyes.z)-1.4*life.x)*lids;
  // 앞머리와 눈썹이 만나는 부분에서 경계를 원래의 피부로 페이드한다.
  mask*=smoothstep(-17.,-6.,uv.y-other.z);
 }else{
  vec4 lips=texelFetch(people38,ivec2(2,row),0)*2.-1.;
  uv.x=516.+side*x*(1.-(.115*style.z+.076*lips.x)*curve38(mouth/57.));
  uv.y=other.w+mouth+(10.8*style.x*min(1.,x*x/4700.)+mouth*(.159*style.w-.09*lips.y))*curve38(mouth/39.);
 }
 uv=(vec2(mod(src,grid.x),floor(src/grid.x))+uv/1024.)/grid;
 vec3 layer=textureGrad(map,uv,dx,dd).rgb;
 return mix(base,layer,mask*min(1.,1.17*link.z));
}
vec3 age38(vec3 al,vec3 pos,int row){
 vec4 life=texelFetch(people38,ivec2(6,row),0);
 if(tag34.w>7.&&pos.y>1.595&&detail38.x>0.&&life.y<.01){
  vec3 hair=texelFetch(fabric34,ivec2(6,row),0).rgb;
  float v=dot(al,vec3(.3,.55,.15));
  float edge=smoothstep(1.600,1.644,pos.y+.017*smoothstep(.035,.064,abs(pos.x)));
  float fade=smoothstep(1.631,1.656,pos.y);
  if(life.y<.01)al=mix(al,hair*clamp(v*22.,.43,2.1),edge*(1.-smoothstep(.085,.31,v)));
  al=mix(al,hair*clamp(v*3.6,.61,1.52),fade);
 }
 bool mid=life.y<.01&&life.x>.01;
 if(life.y<.01&&!mid)return al;
 if(mid&&(tag34.w<7.||detail38.x<=0.))return al;
 vec3 q=pos*1000.;float x=abs(q.x),y=q.y,z=q.z;
 float fg=smoothstep(33.,79.,z);
 vec4 shade=texelFetch(people38,ivec2(8,row),0);
 float k=shade.w*93.;
 if(tag34.w<3.)return al*.83;
 // 흰머리와 이마가 만나는 원본의 어두운 잔머리만 탈색한다.
 // 귀 앞의 짧은 머리는 눈썹 바깥에서만, 이마는 눈썹 윗선에서부터 포함한다.
 if(!mid&&y>1545.){
  float temple=smoothstep(45.,62.,x)*smoothstep(1545.,1583.,y);
  float roots=max(smoothstep(1594.,1612.,y),temple);
  float value=dot(al,vec3(.30,.55,.15));
  float strand=roots*(1.-smoothstep(.065,.272,value));
  float grey=max(strand,smoothstep(1627.,1654.,y));
  vec3 pigment=texelFetch(fabric34,ivec2(6,row),0).rgb;
  al=mix(al,pigment*clamp(.42+value*4.1,.42,1.52),grey);
 }
 if(detail38.x<=0.)return al;
 float cheek=texelFetch(people38,ivec2(5,row),0).w;
 float dm=y-features38.z,nose=y-features38.w;
 float dy=y-detail38.y,e=x-detail38.x;
 float fold=x-(27.-.40*dm-.0037*dm*dm+3.2*shade.w);
 float hollow=gauss38((x-48.)/16.)*gauss38((dm-3.)/25.);
 float eye=gauss38(e/18.)*gauss38((dy-6.-.01*e*e)/3.6);
 float line=gauss38((dm-7.)/20.)*(.36*gauss38((fold+2.)/2.4)-gauss38(fold/1.6));
 al*=1.+fg*(.18*cheek*line-.18*hollow*cheek-.145*life.x*eye);
 float ridge=y-detail38.z-18.+.0023*x*x+sin(.16*q.x+k)*.67;
 float lines=gauss38(ridge/1.08)+.74*gauss38((ridge-5.8)/.91);
 float bag=dy+11.-.009*e*e;
 al*=1.-fg*(.115*gauss38(x/34.)*lines+.153*gauss38(e/16.)*gauss38(bag/1.17)+.105*gauss38((x-14.)/7.)*gauss38(nose/6.));
 if(mid){
  float corner=dy+2.4+.22*(e-18.)+1.5*sin(k);
  float crow=gauss38((e-22.)/7.)*(gauss38(corner/1.16)+.55*gauss38((corner+3.5)/.92));
  float bridge=gauss38((x-12.)/6.)*gauss38((dy-22.+.3*x)/9.);
  return al*(1.+fg*shade.y*(.14*line-.136*crow-.075*bridge));
 }
 float cut=floor(shade.x*255.+.5);
 if(cut>.5&&dm<26.&&z>36.){
  float fuzz=grain38(floor(vec2(q.x,y)*2.+k));
  float top=(1.-smoothstep(23.,32.,x))*gauss38((dm-11.+.16*x)/4.)*smoothstep(1.,6.,x);
  float chin=gauss38((dm+25.)/12.)*(1.-smoothstep(12.,33.,x));
  float jawline=gauss38((dm+36.-.0095*x*x)/10.)*(1.-smoothstep(43.,61.,x));
  float beard=cut<1.5?top:cut<2.5?max(top,chin):max(top,max(chin,jawline));
  al=mix(al,vec3(.048,.035,.030)+vec3(.23,.21,.19)*life.w*shade.y,fg*beard*(.29+.36*fuzz));
 }
 return al;
}
vec3 scalp38(vec3 c,vec3 pos,int row){
 float loss=texelFetch(people38,ivec2(6,row),0).z;
 if(pos.y<1.545)return c;
 if(loss<.31){
  if(texelFetch(people38,ivec2(6,row),0).y<.01)return c;
  vec3 dye=texelFetch(fabric34,ivec2(6,row),0).rgb;
  float x=pos.x*1000.,y=pos.y*1000.,z=pos.z*1000.;
  float side=smoothstep(43.,61.,abs(x))*smoothstep(1545.,1584.,y);
  float roots=max(side,smoothstep(1593.,1614.,y));
  float blend=roots*smoothstep(.035,.94,tag34.z)*smoothstep(-7.,34.,z);
  float grain=.037*sin(x*.66-(y-1642.)*sin(x*.04)*.58)+.025*sin(x*1.43-.34*y);
  float tone=.58-.122*smoothstep(34.,68.,abs(x))-.063*x/70.+grain;
  return mix(c,dye*tone,blend);
 }
 if(pos.y<1.604)return c;
 vec3 q=pos*1000.;float x=abs(q.x),y=q.y,z=q.z;
 float k=texelFetch(people38,ivec2(8,row),0).w*93.;
 float yy=1695.-73.*loss+.0080*x*x-.23*(z-15.)+.6*sin(.63*q.x+k)+1.1*sin(.19*q.x);
 float scalp=smoothstep(.31,.62,loss)*smoothstep(yy-8.,yy+8.,y)*smoothstep(-35.,12.,z)*smoothstep(1604.,1616.,y);
 float sun=.87+clamp((y-1620.)*.0017-.00175*q.x,-.12,.19)-.16*smoothstep(31.,84.,x);
 sun+=.056*gauss38((q.x+18.)/25.)*gauss38((y-1661.)/23.);
 float grain=grain38(floor(q.xy+q.zz*.5))-.5;
 return mix(c,vec3(.85,.53,.37)*(sun+.035*grain),scalp);
}

vec3 complexion38(vec3 al,vec3 pos){
 if(detail38.x<=0.)return al;
 vec3 q=pos*1000.;float y=q.y,z=q.z,x=abs(q.x),e=x-detail38.x,dy=y-detail38.y;
 float fg=smoothstep(48.,86.,z);if(fg<=0.)return al;
 float brow=(1.-smoothstep(16.,23.,abs(e)))*gauss38((y-detail38.z+e*e*.006)/4.4);
 float lum=dot(al,vec3(.3,.54,.16));
 al*=1.-.29*detail38.w*brow*fg*(1.-smoothstep(.18,.57,lum));
 float seed=features38.x;

 float px=max(fwidth(q.x),fwidth(y));
 // Analytic anti-aliasing of the fine pigment only. Geometry is invariant.
 float near38=(1.-smoothstep(1.25,3.,px))*fg;
 if(near38<=.0)return al;
 float bare=smoothstep(.06,.33,lum);
 float age=features38.y;
 float side=q.x<0.?-1.:1.;
 float k=seed*59.2;
 vec2 uv=vec2(q.x+.35*z,y+.23*z);
 float pore=grain38(floor(uv*2.+k))-.5;
 float speck=grain38(floor(uv*1.15-k))-.5;
 float dotX=(seed<.5?-1.:1.)*(27.+fract(k*.76)*19.);
 float dotY=detail38.y-21.-fract(k*3.2)*44.;
 float spot=1.-smoothstep(.23,.67+.43*fract(k*5.2),length(vec2(q.x-dotX,y-dotY)));
 float blush=gauss38((x-41.)/19.)*gauss38((dy+26.)/17.);
 float crease=0.;
 if(age>.01){
   float xx=e-14.,yy=dy+3.+.6*sin(.38*x+k);
   for(int j=0;j<3;j++){
     float u=float(j)-1.;
     float l=yy+u*3.7-xx*(.31*u-.08)+.16*sin(x*.7+u+k);
     crease+=gauss38((xx-7.)/8.)*(.78*gauss38((l-.54)/.56)-gauss38(l/.41));
   }
   float bag=dy+10.7-.018*e*e+.45*sin(x*.25+side);
   crease+=gauss38(e/15.)*(.55*gauss38((bag+.65)/.7)-gauss38(bag/.54));
   float high=y-detail38.z-17.+.0029*x*x+1.15*sin(.145*q.x+k);
   crease+=.58*gauss38(x/34.)*(.8*gauss38((high-.72)/.76)-gauss38(high/.49)-.71*gauss38((high-6.3)/.57));
   float lip=y-features38.z;
   float line=x-(31.-.32*lip-.005*lip*lip+.55*sin(lip*.23+k));
   crease+=gauss38((lip-5.)/20.)*(.5*gauss38((line-1.2)/1.1)-gauss38(line/.84));
 }
 vec3 delta=(pore*.048+speck*.033+age*crease*.24)*vec3(1.)+blush*vec3(.032,-.023,-.036);
 if(seed>.17)delta-=vec3(.50,.59,.63)*spot;
 return al*(vec3(1.)+delta*bare*near38);
}
`
function shader(v,f){
 const change=(s,needle,repl)=>{if(!s.includes(needle))throw Error('faces38 anchor '+needle);return s.replace(needle,repl)}
 v=change(v,'void main(){',vertex38+'\nvoid main(){')
 v=change(v,'bind34=p;',`bind34=p;
 vec3 tint38=vec3(1.);detail38=vec4(0.);features38=vec4(0.);
 if(!extra34&&mat34==8&&int(aS+.5)%6==1)portrait38(p,n,row34,int(floor(aS/6.)),tint38);
 if(!extra34&&(mat34==2||mat34==8)&&p.y>1.604){
  float scalp38=texelFetch(people38,ivec2(6,row34),0).z;
  vec3 delta38=p-vec3(.0,1.581,.008);
  float rad38=length(delta38/vec3(.086,.110,.103));
  float w38=.95*smoothstep(.34,.69,scalp38)*smoothstep(1.605,1.647,p.y);
  p+=delta38*(1./max(.66,rad38)-1.)*w38;
 }
 if(extra34&&mat34==9&&int(aJ.x+.5)==2)p.y+=.001*(floor(texelFetch(people38,ivec2(4,row34),0).w*255.+.5)-68.)*smoothstep(.010,.097,p.z);`)
 v=change(v,'vC=c;vT=','if(!extra34&&(mat34==2||mat34==8)&&aM.y>.99){tag34.z=1.;vM.y=0.;}vC=c*tint38;vT=')
 f=change(f,'void main(){',fragment38+'\nvoid main(){')
 f=change(f,'vec3 al=vC*','if(abs(tag34.w-8.)<.1&&detail38.x>0.)t.rgb=selectSkin38(t.rgb,int(tag34.x+.5));\n vec3 al=vC*')
 f=change(f,'vec3 c=al*', `if(abs(tag34.w-8.)<.1)al=complexion38(al,bind34);
 if(abs(tag34.w-8.)<.1||abs(tag34.w-2.)<.1)al=age38(al,bind34,int(tag34.x+.5));
 vec3 c=al*`)
 f=change(f,'gl_FragColor=vec4(','if(abs(tag34.w-8.)<.1||abs(tag34.w-2.)<.1)c=scalp38(c,bind34,int(tag34.x+.5));\n gl_FragColor=vec4(')
 return [v,f]
}

const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
// Four characters encode 14 bounded choices and the direction of micro-asymmetry.
const recipes={
 guest_01:'s2EBxpRDqDQCBcQDxrXCei5DvBmCQ8/DVUGA1dKDE8zAuj7Bvw/Dgf2AbAiCEDxBLsFBrdhBPKODppcA0g1BKW4Aj6bDACCBABEDae7A1G3DRetBR25DfUfB+/WCysZBcJzAe7VB7PqAvYMCyhuDjAACwj6DIckALYRCYFOAeu/C8DsCFg6DGOHAP1zB0ftAsvhC26fBcPoDnhQDGu4A6pXB35lDAfbCHCUDk1bBCy1DNeiAkXIANtuBcTSAWoECoJCC7x6Al35AIWGAXTOCkYvCFV1BTPiB18wC0JQClJUDPnCBcozCeFpB7qpB7hRC7ikD71lBzudBJkZAjDaBkesB8zlCw1fD/97DL28BHg3Aw74D3fLBTXQBCUjATijBwMYAuXWB/VwCo3gAswxC3PABzfkAGdCCKnfBN+7BsrCDzL2BxrzDuwOC1MeBoVkA',
 guest_02:'MPWCR45D+BAC1h1BFUaAa+dD6rxCxRkCeiYBV02Bq7fAh3oBbA8BJ5KCAqkCwu3B05OArDtDE2bA0PCA7k/BqWSAEMJC/RGAk7zCLenBbgzBURgCe95B1tZBIUgCK8CAR8tBow1CzSfDAAmC3ujD+d0BMeMAkDOBBX8A5KYA9OlBrhLDmpwCrLKCM8/AAFzB6XjBhbtCTewBiiZCMAnD7d5An53D/9dBNuBCvNfBWKCC1jqDPWGAoTUCivtBDByCdmSDXd2BC08BsT3C2lsBK7jCKI9C0jnBGJEDhDgDB3tCFOGAVMMBXN5BXovD11TAeiXCAYHAbOCAMxYCV46Bxe6BrEWBt3ZAECQAzZ2DWkJBPWVBkwHA8RKAstzB8oXDM8rDbYQDaXnBD2XAoLbCAp7BeYGANi1DITNCfxUD1jBC1YtBdQiD/KkDndYAZ0gA',
 guest_03:'2t7ALWWAEUwC1J+DB4fDP+xBvDYAq7/DORVCB7QCfKiBA28AgOOAwNCBQi7D/+tD/jpDx/sBOgYDaMfAvJjCvXeBDAMDX8aBe5ZB0B5CoBUDAjXAOXACghVCAsBC/teAXhiBkWKDL0FAzUPCKzLArASChAIBx/5B/dRAV+dBws1BFGxBrn1Cu03BbobBhXkBZKVCYcUAfcIA3h3BBcGDO2SCEhBB+ceCgr6CkbwCsj+DA9SCXw5DbLcA+f6DBOfBf+nADWiAUJcDlDSCnjzD8afAgVOCHKICbZoC85tDAMaCqLFAB3MCFvLAYe5Cpm5BPi2CTv3Do7RA/uqB17eD9g7DsWcCnxkDMjICqJWAXCmCA0TAAaECFxNCAINAXg9BZJ9DMAyDO+TCgXPAAVxAvVkBHCDC77rBxr1A4VoBYILA3MCAw9HBG2PAjngBzW4B',
 guest_04:'s1SDd+/BCAmAV+RBCGgA0pnC/LOC575DbUjDhDACVvEALPZA/w9DAtTBxFMAE01C+QHDYeMCkcCAF2WB+r8CeRwCAnvDgrwB1hbDEcBD+S8D7LCDK+TC50xDxvtBlT/BUbWCNCqDuizDegEBAqCBVBpD/n3AecvDuJAA7snCA7ZAbcgD0ROBRPACgxUCulBBqJPBBtWA+p9DtMEARziDL24BfKuDuu9AkX6BE4PCbNbAbsVBmLUCBUECR87B+XhCKspDfedDo4cD+9TAFq1DKLiAgGMA/enAhkFA0ZqCReiAdgjDqGGAUgBA7ZMBg3bCeIaAkVoBhDzCwpxAbUeDE3YABQQDhQGC/jjAztiBJgICKgPArGQAXqwDX/rDwdXDPpBCw4vDxQ8DIiFCeKgBhhICXI0BFCtC8HkBH2jAtB6BonmAvyvDqFOBuxFAgHeA',
 guest_05:'6oEDBWoAxz5Ab8JCV+vDqDQAlTOAJW2Cwr3DEiTBkIKAeciDAV/B/5zD42YBfk9DuAOA1jsDv3HCRMFCl49Bxd4Ds7CAQtBD4XECK4HALNACK/7C/hwBSCcB7SyD6j9AghjCV+QDUIGCuvxA3crBmJXC7PeDK+0D3ByBA7MAgJkBQOqD/wpDkC4CHQiAfCwBHqGBKYMA3g3BvxEALA7DWn9CZU/DF8TCgroAFRkCP7dAefHDMoQAyamB1q7D13KD6dCC491DfLkCDBZAHeECdi/DgufCTq5BKUQAv28B7DzDOiRD4gKA/pPBfobBLhWDvKJCW8lBf0gDTFmDXWrCVkZDdEUDzdFD4h5DM6SAJ27BuzGAMsGCoOKCAkACodZAg+SC/8nDAkXD43rDnrjAzDwDkx9BYOYDwbCB1fnD6ifBE22CzRvBSQ1BLGiAG7RA',
 guest_06:'tBnAQ+pBsDwCAeMBbu/D/p7BPUoDgydCBZBDfC+DLgrAgfcCuO6BwpXCRdnB0j6Du3xAB8VABAaCEVOA+wfD/kkDxrBD670DQabCAOgA7RyD3k5BO28BbuoD3v9BOAMAApzBA2fAeMnArpAC3GoDqXOAus9BKLfAkFyAUExDVHsBrDMCxB9BsdLCAgUD1KGCn3nBxEzBKFJD+yzDK4ZCKcLAVbyDhNACF2bB+aUDdWCAQvvBgRGDkbXAk6ZDl3bBvrXCMeeCgLBA7fwATUOBj+cAdw1DFCfCr19AYubDeJGCo1EAuQACqLyA7erBkxBDWJFDaaQCsvbAvuxCgAPCv0GAOiyDkAECXgfBgEIA7r6CdzwDUvQANM9CWqFCM6HCD8AApMkA8p9DnklB3FZBhpCCkcyA3NsDN2RBmjFC99hDwXgAvF7BEMGCRW4D56dC',
 guest_07:'0isBLcgD+pRDhBoCe8XBU+xCrVmAFMGAqr3DqPSAbgbBaWkCx9rCBaCAF89CLJdChL2A9CJBhhPBJCfBkjBC811BceTCUAgDw+HAtDMDrzTAdV6BkdEAOq5CRiDCCdJAxfyB/JgCfx/DiGOC079C2hKCVlpDQUMCRVnCOYOCL2lDKRYA89+AERKCQ06Boa0AcpTDT2gDTp1BGLACK79Db95BzvxARg3BfLGDIsECz1ECMCiAI0xBZ/bBMWYAq/ICpT/CdU+AtBCAiqaCHWdCSitDS8WCvEsDzqXD+hcDyjzDqyiB3JpD2BmD/piDFO4AZIhBx3IA730BgJlCowJCfdLD7n5DtHYAELHDhDSCWuzBF39AzGkAs23CGlDALEiCBNdA7pFBqAPDkqZAobVBHIjCbolCQKkDOe5AtetBsMKCWKuBKi8DsVEANtnAgdTA',
 guest_08:'ybeCbsZBkHgAV83CLEEB07bDBcwCr5/B/ZKDKiNAulhAUemDlINAQ+rC1KZBeCgAqUHCqj8BOMLC0nHAjWaDr4rD/2XDqaUCxu9DQU1AglaDg05D0VkAqeJCxxtC3AWB7CrBNJgC57hDlLaAOonBUWpDvhWCxWvDLefCPAxDFSEC/TYDEEaC+tFAfV1DTgDBaCGBuHSAk+CAmZBCE53DqzbAOWqCx5WAAodCgj5ANLPAdGzDRqZDb3RDQIXAEi3DH6ECcdCCe8FDs2bDuBEB7z1D0UIBzv0DNMGBEBSAKJbAEP0BvHGAcekAETOCMr5AztrAH21DxYzDZh9BCIJC1NwB5C0BIuBCWKiAjJsDvPhBorfCdwWDv50CWT1AzC4DqgIAQMrBDvHC8EkCoVoDkv9BpLzCZfmChXJCzgnDZMVBa7dCaJGBfuAA9xoDZQ6B',
 guest_09:'XBODe+xDqBoAl77BU+3BAUCD+pfAf08DlOBCvl5DfHCDubcAIemCQwbC1ZSBxnnDkONAP71DacYDKgHAqtqCk5mAeK7AkjwBeIEAARQAR0OC9R9DgDkAQ5xBBCMC5+mDzyyBuSJAwpFCqH/CRotB707CTU5BHGgCF+iA/ZmBQ5XB9PoD+jrDI8VDiXaCIbOAglTC9uJB6sUDAAGAAuBCocCBLCeBnNkCAWdDgSXDCv7CoWUDIU7DXcECzVJDdm/DRxsBrAEB8pJAVi5BMg5CJ6kAhP+Cs3dA6EADgsqCtDLAWl1Dyn5DvcOC17kBQKAAiRGAPGRDLeCA8omBFquBvs/Dd+DApIBA7/3BxEaCPcvB/rdAgbTAPRLAuLBBGA9B59jDX2NAEdMCPWUBnT3BglsCxXoBlxZBNjUCICaB7fyB41vDQLCCWnvAsg7BeGPC',
 guest_10:'kPcDP85DV8/DxjxABCgALWGC7xnDqJgBqmLAEQVAfMSDrBmAw/9D+ueCw4gC6C6BlBLAA+bCwEOAf61BhbPAI2YD+pjC7j8BadEAQ2eD/XxCky/BbpZBBfqDUiRBQ57DNhlCROMClTADuaQCwZVAPUACJgmAFIzAb93BAUCC5diDlO9AdM9DxouDR8oBhREAfCEA0t/CwtRD0TGBlWpB5EAD3+5Dtz7ASVbCtPGCqv3BiGMDs9eArx5AEJiD/qtBwKGALOzD3dgB5QGAPHGCMaqA+OBDhvaAeifBVM2CSadCXk9ANw7ClldBuW1Cx1mDsDkAlkvA/oiDshEA3byBVq/CyB5B0VyBZOoCZYOCXxxBXQ6Dnm2DFt1D3jvD99AD0AtD47JBwZGA5b+DM7SAQaGAdQhBl7bANk/C+FUDIuZCf2JBIoBAWE4DrLFAN0EC',
 guest_13:'s+QC1BmAf+/AQWcB+pVDrBKD0j5DQ47BbIuDAznDBEAAkTIAbE7Bx9qAOTdA/9xB/LHAwDdCFMfAoGiAbuhDJzbDlYcCBlhBFiiCoh4CaolCeQoCqXmCx/1BD21BbxnC/dAAxp3DEHOAQcxAKOUAhLCDoJ0A+oKCQPdAkZXCMyGA8jfDXB4DirLADUWAJcKC7EMCSkfD3HsBfeND812B9jyBfD5DweACgvYAU25DK+7ATf+Dr3FBN2wBVVCBGQdDI/HA3g1CG+KAqrpCmdSAq9TAvh8ARhGBg65CkmbBMghC5skBxsfBxxbDsLICscOCAICD7ayB/rjDTMUD0wQABKJDxJYAs7UCb02ClVVB/srBT45Dd/dDo3CAeW6A7D4BCVTD7f0Dn/eAzp8Dm1BC7GQB3jwB+JuCQ6FDJDPCIOQAn1XBwG8DbUMBT86DWO2A',
 guest_14:'FM5AsDGCf83A/j7D0pXDPGkAkD4AB3NCfJaCRNeB09hAaubDCSACqb9AfX5DKy+CxZEC/i/DlvCDOUTA/pgDhzWBgGUC+sFDBiiDQMFAAgfD/pGDuVkAf05BCeOAVt7BU6hDg6AAf+UBo1DAfIIB3xtBDEiAfRmCarZCYXCA/PIA1FSAZhMAX0WAnzpD8OjBqQwDI0dBobSCIvfAIGZCYIkDwtEBaEmBBNIAmaWCfdvDhRZAE0TDx6fDVuHA2iLDVekDfxzBkr9APLMA0G3BD1ZA/XyBu7HClprDuY5CPeCB413BunuB1BOCFbiB5DkBEBrCrRjCV41A3QEATSuDo3QCgoWCoh5AGyUD5BwCPiND3G4BuNWAnqsDF6OCS+KBbYTDAUUCOoRCIPIAk4FCp/9BWE4BK/EC4iNCKMfA/ptDfu4BnwHA/R9D3PGBft5B',
 guest_15:'mvPBFUwA7p5CPU+CiDCCK27CF0/A+DGAfB9DQvgDPKCCgM8AvdoBwzLDB0xBaK/BhRHCfApDQqNDEcLA+vqADtrBxWGDlx4DrfMA1G6BPc1A/7lD1XlB+89Bqu5AYSUBbeYAgfAC/JvAQdfCw95DRQ1ClJkD7wfDsMGCl9CAPVbA+DACMHgA/1TD4LlCYfNCkhVAUcOB7H5DGWCCb2/BoC3CQ+7AopQAeBaCkPeCf85Any9BHhJBhAQDWBzDCe5A3CMCVimBbUyBTyyAqBkD7e2B3+vBY77CAgLCBEEAKi1CoyQCEKgBAbKCnpjBH2tAVq5DpZiDpMBAQ+MAaoSDLV8Dqj3Dcs3DFJNDI0+AozRAIpNCxvdC3JwCRIKA9V2B5zyD1rhCYwZCgy/A8eaBo10Dfo7Dz72D0VSBXfwDskfAunVAOIECICGA3/IBgLLC',
 guest_16:'NTqCUs/Dw55DxJuBf+LBKUOB+rdCEcIA1G5BB6ECvJBC/S3B0lnDgrKAoVVA/1LBaIZCAgjAb08BkFYDBXGCuTOAz41Af7ZDPGACQ+hBSGSBEAUC5LECG9uAKmHAzrjDI7bAPOUArp/BPNLA634A+OtDxTtB/AkBsruDQmtBzQrDqJiBIIKC/8/BBbgAZ05DBrPAaPWAvj6DkpFAREnDjspAldyAYVwAxxwDLy6CM4FAX8iC0RMDgIRC1EtAvTgCGW5Cw3GA327BXyHD2n9BEJGCswPCMdkC0uiBXIwDdq1D/d+BqpTCqxZDk9zBTOGBf8WDwTKC75sDfF5Bmi5Cry1CvYQDfEKDRDsDEVSA5R/DTckA4/nAI0yADqjDf+gDq/iAn/YAzLYCrAGChfMAOycAprhARc5AIs7D3piB+k9AEU1CMxKCOiRDLS2DvIXC',
 guest_17:'t5FDEWgAKGGDf8pDvJgBhBmAV2/AkvxBe3aAVdUDRgrBubEAasFD1hiAfD/APIwDgfACwjfBvxZDkuNCComAEezCwEZD7qrBl9uDIJKCfK0B9s/DQ25DgWmBbeHDgrUAJW6C+VuCTG1DrbLAIhUDEGECXRABK24DonwByz7AOvRAnHMD+h3DLcbDf3lBkWqBTahAE5aAc6zDRh1BKXIA7VSBj85BaU8Dk5IAVeuDA0NBs7+AuWEAm6XAgJCA7T9BFMqBXFjD7IhBa0XD36UAoK2A1tbDELMAdQ+BEoBCjWvDjDgA8k7AcwZAK+UAu5LB3fmCqpkAXu1Dg2TCucXCqndCoFADzjuC3/wDl1cCeAyBxPyDGLBCwgmBAofDLqPAm3yDv8sDhr9Br/nAXAkBY9QDCUBAIoiA5ixDPdiD7DuD5JkD0mECkwZAPf2CEEeD',
 guest_18:'IfLDlBGBV0fB/pnAaEGA1hpDBUQBvBQAQ85B0rtDxTyCVWcDuD0Afg1DPm5B6rpBfSoDgeHC4+XBnAVDTy7D/ZrDg/IAoLHCPqOCQAjCCBgCrcsBXOhAh1XCEqVCDYGAIUyAqn1CO4gAcsjBj/bAaW1AkPUAdTGD5H5CZtBCXNiBf7zBX9tBaBSD+weBDMlAQtrD2F7B1kYDIK8Cb0iDvJWDtbyAOPAAQFWBIc/B/CtBxqiCTSnD0WCAudxAGzJBwD3A1JADYxzDbOCAodlAPsfBI+9ADq/DUawDJMQAxydD4LQCjSEAHNvAkJdCz7cAxuxA7ynCoMmDWWWAAYUBmR8DGU5DV2SBHCCC02MB6HTCAU/DvOhDnr/CkdSCugZBzGQBor7Ct59CgnbC4hXCO1dAQpPD9IwDc+ZCOirCU+7Bk9xB8DGCpVHDX4yClKuC',
 guest_19:'tODC0z/BEAWBf83D7TuD0zZBE0xBlBABBWIDrt1DUiVBOcMCgNsC7oxDKFIC3+WAb2zB+BrBPcRCR5TAAISARWkDlJHAg9ICbG2CqQtDzDND+LwCbWyD+q/AzbCAHM9C+/bAuBcAUWbDYTRBA0vDuYWAxv1Bbg9BJHECR/5D3OAA81+BbBqAggyBOwyB1s/DKI/DkHGAe6hDRuABo+9DEXNDlWiCD8TCemUDok7Drh/B3rgDeOgAqxpAhjLCq7EAGWPCAfGCkh1AARgDcyXAAheCVJdBXVhD3dLD/VoBIECCXdsBLj+DAAZAitXCGKEAhgRDsNaC/q8BOqDChpRAD+dD73qCcX+B5PkDJgxAuIRCpx7DkHiDUn7BpJmA8z1C3KOB7wfDbA0DD1FCYWhBpbfCX6iB4vRCgPDATc+Ai1cAXcyAwCEAbUwDDA/BqmxD',
 guest_20:'MGjAxp3B+ppDqHGCxBKBBUfDX+5D7+9BqYIAArsCVUID/B9DOIGAx3bCOxfCXB5DVSEAxZ+DAoDBqLLAa4EBWu/APMhDgLgC/S6BU6IAgeiCu7dC+mZC8AcCR09ANvmAhXEAPpTCP+LAQVeAg7RA8T3AsxQCFp9DQRTAxSgBLCACdWmBBtZAbECD/j3BVzPDXGlDrdKCzJbDf43DP7IAKecCO4xBemdCh1UBrSlA6x7DDLGCvDYBzuSD+L8DwI/DQOODu8SAAOAARNkCHcjAE6NCaeXBzxZB7NHDvZGAjj9BXyrDsN9AgHpBMFCA/nyD4ybAAMNCecIAsDiAbQcDckjDbBmDAkBAQQSBnd4BPPEDUn9B0ZECbAHCIlQA945DkEADlveC5rADg1HAzfyDusFAkbeA6a2BgzaC/9tDupHAVOqAkW/CbS7DEgvCfn3B',
 guest_26:'RD1BOUQC+txCe8fChBgALWGAB+pDqROAqpfBvKqCOgzDEIkCh5LAwE5CR0mDB+9Bq9ECl4/Dk7OARWqCvzoAkFsDOeNAfPPBbCBB9vdDBDGA0uTCXzpB6jLABoiAiaAAkDjCfVEDvLkAzl+DMNOClQiBCi/AuBKAb5yB0pgBL11DIc5DihVBbo5BuVACfciABAYCgcfA8WbCKJBCES1DEeWCA7VBaq1A6DPBA07DKguABX0Ck/5CZ+LAdkkDgn/BICiA9fGD7AFB0B+BBWBC8a0BTI2BqmJCUg1DO77AkP1C9GIDj1iDrw/AQg5BnwTDV3+Bd+eDF9kD+JLCzJCC3boDjhRDIUMDfRmB8qfDeKIAHtBCV7qBGNCCxTUBWOzC9z8BPKEAfWDDjuAATeUDzriB8fxDwUeD/pzDgfaC1n4DuLYAq7NAM3VAoUdCTs/B',
 guest_27:'kLqCf83BV0BDAUGCvr5B0jfBvTmCPEiCAmlBAOAB/RYC/ptDg9zCP6rCfOmAgNeBYRNAhXxBeGxB1eECqPbCC8SCVIHDqi/DItJDhbNBfUdCqOAC5CCB55mBhAACIWkCz89D3j7DnBUDhppBUnKAsEGAvMsCS6fAsJhBKodAVQiBbx6D+L0ATKBBI0mBMUoA0yZDmx9DGzWDVu7DxhKBLNfCm0gDYdiCbwxB/29CPbJDomzB6hjAVpPBHyUAmDwBNmqD0qNCvdCARH2BGIUBVlTB/H9Co35ARlkDXSgBaL2DG+BB//DD5r/DxF/Dek7D2dACQWPCIelDD5SC+S8Cu/+AB8ECF3PDXZmAhViAC4zBCGyDda3Bzv9B0XcA5TLBYDJAZIlBoBKAZ1fAaYbBO2nDJ8gDNprATEkD9MgBOSaA5lwDTvpA6p8CHWOAgYVC',
}
// Use the immutable wardrobe identity. Sorting the incoming roster makes a
// change of the draw order immaterial. A previously seen actor keeps its slot.
const taken=new Map()
function reserve(p){
 const bank=recipes[p.얼굴]
 if(!bank||p.seed==null)return -1
 let ids=taken.get(p.얼굴)
 if(!ids)taken.set(p.얼굴,ids=new Map())
 const key=String(p.seed)
 let v=ids.get(key)
 if(v===undefined){
   if(4*ids.size>=bank.length&&ids.size>=(selected38[p.얼굴]?.length||0))return -1
   v=ids.size;ids.set(key,v)
 }
 return v
}
function prepare(all){
 const sorted=Array.from(all).sort((a,b)=>Number(!!b.직원)-Number(!!a.직원)||(a.seed<b.seed?-1:a.seed>b.seed?1:0))
 for(const p of sorted)reserve(p)
}
function preset(p,i,rand,age,kid,woman,glasses){
 const bank=recipes[p.얼굴],start=4*i
 let m=alphabet.indexOf(bank[start])+64*alphabet.indexOf(bank[start+1])+4096*alphabet.indexOf(bank[start+2])+262144*alphabet.indexOf(bank[start+3])
 const u=[]
 for(let h=0;h<14;h++){
   const long=h===5||h>=10
   const x=m&(long?3:1)
   m>>>=long?2:1
   u[h]=.966*(!long?(x?1:-1):x===0?-1:x===3?1:h===5||h===10?0:x===1?-.335:.335)
 }
 u[3]=.79*u[3]+.20*u[1]                    // lid and brow
 u[7]=.71*u[7]-.28*u[5]                    // nose and philtrum
 u[12]=.58*u[10]+.24*u[12]-.18*u[11]      // cheeks, jaw, chin
 u[13]=.48*u[10]+.33*u[13]+.18*u[4]       // cheekbone and nose width
 if(woman){u[4]*=.88;u[6]*=.87;u[10]*=.94}else u[9]*=.84
 if(glasses)for(let j=0;j<4;j++)u[j]*=.78
 const bytes=new Uint8Array(16)
 const amplitude=kid?.48:age<20?.78:1
 for(let j=0;j<14;j++)bytes[j]=Math.round((1+amplitude*u[j])*127.5)
 bytes[14]=(Math.round((1+.84*rand())*127.5)&254)|(m&1)
 bytes[15]=16*Math.round(15*(kid?0:Math.min(1,Math.max(0,(age-24)/51))))+Math.round(7.5+6.7*rand())
 return bytes
}
// The original 16 controls occupy the first 16 bytes of each 36-byte row.
function mix(a){
 a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b)
 return (a^(a>>>16))>>>0
}
function code(p){
 if(p.seed==null)throw Error('faces38 사람 번호 누락')
 let a=2166136261,b=778379
 for(const c of String(p.seed)){
   const n=c.codePointAt(0);a=Math.imul(a^n,16777619);b=Math.imul(b+n,65599)
 }
 let i=mix(b),s=mix(a)
 const rand=()=>mix((s+=0x9e3779b9)|0)/2147483648-1
 const age=Math.max(0,Math.min(100,Number(p.나이)||32))
 const kid=p.아이||p.아기||age<15||/guest_(11|12|2[1-4])$/.test(p.얼굴)
 const woman=p.누구==='여',adult=kid?1:age<20?.78:age>66?.91:1
 const glasses=/^(guest_(23)|parking|desk)$/.test(p.얼굴)
 const presetIndex=reserve(p)
 if(presetIndex>=0&&4*presetIndex<recipes[p.얼굴].length)return preset(p,presetIndex,rand,age,kid,woman,glasses)
 // Outside the library of vetted combinations, keep the same mesh and
 // bounded controls. The numerical spacing guarantee needs a fresh audit.
 const r=()=>{const v=i%3-1;i=Math.floor(i/3);return v}
 // Adjacent features may differ slightly. The same seed never follows the
 // on-screen draw order, season, outfit, floor clock, camera or accessory.
 const A=r(),B=r(),C=r(),D=r(),E=r(),F=r(),H=r(),J=r(),K=r(),L=r(),M=r()
 const t=x=>(x+45)%3-1
 const z=x=>.84*x+.15*rand()
 const gap=z(A),eye=z(t(B+C+E+F)),angle=z(t(A+B-D+H)),lift=z(B)
 const width=z(t(C-E+A+J)),nose=z(C),depth=z(t(C+E-B+K))
 const lips=z(D),volume=z(t(D+B+E+L)),jaw=z(E),chin=z(t(A+B+C+D+E+M))
 const vis=glasses?.78:1
 const cheeks=.54*jaw+.26*rand()-.19*chin
 const cheekbones=.43*jaw+.35*rand()+.18*width
 const u=[gap*vis,eye*vis,angle*vis,(.72*lift+.27*eye)*vis,
   width*(woman?.88:1),nose,depth*(woman?.87:1),.48*rand()-.32*nose,
   lips,volume*(woman?1:.84),jaw*(woman?.94:1),chin,
   cheeks,cheekbones,.84*rand()]
 const bytes=new Uint8Array(16)
 for(let j=0;j<15;j++)bytes[j]=Math.round((1+adult*u[j])*127.5)
 const strength=kid?0:Math.min(1,Math.max(0,(age-24)/51))
 bytes[15]=16*Math.round(15*strength)+Math.round(7.5+6.7*rand())
 return bytes
}
function create(T,cap,ids){
 const values=new Uint8Array(36*cap),points=new Float32Array(ids.length*12)
 ids.forEach((key,i)=>{if(anchors[key])points.set(anchors[key],12*i)
   const uv=uv38[Number(key.slice(6))];if(uv)points.set(uv,12*i+8)})
 function tex(a,w,h,kind){
   const t=new T.DataTexture(a,w,h,T.RGBAFormat,kind)
   t.magFilter=t.minFilter=T.NearestFilter
   t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true
   return t
 }
 const people38=tex(values,9,cap,T.UnsignedByteType),anchors38=tex(points,3,ids.length,T.FloatType)
 const cache=new WeakMap(),previous=[],out=[],slots=new Map(ids.map((k,i)=>[k,i]))
 function update(people){
   if(people.length>cap)throw Error('faces38 옷장 수용 인원 초과')
   let dirty=false
   for(let i=0;i<people.length;i++){
     const original=people[i],next=look(original)
     const p=out[i]=slots.has(next.얼굴)?next:original
     if(previous[i]===p)continue
     let a=cache.get(p)
     if(!a){a=rowData(p,slots);cache.set(p,a)}
     previous[i]=p
     const j=i*36
     if(G.ANS_WARDROBE?.fast42){
      let k=0
      while(k<36&&values[j+k]===a[k])k++
      if(k===36)continue
     }
     values.set(a,j);dirty=true
   }
   previous.length=people.length
   if(dirty)people38.needsUpdate=true
   out.length=people.length;return out
 }
 function dispose(){out.length=previous.length=0;people38.dispose();anchors38.dispose()}
 return {shader,uniforms:{people38:{value:people38},anchors38:{value:anchors38}},update,dispose}
}

// 복원한 두 눈가만 기존 아틀라스에 한 번 덧그린다. 원본 파일과 GPU 지도 수는 유지.
const repairs38={"guest_04":[256,299,520,218,"data:image/webp;base64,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"],"guest_10":[256,299,520,218,"data:image/webp;base64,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"]}
const imageBank38={}
const pending38=new Map()
function loadSkins(ids){
 const work=[]
 for(const id of ids||Object.keys(repairs38)){
  if(!repairs38[id]||imageBank38[id])continue
  if(!pending38.has(id)){
   const im=new Image();im.src=repairs38[id][4]
   const task=im.decode().then(()=>{imageBank38[id]=im}).finally(()=>pending38.delete(id))
   pending38.set(id,task)
  }
  work.push(pending38.get(id))
 }
 return Promise.all(work)
}
function skin(ctx,id,x,y,tile){
 const im=imageBank38[id];if(!im)return
 const [u,v,w,h]=repairs38[id],s=tile/1024
 ctx.drawImage(im,x+u*s,y+v*s,w*s,h*s)
}

// 얼굴과 독립된 안경. 다리 끝은 귀에 남겨두고 앞부분만 개인별 눈높이에 맞춘다.
// 단위 mm. 뿔테, 금테, 무테, 반테, 낮은 돋보기, 원형 철테, 각진 청회색, 고양이눈.
function frames(T,W,out){
 const types=[
  [24.6,17.2,.57,1.66,0x292327,0xc29755,0],
  [23.5,18.5,.91,.93,0xaa773c,0xe7bf78,0],
  [24.4,14.3,.65,.46,0xb2a492,0xc9c5bd,1],
  [24.7,15.1,.54,1.29,0x44342b,0xb5a682,2],
  [22.2,13.8,.73,1.17,0x683825,0xb97b4d,3],
  [22.8,20.2,1,.93,0x48414c,0xbeb5af,0],
  [24.9,15.6,.54,.97,0x344353,0xabb5bc,0],
  [24.8,17.4,.77,1.27,0x5d302b,0xd7a071,4]
 ]
 for(const [i,[rx,ry,round,r,c,gold,form]] of types.entries()){
  const pieces=out['frames38_'+(i+1)]=[]
  const cy=1568-(form===3?9:1),cx=rx+8.8,dz=form===3?5:0
  const bend=a=>Math.sign(a)*Math.abs(a)**round
  const part=(geo,color)=>{
   const p=W.part(2,geo,color);p.tint=9;pieces.push(p);geo.dispose()
  }
  const tube=(points,r,color,n=9,close=false)=>{
   const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a).multiplyScalar(.001)),close)
   part(new T.TubeGeometry(curve,n,r*.001,6,close),color)
  }
  for(const side of [-1,1]){
   const rim=j=>{
    const a=Math.PI*j/18,u=bend(Math.cos(a)),v=bend(Math.sin(a))
    const X=cx+rx*u,Y=cy+ry*v+(form===4?3.3:1.05)*u
    return [side*X,Y,113.8-.0029*X*X+.082*(cy-Y)+dz]
   }
   if(form===1||form===2){
    tube(Array.from({length:19},(_,j)=>rim(j)),r,c,24)
    tube(Array.from({length:19},(_,j)=>rim(j+18)),form===1?.22:.39,0xb1a797,24)
   }else tube(Array.from({length:36},(_,j)=>rim(j)),r,c,48,true)
   const hinge=rim(0)
   tube([hinge,[side*66,cy+3,98+dz],[side*74,cy+2,69],[side*78,1572,37],
    [side*78,1571,14],[side*76,1552,0]],Math.max(.91,r*.96),c,21)
   tube([hinge,[side*(rx+cx+2),cy+2,hinge[2]-1],[side*(rx+cx+3.8),cy+2,hinge[2]-2]],1.41,gold,4)
   const pad=new T.SphereGeometry(1,10,6)
   part(pad.scale(.00147,.00325,.0017).translate(.0104*side,(cy-6)*.001,(107.7+dz)*.001),0xd9b69b)
   tube([[side*9,cy+1,113+dz],[side*11,cy-4,111+dz],[side*10,cy-6,107+dz]],.52,gold,5)
  }
  tube([[-9,cy+2,113.5+dz],[0,cy+6.2,115+dz],[9,cy+2,113.5+dz]],Math.max(.9,r),form===1?gold:c,13)
 }
}
const identities38=new WeakMap(),looks38=new WeakMap()
// 1,900명 정면·45도에서 눈, 코, 입, 아래 윤곽의 명암과 기울기를 비교한 뒤
// 가까운 조합은 최대 네 후보를 더 그려 가장 가까운 이웃과 더 잘 구별되는 쪽을 선택했다.
// 순서는 recipes와 동일하다. 옷차림이나 안경은 선택에 쓰지 않는다.
const variant38={
 "guest_01": "00000400000000000000100000000000001000000040000000002000000000400002000020000000000300000004000000000000000001",
 "guest_15": "0000000420000014002000040004020000400000030003000300030403401020000300003020010040200203000030000300200002",
 "guest_03": "000400010000000000000000000000000000000000000000000000010000000000000000000000000000000400020000000000010004",
 "guest_17": "000000003000000000000001000000000004000000000000000400011000300000000303044200000030042000000000002011",
 "guest_05": "10310001040000100000000300200440302400041321000000323003040010000000020000000004003010000110000010232",
 "guest_19": "01100000000000000040000002000001024000000000000000000422030000030020040000041000040000000004000300430032004",
 "guest_09": "00000000000000001000400300000300000000030000000000000000200300000000003000000040100000000000022200000100001",
 "guest_26": "4000000020000000000040000000000040000001000000000000001000300110000003000000000002400000000140000000401000004",
 "guest_13": "00000000030000000000000000000000020000000000000000000300004000010000000001002040003000012000000000000000000403",
 "guest_08": "0000000000000000000000000000000000000000000000000200000000000030000000001000003",
 "guest_02": "0000000000000010040000000000000030000000003000300000000000000000130000000000000401",
 "guest_18": "00000000000000000000000000002000000000000000000000000000000200000000000000000200202",
 "guest_10": "000000000000000000000000000000000000000000000004",
 "guest_04": "00000000000000004000000400000000000000000001000000000000000000000300000000000002",
 "guest_20": "0000000000000000000000000000000000000000000000000000000000300000000000011",
 "guest_14": "400000300000000000003000000000000000000000000000000000000000004",
 "guest_06": "000000000000000000000004000000000000000000000000000003000000004000000000000002",
 "guest_27": "00000000000030000000000000100000000000100000000000000000000000000000000000002044",
 "guest_07": "000000001",
 "guest_16": "000000000000000000000000000000000000000000000000000000000000004000000004"
}
// 정면 및 45도 명암·윤곽에서 근접한 조합만 4가지 대안을 비교했다.
// 원형별 기존 배정 칸 순서. 얼굴에만 쓰며 나이·안경·머리의 난수 열은 고정한다.
const selected38={
 "guest_18": "000000000006000050008000006000000056000800000000700770008800750500000000000000000706",
 "guest_20": "0000050000000007000600007006006",
 "guest_04": "0000007000050700600000000000000000000000000000000050000600600007005700000000006",
 "guest_08": "50000000000000000600000700600000000000000000000000050000060000000507",
 "guest_13": "0000000000000007000800000000007600500080000065508060087000060000000660500500007000060000800700000050688000000085",
 "guest_14": "080800000000000000000000000000000000700000005000005000000000707600000000000000000005000868",
 "guest_17": "0000000000800000000000000000080000600000000800000500000000680000000000000000070600050005",
 "guest_05": "000000000000070000000000000707000008000000500068000000000008000000000070055000000000000606008600800000000700555",
 "guest_16": "0000000000000000000000000000600000000050000008000000000000000000000000000000580000000000006",
 "guest_01": "06008000000080000600000050000070006800000000508080060007600000008000000000660000050000000000000006",
 "guest_15": "000000006005600000005000000808000056070005000000000000000000000005070000000000006000080000055000000600500007000507505",
 "guest_10": "00000000000000007000000000000000000000860000000600000008000000070000000007000000007",
 "guest_06": "00000000000000080007556000000000000000000000000000700000000050000000070000567000807000000007",
 "guest_07": "00000600000000000000008000000000000006000000000000055000000000000000000000000600000005",
 "guest_02": "005500000000000000000000000000080000007060500000500000000006000008",
 "guest_19": "00000000500000000000065000000007000000000005000000050000000000000000000000000050000050000000808",
 "guest_09": "6000000000070070060000000000000000080700006060006000000000000070505000507500000080000000080000607",
 "guest_03": "000080000000000500000000000000007000070000000000000000000000006500000800060000000006",
 "guest_26": "00000000000000060000000006000000000705000000000000000080000600050000800505",
 "guest_27": "0006000005000005000000060000000700000750000000000000000000000000000807078"
}
function traits(p){
 let q=identities38.get(p);if(q)return q
 let k=42968351
 for(const x of String(p.seed+'|portrait B'))k=Math.imul(k^x.charCodeAt(0),16777619)
 const seed=mix(k),u=i=>mix(seed+Math.imul(i,0x9e3779b9))/4294967296
 const age=Number(p.나이)||32,adult=!!recipes[p.얼굴]&&!p.아이&&!p.아기&&age>=18
 // 장면의 연령대별 착용 확률. 시력 통계와 별개로 매장 안에서 착용 중인 비율만 설정.
 const rate=[.24,.27,.34,.39,.45,.48][Math.max(0,Math.min(5,Math.floor(age/10)-2))]
 const choices=age<43?[1,2,3,4,6,7,8]:[1,2,3,4,5,6,7,8]
 const frame=adult&&u(4)<rate?choices[Math.floor(u(5)*choices.length)]:0
 q={frame,adult,age}
 const slot=adult?reserve(p):-1
 const choice=slot<0?0:Number(selected38[p.얼굴]?.[slot]||0)||Number(variant38[p.얼굴]?.[slot]||0)
 const varied=n=>n===4||n===5||n===9||age>=60&&n===1?u(n):u(n+choice*37)
 shape38(p,q,choice?varied:u)
 identities38.set(p,q);return q
}
function look(p){
 let q=looks38.get(p);if(q)return q
 const t=traits(p)
 const old=t.adult&&/안경|선글라스/.test(p.소품?.형||'')
 const native38=t.adult&&(t.senior||/^guest_(04|10)$/.test(p.얼굴))
 q=old||native38?{...p}:p
 if(old)q.소품=null
 if(native38){
  q.native38=true
  if(t.senior&&p.누구==='여'){
   q.기본38=p
   q.얼굴=t.hair
  }
  q.머리={...p.머리,원형:q.얼굴,parts:[]}
  if(t.senior){
   const y=Math.round(37+116*t.grey)
   q.머리.색=((y+4)<<16)|(y<<8)|(y-3)
  }
 }
 identities38.set(q,t);looks38.set(p,q);return q
}
function rowData(p,slots){
 const v=new Uint8Array(36)
 v.set(code(p.기본38||p))
 const t=traits(p)
 if(t.adult&&slots.has(p.얼굴)){
  const b=x=>Math.round(255*Math.min(1,Math.max(0,x))),s=x=>b(x*.5+.5)
  const a=slots.get(t.upper),d=slots.get(t.lower),own=slots.get(p.얼굴)
  v.set([a??own,d??own,b(t.intensity),0,s(t.jaw),s(t.length),s(t.volume),b(t.hollow),
    b(t.lid),b(t.forehead),b(t.bald),b(t.grey),s(t.smile),s(t.arch),s(t.fullness),s(t.cut),
    t.beard,b(t.beardTone),s(t.shade),b(t.mood)],16)
 }
 v[19]=(anchors[p.얼굴]?.[1]||1568)-1500
 return v
}

// 턱 폭·길이, 볼의 양, 꺼짐, 눈꺼풀, 이마, 헤어라인. 성별에 따라 배율과 원본을 별도로 적용.
const senior38=[
 [-.92,.92,-.84,.92,.57,.86,.70],[.91,-.73,.98,.04,.38,.31,0],
 [.72,.58,-.36,.71,.87,.72,.18],[-.80,-.82,.40,.24,.32,.38,.06],
 [-.39,.80,-.92,.94,.64,.95,.97],[.94,-.15,.66,.22,.22,.28,.01],
 [-.75,.28,-.31,.52,.94,.65,.35],[.26,-.95,.91,.06,.51,.22,.03],
 [.65,.90,-.54,.82,.29,.92,.74],[-.96,-.37,.34,.35,.70,.48,.04],
 [.14,.63,-.44,.69,.82,.72,.21],[.86,-.48,.38,.42,.48,.79,.99]
]
// 40~59세. 턱 폭·길이, 볼 부피·꺼짐, 눈꺼풀·눈썹, 입꼬리·입술, 눈꼬리와 주름.
// 원형의 눈·입은 하나씩만 고른다. 눈썹과 눈은 같은 원형을 쓰고, 주름의 깊이는 연령으로 제한한다.
const mid38=[
 [-.90,.78,-.47,.77,.28,.42,.67,-.58,.29,.64],
 [.82,-.81,.75,.13,.52,-.18,.19,.69,-.45,.23],
 [.56,.62,-.68,.79,.74,-.54,-.41,-.20,.43,.83],
 [-.78,-.41,.64,.24,.17,.67,-.46,.52,.58,.26],
 [-.53,.85,.31,.36,.62,.16,.14,-.44,-.78,.72],
 [.91,.18,.25,.38,.22,-.59,.62,.56,.36,.43],
 [.21,-.87,.76,.12,.68,.39,-.55,-.51,-.35,.55],
 [-.87,.14,-.12,.53,.12,-.72,.34,.72,.55,.26],
 [.63,.91,-.21,.66,.41,.61,-.19,.21,-.54,.68],
 [-.19,-.57,-.53,.64,.43,-.65,.66,-.72,.19,.72],
 [-.28,.26,.92,.08,.24,.07,-.54,.54,-.68,.26],
 [.68,-.16,-.74,.88,.59,.09,.42,-.36,.72,.88],
 [-.82,-.69,.17,.36,.43,.79,.46,-.32,-.09,.42],
 [.33,.69,.68,.24,.81,.38,.31,.38,-.58,.64],
 [-.32,.81,-.82,.86,.18,-.42,-.43,.46,.71,.70],
 [.74,-.66,-.29,.54,.14,.55,.51,-.44,.59,.42],
 [-.67,.37,.83,.16,.62,-.38,-.35,-.48,.25,.51],
 [.11,-.24,.23,.41,.75,-.33,.51,.82,-.30,.86]
]
const guest38=i=>'guest_'+String(i).padStart(2,'0')
// 눈 반간격, 눈·눈썹·입술 중심. 원본 1024 UV, 이미지의 왼쪽 위가 원점.
const uv38={1:[81,408,371,561],2:[80,401,372,558],3:[78,420,382,562],4:[77,418,376,559],
 5:[78,403,363,559],6:[76,410,367,556],7:[75,395,359,546],8:[81,400,368,554],
 9:[83,404,367,561],10:[72,399,359,544],13:[81,407,371,564],14:[77,392,352,550],
 15:[78,404,365,561],16:[75,389,348,544],17:[78,410,372,561],18:[74,399,371,555],
 19:[78,402,364,564],20:[75,396,358,552],26:[81,405,367,561],27:[80,400,371,557]}
function shape38(p,q,u){
 if(!q.adult)return
 const female=p.누구==='여',senior=q.age>=60,middle=female&&q.age>=40&&!senior
 const form=Math.floor(u(1)*(middle?mid38.length:12))
 const pool=(senior?(female?[5,6,15,17,19]:[7,10,16,18,20]):(female?(middle?[3,5,6,9,13,15,17,19]:[1,3,9,13,26]):[2,4,8,14,27])).map(guest38).filter(k=>k!==p.얼굴)
 const pick=n=>pool.splice(Math.floor(u(n)*pool.length),1)[0]
 const open=pool.filter(id=>id!=='guest_08')
 const upper=open[Math.floor(u(2)*open.length)]
 pool.splice(pool.indexOf(upper),1)
 const lower=pick(3)
 const [jaw,length,volume,hollow,lid,forehead,bald]=senior38[form%12]
 const grey=senior?Math.min(1,.14+(q.age-60)*.024+.51*u(9)):0
 const hair=senior?guest38((female?[6,17,5,19,15,6,5,17,6,19,15,6]:[20,7,18,10,7,20,18,7,10,20,18,7])[form]):p.얼굴
 const beard=senior&&!female&&u(6)>.48?1+Math.floor(3*u(7)):0
 const sym=n=>2*u(n)-1
 Object.assign(q,{upper,lower,senior,form,hair:female?hair:p.얼굴,grey,beard,
  intensity:senior?1:.82,
  jaw:senior?jaw*(female?.88:1):.54*jaw,length:senior?length:.56*length,volume:senior?volume:.53*volume,
  hollow:senior?hollow:0,lid:senior?lid:0,forehead:senior?forehead:0,bald:senior&&!female?bald:0,
  smile:sym(10),arch:sym(11),fullness:sym(12),cut:sym(13),beardTone:u(14),shade:sym(15),mood:u(16)})
 if(middle){
  // 중년의 눈매, 입매와 볼에 각각 작은 개인차를 더하되 범위를 벗어나지 않는다.
  const [w,l,v,h,d,a,m,b,c,r]=mid38[form],j=(x,i)=>.85*x+.15*sym(i)
  const t=(q.age-40)/19
  Object.assign(q,{middle,intensity:.92,jaw:j(w,18),length:j(l,19),volume:j(v,20),
   hollow:h*(.39+.51*t),lid:d*(.50+.38*t),arch:j(a,21),smile:j(m,22),fullness:j(b,23),
   cut:j(c,24),beardTone:r*(.47+.49*t)})
 }

}
// ci/33 원형의 고리 중심만 옮긴다. 각 가닥의 원래 두께, 단면과 삼각형은 유지한다.
function tame(id,xyz,off,n,colors,material){
 // 같은 위치의 이마·머리 정점을 묶는다. 두 재질 모두 금속성이 0인 경계에만 표시한다.
 // 결합 버퍼 안에서만 쓰고, 조명 계산 직전에 금속성은 0으로 복원한다.
 if(/^guest_(05|06|07|10|15|16|17|18|19|20)$/.test(id)){
  const seam=new Map()
  for(let i=0;i<n;i++){
   const j=3*(off+i),zone=Math.floor(colors[i*4+3]%128/10)
   if((zone!==8&&zone!==2)||xyz[j+1]<24800||xyz[j+2]<-120)continue
   const k=(xyz[j]*65536+xyz[j+1])*65536+xyz[j+2],a=4*(off+i)+1
   // 양쪽에 같은 위치의 정점이 여럿 있는 UV 경계도 처리한다.
   const hit=seam.get(k)
   if(!hit)seam.set(k,[zone,a])
   else if(hit[0]===zone)hit.push(a)
   else{
    if(hit[0]!==0)for(let n=1;n<hit.length;n++)material[hit[n]]=255
    hit[0]=0;material[a]=255
   }
  }
 }
 const long=id==='guest_09',wave=id==='guest_17',short=id==='guest_06'
 const tied=id==="guest_05"||id==="guest_15"
 if(!long&&!wave&&!short&&!tied)return
 const s=(a,b,t)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const B=i=>3*(off+i),hair=i=>Math.floor(colors[i*4+3]%128/10)===2
 function lock(i,r,m,side,layer,stray){
  if(i+r*m+2>n)return
  for(let j=i;j<i+r*m+2;j++)if(!hair(j))return
  for(let k=0;k<m;k++){
   const start=i+k*r
   let X=0,Y=0,Z=0
   for(let a=start;a<start+r;a++){
    const j=B(a);X+=xyz[j];Y+=xyz[j+1];Z+=xyz[j+2]
   }
   X/=16*r;Y/=16*r;Z/=16*r
   let t=k/(m-1),x,y,z,thickness
   if(long){
    const left=side<0,end=left?1323+layer*2:1361+layer*2
    const u=[0,.155,.313,.48,.66,.84,.991,1][Math.round(t*7)]
    y=1652-(1652-end)*u
    x=53+30*s(0,.30,u)+10*s(.20,.64,u)-10*s(.74,1,u)+layer*3.1
    z=left?45-13*s(0,.31,u)+85*s(.29,1.10,u)+5*layer:30-82*s(.04,.84,u)+5*layer
    if(stray){x-=2;z-=4;y+=4}
    thickness=stray?.64:.54
   }else{
    const end=1499+Math.abs(layer-2)*3-4*Math.sin(layer*2.49)
    y=1658-(1658-end)*t
    const angle=layer*.241
    const wide=62+30*s(0,.42,t)-9*s(.66,1,t)+2*Math.sin(t*6+layer)
    x=wide*Math.cos(angle*.64)
    z=32-layer*23-19*s(.12,.89,t)+4*Math.sin(t*6+layer)
    if(layer===0){x-=3;z+=7-20*s(.65,1,t)}
    if(stray){x-=4;z-=7}
    thickness=stray?.54:.97
   }
   const set=a=>{
    const j=B(a)
    xyz[j]=Math.round(16*x*side+(xyz[j]-16*X)*thickness)
    xyz[j+1]=Math.round(16*y)
    xyz[j+2]=Math.round(16*z+(xyz[j+2]-16*Z)*thickness)
   }
   for(let a=start;a<start+r;a++)set(a)
   if(k===0||k===m-1)set(i+r*m+(k===0?0:1))
  }
 }
 if(tied){
  const first=id==="guest_05"?1969:1966
  for(let i=first;i<first+68&&i<n;i++){
   if(!hair(i))continue
   const j=B(i),w=s(0,89,1633-xyz[j+1]/16)
   xyz[j]=Math.round(xyz[j]*(1-.15*w));xyz[j+2]-=Math.round(w*788)
  }
  return
 }
 if(long){
  for(let k=0;k<7;k++){
    const start=2647+67*k,side=k<4?-1:1,layer=k<4?k:k-4
    lock(start,3,5,side,layer,true);lock(start+17,6,8,side,layer,false)
  }
  return
 }
 const first=wave?2727:2652,m=wave?5:4
 for(let k=0;k<10;k++){
  const start=first+k*(54+6*m),side=k<5?-1:1,layer=k%5
  lock(start,6,8,side,layer,false)
  for(let d=0;d<2;d++)lock(start+50+d*(3*m+2),3,m,side,layer,true)
 }
 // 뒤통수 밖의 가는 가닥은 안으로 붙이고 관자놀이의 뾰족한 끝은 둥글게 넣는다.
 for(let i=wave?1380:1381;i<first;i++){
  if(!hair(i))continue
  const j=B(i),x=xyz[j]/16,y=xyz[j+1]/16,z=xyz[j+2]/16,u=Math.abs(x)
  if(i<(wave?1920:1908)){
   if(material[4*(off+i)+1]===255)continue
   const w=s(63,93,u)*s(6,47,z)
   xyz[j]-=Math.round(Math.sign(x)*w*75);xyz[j+2]-=Math.round(w*135)
  }else if(i<(wave?2370:2358)){
   const w=s(69,102,u)*s(0,59,1633-y)
   xyz[j]=Math.round(x*(1-.083*w)*16)
  }else if(i>=(wave?2370:2358)){
   const w=s(0,53,1652-y)
   xyz[j]=Math.round(x*(1-.115*w)*16);xyz[j+2]=Math.round((z-(z-3)*w*.12)*16)
  }
 }
}

function crewFace(sex,age){
 return sex==='여'?(age>=40?[5,6,13,15,17,19]:[1,3,5,9,13,15]):(age>=40?[7,10,14,16,18,20]:[2,4,8,14,16,18])
}
// 출근표 번호는 근무층, 식당 교대, 출입 순서가 바뀌어도 유지한다.
const staffId=id=>'S'+String(id).padStart(4,'0')
const sex38=job=>['brand','desk','clean','cinema'].includes(job)?'여':'남'
function staffPlan(W,day){
 const all=W.plan(day.staff.map(t=>({seed:staffId(t.id),제복:t.job,누구:sex38(t.job)})))
 prepare(all)
 return all
}
// 같은 층이라도 추가 배역(행사·파견·운반)은 독립된 원래 번호를 유지한다.
function stations(data,key){
 const day=G.Day33
 if(!day?.staff)return
 const available=day.staff.filter(t=>t.floor===key)
 for(const p of data){
  if(!p.제복||!String(p.seed).startsWith(key+'/'))continue
  const j=available.findIndex(t=>t.job===p.제복)
  if(j>=0)p.seed=staffId(available.splice(j,1)[0].id)
 }
}
function layer(T,batch,key,pick,id,prime=false){
 const W=G.ANS_WARDROBE
 if(!W||!batch?.prefetch)return
 // 각 배치가 갖고 있는 본과 원본 자료를 재사용한다. 따로 인물을 복제하지 않는다.
 const cfg={pick}
 return W.attach(T,batch,key,{cfg,id,prime}).ready
}
const api=Object.freeze({version:38,code,create,shader,prepare,loadSkins,skin,traits,frames,look,tame,crewFace,staffId,staffPlan,stations,layer})
if(typeof module!=='undefined'&&module.exports)module.exports=api
else G.ANS_FACES38=api

})(globalThis)
