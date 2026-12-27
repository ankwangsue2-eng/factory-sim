/* AN'S cloth40_A | 좌표 단위는 m. 변형 전 원단 좌표를 사용하며 원색·스킨·얼굴·인덱스는 쓰지 않는다.
 * 원단 1 면 2 니트 3 데님 4 모직 5 패딩 6 새틴. 단위와 표시를 기존 표의 빈 성분에 보관.
 * 14번 칸의 x는 헤어 경계용이다. .y 상의 재질/여밈, .z 몸판/소매끝(mm), .w 하의 재질/끝.
 */
;(function(G){
'use strict'
if(G.ANS_CLOTH40||new URLSearchParams(G.location?.search||'').get('cloth40')==='0')return
const mm=(v,d)=>Number.isFinite(v)&&v>0?Math.min(1800,Math.round(v<3?v*1000:v)):d
function slot(a){
 if(a.slot40)return a.slot40==='B'?2:/^(T|O)$/.test(a.slot40)?1:0
 // K 재단은 맨팔도 arm에 들어간다. 옷판과 맨살을 구분한다.
 if(a.bind==='body'&&a.position.length===150)return 0 // K buttons stay separate from the buttonhole
 if(a.bind==='arm')return a.색===0xd9ab8d?0:1
 if(a.bind==='body'||a.bind==='neck'||a.k2)return 1
 if(a.bind==='tailored'||a.bind==='leg'&&a.fabric)return 2
 return 0
}
function spec(item){
 const id=item?.id||''
 if(id.startsWith('W34_'))return G.ANS_WEAR34_W?.spec.get(id)||item
 if(id.startsWith('wm34_'))return G.ANS_WEAR34_M?.lookup[id.slice(-3)]||item
 return item||{}
}
function fabric(q,s,lower){
 const t=[s.name,s.style,s.kind,q?.이름,s.leg].join(' ')
 if(/데님|청바지|denim/.test(t))return 3
 if(lower)return /골덴|면바지|jog|cargo|short|트레이닝|반바지|면팬츠/.test(t)?1:/새틴|실크|satin/.test(t)?6:4
 if(q?.형==='패딩'||/pad\.|down-|누빔|패딩/.test(t))return 5
 if(/니트|가디건|스웨터|knit|cardi|cable|rib|골지/.test(t))return 2
 if(/블라우스|새틴|실크|blouse|dress-wrap/.test(t))return 6
 if(/린넨|면_|셔츠|shirt|sweat|polo|tee|cotton|가운|후드/.test(t))return 1
 return q?.형==='니트'||q?.형==='가디건'?2:q?.형==='코트'||/jacket|tweed/.test(t)?4:1
}
function palette(p,o){
 const outer=p.겉옷&&p.상태!=='팔걸이',a=outer?p.겉옷:p.윗옷,b=p.아래,
       s=spec(a),t=spec(b),style=s.style||s.kind||s.open||'',job=p.제복,k=p.맞춤==='K'
 if(!a&&job){o.set(nativeFit(job),57);return}
 let m=fabric(a,s,false),n=fabric(b,t,true)
 if(job){
  m=a?.형==='패딩'?5:/^(clean|cook|parking|cinema)$/.test(job)?1:4
  n=/^(clean|cook|parking)$/.test(job)?1:4
 }
 const sleeve=mm(s.sleeve||s.arm,/short/.test(style)?(/loose/.test(style)?1066:1118):/roll/.test(style)?1026:a?.형==='반팔'?1169:790)
 const end=mm(s.hem||s.len,outer?850:907),leg=mm(t.hem||t.end||t.len,b?.형==='치마'?540:112)
 // 1 일반 여밈, 2 재킷, 3 지퍼, 4 두 줄, 5 조리복, 6 앞치마, 7 안전복, 8 짧은 여밈.
 let fly=/zip|puff$|fleece/.test(style)&&!/blouse/.test(style)?3:/double/.test(style)?4:
  /lapel|jacket|coat|trench/.test(style)?2:/polo|henley/.test(style)?8:
  /shirt|button|cardi|blouse/.test(style)||s.placket?1:0
 if(/open|wrap|summer|cardi-/.test(style)||p.맞춤==='W'&&p.상태==='열림')fly=0
 if(k&&job)fly=({brand:4,desk:0,cook:5,clean:6,parking:7,valet:2,security:1})[job]||0
 const source=k?1:p.맞춤==='W'?2:p.맞춤==='M'?3:0
 const band=m===5&&source===3?Math.max(1,Math.round((1343-end)/s.pitch)):0
 o[57]=m+8*fly+128*source+512*band
 o[58]=end+sleeve*2048
 o[59]=n+(b?.형==='치마'?8:0)+16*leg
}
// Native bind-space cut measurements in mm, by donor (including people-near-*).
const edges=[0,434,870,916,824,898,405,568,847,863,861,908,845,346,554,390,454,871,866,914,838,844,605,841,409,0,497,824]
const uniformEnds={brand:918,desk:808,security:819,cook:865,clean:873,tech:858,valet:916,parking:831,cinema:895,office:885}
function nativeFit(id){
 const no=Number(String(id).replace('guest_',''))
 const warm=[2,6,8,11,13].includes(no),coat=[1,7,14,15,16,19,26].includes(no)
 const shirt=id==='cinema',office=id==='office',jacket=['brand','valet','desk'].includes(id)
 const top=warm?5:office?2:coat||jacket?4:1
 const skirt=[3,5,11,19].includes(no)||id==='desk'
 const bottom=shirt?1:!skirt&&[2,4,8,9,12,18].includes(no)?3:4
 const y=edges[no]||uniformEnds[id]||874
 const arm=shirt?1175:id==='cook'?891:no>=21?795:779
 const leg=({3:309,5:487,11:482,19:660,desk:568})[no||id]||70
 return [top,y+2048*arm,bottom+(skirt?8:0)+16*leg]
}

const vert=`
// Called before skinning. Tangential coordinates and seams travel with the cut.
varying vec4 sew40;
vec3 axis40(int joint,int r){
 int col=3*joint;
 return vec3(texelFetch(bones,ivec2(col,r),0).y,texelFetch(bones,ivec2(col+1,r),0).y,texelFetch(bones,ivec2(col+2,r),0).y);
}
float flex40(int joint){
 int r=int(iA.x+.5);
 vec3 u=axis40(joint,r),v=axis40(joint+1,r);
 float dotUV=dot(u,v)*inversesqrt(max(1.e-10,dot(u,u)*dot(v,v)));
 return clamp(1.45*(1.-dotUV),0.,1.);
}
float bell40(float d,float w){
 float q=max(0.,1.-abs(d/w));return q*q*(3.-2.*q);
}
void tailor40(inout vec3 p,vec3 cut,int slot,bool sleeve,vec3 fit){
 bool lower=slot==2;
 int params=int(fit.x+.5),m=lower?int(fit.z+.5)&7:params&7;
 bool skirt=lower&&(int(fit.z+.5)&8)!=0;
 int reg=sleeve?1:lower?(skirt?3:2):0;
 float hem=.001*float(lower?(int(fit.z+.5)>>4):(sleeve?int(fit.y+.5)>>11:int(fit.y+.5)&2047));
 float x=cut.x,y=cut.y,z=cut.z,side=sign(x),end=y-hem;
 float bend=0.;
 if(sleeve&&abs(y-1.036)<.165)bend=flex40(x<0.?9:12);
 if(reg==2&&abs(y-.487)<.21)bend=flex40(x<0.?3:6);
 sew40=vec4(float((params&504)+m+1024*reg),hem,bend,lower?.001*float(int(fit.y+.5)&2047):float(params>>9));
 // Push the existing folded edge out, using the same radial field on both sides of a seam.
 // The cap and side normals can disagree, so do not offset along a split normal.
 if(end<-.006||y>1.432)return;
 vec2 axis=vec2(sleeve?side*.169:reg==2?side*.086*(1.-smoothstep(.725,.92,y)):0.,sleeve?-.004:0.);
 vec2 r=cut.xz-axis;
 float lift=.0024*bell40(end-.004,.017)+.0013*bell40(end-.023,.010);
 if(sleeve){
  float q=y-1.036+side*r.x*.38;
  lift+=smoothstep(-.016,.034,z)*(.0016+.003*bend)*(bell40(q-.034,.043)-.69*bell40(q+.001,.018));
  lift*=1.-smoothstep(1.19,1.28,y);
 }else if(reg==2){
  lift+=(.0019+.003*bend)*bell40(y-.51+side*r.x*.4,.041)*smoothstep(-.017,.047,-z);
  lift+=.0027*bell40(end-.056-r.x*.35,.028);
 }else if(!lower){
  float collar=bell40(length(vec2(x,z*1.04))-.085,.036)*bell40(y-1.387,.044);
  lift+=.0027*collar;
  lift+=.0016*bell40(y-1.023-abs(x)*.27,.042);
 }
 p.xz+=r*(lift*inversesqrt(max(.0005,dot(r,r))));
}
`
const frag=`
// Filter by the actual pixel footprint. Neither the cut nor the material changes with distance.
varying vec4 sew40;
float bell40(float d,float w){
 float t=clamp(1.-abs(d)/w,0.,1.);return t*t*(3.-2.*t);
}
float line40(float d,float w,float px){
 return (1.-smoothstep(max(0.,w-.55*px),w+.55*px,abs(d)))*min(1.,1.55*w/px);
}
float wave40(float t,float pitch,float px){
 return cos(6.283185*t/pitch)*(1.-smoothstep(.20,.57,px/pitch));
}
float fuzz40(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z)-.5;
}
// Signed displacement from a compressed trough and slack on either side.
// h.x = metre relief. h.y = local occlusion and lifted lip in linear light.
vec2 dart40(float d,float w,float power){
 float q=d/w;
 float rim=bell40(q-.80,1.26)+.39*bell40(q+1.10,1.08);
 float trough=bell40(q,.52)+.35*bell40(q,1.40);
 return power*vec2(w*(.255*rim-.128*trough),.132*rim-.246*trough);
}
vec2 stitch40(float d,float along,float px){
 float thread=line40(d,.00084,px)*(.64+.36*wave40(along,.0052,px));
 float sink=line40(d,.00183,px);
 return vec2(.00094*thread-.0004*sink,.70*thread-.32*sink);
}
vec2 piped40(float d,float along,float px){
 float bevel=bell40(d-.0028,.0036),seam=line40(d,.00145,px);
 return vec2(.00155*bevel-.00065*seam,.20*bevel-.37*seam)+stitch40(d-.0042,along,px);
}
vec2 fold40(vec3 p,int region,float hem,float bend,float u,float px){
 float y=p.y,x=p.x,z=p.z,a=abs(x),side=sign(x),d=y-hem;
 float front=smoothstep(-.014,.070,z),rear=smoothstep(-.01,.057,-z);
 vec2 h=vec2(0.);
 if(region==1){
  float left=a-.169;
  float axil=1.-smoothstep(-.026,.041,left);
  float f=y-1.037+.006*side+.006*sin(55.*left+side*.8);
  float inside=smoothstep(-.012,.036,z);
  float k=(.17+.58*inside+1.31*bend*inside)*(1.-smoothstep(.023,.084,abs(left)));
  h+=dart40(f+.29*left+.19*z,.018,k*(.4+.6*bell40(left,.040)));
  h+=dart40(f-.044-.26*left-.004*side,.013,k*.61*bell40(left+.023,.063));
  h+=dart40(f+.035-.44*left+.009*side,.021,k*.60*bell40(left-.018,.064));
  h+=dart40(y-1.204+.65*left,.023,.54*axil);
  h+=dart40(y-1.254-.64*left,.028,.8*axil);
  h.y-=.40*axil*bell40(y-1.233,.125);
  h+=dart40(d-.052-.33*left,.014,.6);
  h+=dart40(d-.079+.56*left,.019,.51);
  h+=piped40(d-.024,u,px)*.75;
  h+=stitch40(z+.006,y,px)*smoothstep(.012,.027,left);
  h+=dart40(left+.003*sin(y*23.)-.007,.016,.19);
 }else if(region==2){
  float a0=a-.086;
  float w=y-.483-.011*side+.007*sin(32.*a+side);
  h+=dart40(w-.42*a0+.011*side,.020,(.6+1.7*bend)*rear);
  h+=dart40(w+.038+.51*a0,.017,(.39+1.1*bend)*rear);
  h+=dart40(w-.043+.56*a0,.017,(.37+1.18*bend)*rear);
  h+=dart40(w+.043+.29*a0,.025,.35*front*bell40(a0-.028,.061));
  h+=dart40(w-.065-.42*a0,.026,.32*front*bell40(a0+.035,.078));
  float slack=d+.006*sin(42.*a+side)+.004*side;
  h+=dart40(slack-.036-.24*a0,.012,.71*bell40(a0+.030,.079));
  h+=dart40(slack-.069+.30*a0-.009*side,.019,.75*bell40(a0-.010,.077));
  h+=dart40(slack-.110-.33*a0+.006*side,.015,.46*bell40(a0-.043,.092));
  h+=dart40(y-.763-.34*a0+.007*side,.025,.59*front*bell40(a-.093,.084));
  h+=dart40(y-.826+.19*a0-.008*side,.014,.46*front*bell40(a-.084,.069));
  float press=bell40(y-.53,.47);
  h+=dart40(a0+.005*sin(15.*y+side),.022,.51*press*(front+rear));
  h+=piped40(z+.006,y,px)*smoothstep(.016,.047,a0);
  h+=stitch40(z-.005,y,px)*smoothstep(.016,.047,a0);
  float edge=y-.826-.92*(a-.094);
  h+=piped40(edge,a,px)*front*bell40(a-.134,.044);
  h+=piped40(y-.806,a,px)*rear*bell40(a-.086,.067);
  float top=y-.932;
  float loop=abs(a-.082);
  float B=(front+rear)*(1.-smoothstep(.022,.026,abs(top)));
  h+=B*(piped40(.008-loop,y,px)+vec2(.0024,.074)*bell40(loop,.011));
  h+=stitch40(top+.019,a,px)*(1.-B);
 }else if(region==3){
  float lobe=wave40(u+.009*(1.-y),.057,px);
  h+=vec2(.0027,.064)*lobe*smoothstep(.0,.30,1.-y);
  h+=piped40(y-.904,u,px);
 }else{
  float armpit=smoothstep(.063,.178,a);
  float sideMask=smoothstep(.021,.140,a);
  float f=y-1.026-.009*side+.006*sin(47.*x+13.*y);
  h+=dart40(y-1.238-.56*(a-.142)+.008*side,.018,.69*armpit);
  h+=dart40(y-1.190-.38*(a-.142)-.006*side,.027,.58*armpit);
  h.y-=.34*armpit*bell40(y-1.221,.108);
  h+=dart40(f+.010-.25*a-.006*sin(28.*x),.023,.72*sideMask);
  h+=dart40(f-.084+.26*a,.018,.62*sideMask);
  h+=dart40(f+.056+.085*a-.012*sin(19.*x),.016,.68*sideMask);
  h+=dart40(f-.11-.31*a,.032,.42*sideMask);
  h+=dart40(d-.046+.16*a-.007*sin(34.*x),.022,.46*sideMask);
  h+=dart40(a-.095-.018*sin(11.*y+side),.027,.38);
  h+=dart40(a-.052+.012*sin(12.*y-.8),.023,.32);
  h+=piped40(z+.004,y,px)*smoothstep(.090,.15,a);
  h+=stitch40(y-1.297-1.2*x*x,x,px)*rear;
  h.y-=.32*bell40(y-1.355,.077)*bell40(a,.128)*front;
 }
 h+=piped40(d-.012,u,px);
 h.y+=.105*bell40(d-.004,.004)-.21*bell40(d-.0002,.0024);
 return h;
}

// Garment-specific relief is placed at the original fittings, not replicated as a second mesh.
vec2 notions40(vec3 p,float hem,float px,int fly,int src){
 float x=p.x,y=p.y,a=abs(x),d=y-hem;
 vec2 h=vec2(0.);
 float top=1.35;
 bool lapel=fly==2||fly==4;
 if(lapel)top=src==2?1.12:src==3?1.192:1.201;
 if(fly==5)top=1.357;
 if(fly==1&&src==3)top=1.343;
 if(fly==1&&src==2)top=1.284;
 float pl=fly==8?1.218:hem+(src==1?.037:.007);
 float active40=smoothstep(pl-.003,pl+.009,y)*(1.-smoothstep(top-.003,top+.015,y));
 bool zip=fly==3||fly==7;
 if(fly>0&&fly!=6){
  float x0=fly==5?.061:fly==4&&src==2?.035:0.;
  float u=fly==5?a-x0:abs(x-x0)-.009;
  h+=piped40(u,y,px)*.84*active40;
  h.y-=.14*bell40(u,.009)*active40;
  if(zip){
    float teeth=line40(x,.0034,px)*active40;
    float side=wave40(y+.0015*sign(x),.0043,px);
    h+=teeth*vec2(.0012+.00062*side,.22+.45*side);
    h+=active40*stitch40(a-.007,y,px);
  }else if(src==1||src==3||src==2&&lapel){
    bool chef=fly==5;
    float bx=chef||fly==4?a-(src==3?.044:src==2?.047:.048):x+(src==3?.002:0.);
    float origin=chef?.987:src==1?pl+.016:top-(src==2?.017:fly==4?.053:.013);
    float pitch=chef?.08:src==1?(top-pl-.028)/(fly==8?2.:3.):src==2?(fly==4?.090:.075):fly==4?.092:fly==1?.075:lapel?.108:.059;
    float by=y-origin;
    float off=by-pitch*floor(.5+by/pitch);
    float mask=active40*(chef?smoothstep(.955,.978,y):1.);
    float btn=length(vec2(bx,off));
    // Buttonhole with oversewn edge and recessed button shadow, original disc stays on top.
    float hole=length(vec2(max(0.,abs(bx-.009)-.006),off));
    mask*=smoothstep(.005,.008,btn);
    if(src==3&&lapel)mask*=smoothstep(.972,.99,y);
    if(src==2)mask*=smoothstep(hem+.01,hem+.024,y);
    h+=mask*(vec2(-.0010,-.57)*line40(hole,.0015,px)+vec2(.0006,.17)*line40(hole-.0023,.00095,px));
    h.y-=mask*(.41*bell40(btn,.014)+.17*bell40(length(vec2(bx-.002,off+.006)),.010));
  }
 }
 if(lapel){
  float z=a-.010-.51*(y-1.226);
  float shape=bell40(y-1.307,.103);
  h+=shape*(piped40(z-.011,y,px)+vec2(.002,.082)*bell40(z,.018)-vec2(.0005,.31)*bell40(z-.015,.014));
 }
 if(src==1&&fly==6){
  h+=piped40(y-1.069,x,px)*(1.-smoothstep(.092,.097,a));
  h+=piped40(.098-a,y,px)*bell40(y-1.002,.078);
 }else if(lapel||zip||src==1&&fly==1){
  float base=src==1?hem+.10:src==2?max(.927,hem+.062):max(hem+.175,1.024)-.033;
  float axis=src==1?.087:src==2?.100:.091;
  float along=y-base,edge=a-axis-along*.428;
  float mask=1.-smoothstep(.035,.045,abs(along));
  if(src==2&&!zip){
   edge=along-.039;mask=1.-smoothstep(.029,.035,abs(a-.10));along=a;
  }
  h+=mask*(piped40(edge+.007,along,px)+.83*stitch40(edge-.006,along,px)-vec2(.0007,.28)*bell40(edge+.010,.006));
 }
 return h;
}
// A small fibre repeat with analytical coverage, in metres of unworn cloth.
vec3 fibre40(vec2 uv,float px,int m){
 float u=uv.x,v=uv.y;
 float fuzz=fuzz40(floor(uv*vec2(630.,790.)))*(1.-smoothstep(.0008,.0022,px));
 float nep=fuzz40(floor(uv*vec2(275.,317.)))*(1.-smoothstep(.0017,.0041,px));
 float w,rough,k;
 if(m==2){
  float loop=abs(fract(u/.0058)-.5);
  float yarn=wave40(v+.0045*loop,.0046,px);
  w=.115*wave40(u,.0058,px)+.13*yarn+.064*wave40(u,.0116,px)+.12*fuzz;
  rough=.82;k=.0022;
 }else if(m==3){
  w=.16*wave40(u-.63*v,.00355,px)+.08*wave40(u+1.16*v,.0024,px)+.19*fuzz+.10*nep;
  rough=.69;k=.0015;
 }else if(m==4){
  float zig=abs(fract(u/.013)-.5);
  w=.056*wave40(v+.008*zig,.0033,px)+.21*fuzz+.12*nep+.024*wave40(u,.0065,px);
  rough=.87;k=.0013;
 }else if(m==5){
  w=.021*wave40(u,.0029,px)+.024*wave40(v,.0029,px)+.056*fuzz;
  rough=.48;k=.0006;
 }else if(m==6){
  w=.048*wave40(u-.16*v,.00275,px)+.014*wave40(v,.0026,px)+.044*fuzz;
  rough=.395;k=.00095;
 }else{
  float a=wave40(u,.00285,px),b=wave40(v,.00275,px);
  w=.070*(a+b)+.095*a*b+.125*fuzz+.055*nep;
  rough=.72;k=.00125;
 }
 return vec3(w*k,w,rough);
}

// Perturb the existing world normal by the surface gradient before evaluating the same three lights as the face.
vec3 cloth40(vec3 p,inout vec3 N,vec3 dye){
 vec3 dx=dFdx(vX),dy=dFdy(vX);
 float px=max(.000035,.5*(length(dx)+length(dy)));
 int code=int(sew40.x+.5),reg=code>>10,fly=(code>>3)&15,src=(code>>7)&7,m=code&7;
 float hem=sew40.y,d=p.y-hem,x=p.x,y=p.y,z=p.z,a=abs(x);
 if(m==0||d<-.0055||y>1.465)return vec3(1.,vM.x,0.);
 bool arm=reg==1,leg=reg==2;
 float u=(x+sign(x)*(arm?-.169:leg?-.086:0.))+.37*z;
 float v=y+.0035*sin(x*24.+z*16.);
 vec2 h=fold40(p,reg,hem,sew40.z,u,px);
 vec3 fibre=fibre40(vec2(u,v),px,m);
 float front=smoothstep(.027,.078,z);
 if(reg==0){
  h+=notions40(p,hem,px,fly,src)*front;
  float collar=length(vec2(x,z*1.18))-.088;
  h+=bell40(y-1.38,.060)*(piped40(collar,y,px)-vec2(.001,.26)*bell40(collar-.010,.024));
 }else if(reg>=2){
  // Under the top hem. Use the body's specified length even when the person sits down.
  h.y-=.34*bell40(y-sew40.w+.006,.047);
 }
 if(m==5){
  float pitch=arm?(src==3?.098:.078):src==2?.076:src==3?(1.343-hem)/max(sew40.w,1.):.089;
  float crease=fract(((arm&&src==3?y-.833:d)+.001*sin(27.*u))/pitch+.5)-.5;
  float quilt=smoothstep(.010,.068,d)*(1.-smoothstep(1.278,1.367,y));
  float q=crease*pitch;
  h*=.67;
  h+=quilt*(vec2(.0023,.055)*(1.-cos(6.283185*crease))-vec2(.0018,.215)*bell40(q,.009)+.8*stitch40(q,u,px));
 }
 // Ease the added fold shadow on near-white cloth only. Keep its dye, highlights and the scene's shadows.
 float lo=min(dye.r,min(dye.g,dye.b)),hi=max(dye.r,max(dye.g,dye.b));
 float white=smoothstep(.50,.77,lo)*(1.-smoothstep(.165,.30,(hi-lo)/max(.001,hi)));
 h.y-=.26*white*min(h.y,0.);
 h.x*=1.-.16*white;
 fibre.y-=.17*white*min(fibre.y,0.);
 float field=h.x+fibre.x;
 vec3 t=cross(dy,N),b=cross(N,dx);
 float det=dot(dx,t);
 vec3 grad=(t*dFdx(field)+b*dFdy(field))*(sign(det)/max(1.e-11,abs(det)));
 N=normalize(N-grad*inversesqrt(1.+1.75*dot(grad,grad)));
 // Small, dye-independent changes in fibre direction. Preserve white shirt detail in the highlights.
 float broad=.021*sin(45.*u+2.1*sin(19.*y))+.017*sin(37.*v-13.*x);
 float occl=clamp(.943+.014*white+h.y+fibre.y+broad,.27,1.36);
 vec3 V=normalize(cameraPosition-vX);
 float grazing=1.-max(0.,dot(V,N));
 float glint=m==6?.086:m==5?.042:m==4?.012:m==2?.015:.008;
 float scatter=glint*(.095+grazing*grazing)*occl;
 return vec3(occl,fibre.z,scatter);
}
`
function shader(vertex,fragment,wardrobe=false){
 const one=(s,find,replace)=>{
  if(s.indexOf(find)<0)throw Error('cloth40 + merge39 | '+find)
  return s.replace(find,()=>replace)
 }
 const cut=wardrobe?'bind34':'rest40'
 const raw=wardrobe?'':'varying vec3 rest40;\n'
 const inputs=wardrobe?'':'uniform vec3 fit40;\n'
 let v=one(vertex,'void main(){',raw+inputs+vert+'\nvoid main(){')
 const select=wardrobe?`
   int s40=extra34?int(floor(aT.x*65535.+.5))%1024:(mat34==5?2:cloth34?1:0);
   if(!extra34&&mat34==7&&cls==1&&p.y>.115&&p.y<.741)s40=2;
   if(!extra34&&mat34==7&&arm34&&p.y>.775)s40=1;
   if(s40>0&&s40<=2){
    vec3 fit=texelFetch(fabric34,ivec2(14,row34),0).yzw;
    if(!extra34&&state34.w>.5&&arm34)fit.y=mod(fit.y,2048.)+1169.*2048.;
    tailor40(p,bind34,s40,arm34&&s40==1,fit);
   }`:`
   rest40=aP*(32767./16000.);
   int zone40=(int(aC.a*255.+.5)%128)/10;
   if(zone40==7&&cls==1&&p.y>.115&&p.y<.741)zone40=5;
   if(zone40==7&&(cls==2||cls==3)&&p.y>.775)zone40=4;
   if(zone40>=3&&zone40<=5)tailor40(p,rest40,zone40==5?2:1,cls==2||cls==3,fit40);`
 v=one(v,'// Coat hem only.', 'sew40=vec4(0.);\n'+select+'\n // Coat hem only.')
 let f=one(fragment,'void main(){',raw+frag+'\nvoid main(){')
 f=one(f,'vec3 li=mix(', 'vec3 fabric40=cloth40('+cut+',N,al);\n vec3 li=mix(')
 f=one(f,'vec3 c=al*', 'if(sew40.x>.5)al*=fabric40.x;\n vec3 c=al*')
 f=one(f,'float r=max(.2,vM.x)','float r=max(.2,fabric40.y)')
 f=one(f,'#ifdef NEAR','if(fabric40.z>0.)c+=li*vM.z*fabric40.z;\n #ifdef NEAR')
 return [v,f]
}
// Compile only at the native draw. Leave the source strings untouched for the wardrobe adapter.
function native(m,id){
 if(!m.uniforms.fit40)m.uniforms.fit40={value:nativeFit(id)}
 m.onBeforeCompile=s=>{
  const pair=shader(s.vertexShader,s.fragmentShader)
  s.vertexShader=pair[0];s.fragmentShader=pair[1]
 }
 m.customProgramCacheKey=()=>'ANS-cloth40-A'
}
// HERD6 onesies have a different rest frame. Match the original wardrobe colour mask.
// The same knit or plain weave is reused. Hands, face, stroller and shoes stay on the original material.
function baby(m){
 m.customProgramCacheKey=()=>'ANS-cloth40-baby'
 m.onBeforeCompile=s=>{
  const vary='varying vec4 suit40;\n'
  s.vertexShader=vary+s.vertexShader.replace('vM=vec4(.8,',
   'suit40=vec4(p,(aC.a<.5&&aC.g>aC.r+.02&&aC.b>aC.r)?1.:0.);vM=vec4(.8,')
  const helpers=frag.slice(frag.indexOf('float bell40('),frag.indexOf('vec2 fold40('))
  const fib=frag.slice(frag.indexOf('vec3 fibre40('),frag.indexOf('// Perturb'))
  s.fragmentShader=vary+helpers+fib+s.fragmentShader.replace('vec3 li=mix(',`
    vec3 suit=suit40.xyz;
    float res40=max(.00005,.5*(length(dFdx(vX))+length(dFdy(vX))));
    if(suit40.w>.999){
      vec2 cloth=vec2(suit.x+.39*suit.z,suit.y);
      vec3 thread=fibre40(cloth,res40,suit.y<.07?1:2);
      float d=cloth.y-.071+.006*sin(38.*cloth.x);
      float a=abs(suit.x);
      vec2 seam=piped40(d,cloth.x,res40);
      vec2 drape=dart40(d-.024-.19*a,.010,.72)+dart40(d+.027-.27*a,.012,.64);
      float cuff=bell40(a-.095,.035);
      drape+=cuff*dart40(suit.y-.17-.49*suit.z,.011,.8);
      al*=clamp(.955+thread.y+seam.y+drape.y,.39,1.25);
      N=normalize(N+vec3(0.,(seam.x+drape.x+thread.x)*93.,0.));
    }
    vec3 li=mix(`)
 }
}
G.ANS_CLOTH40={palette,slot,shader,native,baby}
})(globalThis)
