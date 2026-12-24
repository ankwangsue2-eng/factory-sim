// AN’S · 들판과 네 겹 산등성이. 모든 색, 원경 재질, 길은 이 배경 소속입니다.
// origin26, ray26 are in site metres. minute26 = 0 sun / 1 sunset / 2 night.
globalThis.ANSVista26Pack = {
 textures:{
  relief26:{file:'relief.webp',band:true},
  air26:{file:'air.webp',band:true},
  fields26:{file:'fields.webp',mirror:true,anisotropy:2}
 },
 fragment:`// Site-wide albedo. Tree lines, paddy levees and watercourses are in
// metric world coordinates. The two arterial roads continue the same
// centre lines, kerbs and dash phases as buildSite() and buildRoad().
uniform sampler2D fields26;
float kerb26(float d,float halfW,float aa){
 return (1.-smoothstep(max(0.,halfW-aa),halfW+aa,abs(d)))*min(1.,halfW/aa);
}
vec4 canopy26(vec2 o){
 return texture2D(fields26,.5+vec2(1.,-1.)*o/(vec2(340.)+abs(o))*.625);
}
vec3 field26(vec2 p,float dist,float minute,vec2 direction,float inclination){
 vec2 o=p-vec2(307.5,-.5);
 vec2 uv=.5+vec2(1.,-1.)*o/(vec2(340.)+abs(o))*.625;
 vec4 site=texture2D(fields26,uv);
 vec3 col=site.rgb*255.;
 float z=p.y, road=z-89.5;
 float dx=p.x-230.5;
 vec2 aa=max(vec2(.018),.56*fwidth(p));
 float dusk=clamp(1.-abs(minute-1.),0.,1.),night=clamp(minute-1.,0.,1.);
 if(z<-109.&&abs(dx)<5.8){
  float phase=abs(mod(z+112.-1.65+3.,6.)-3.);
  float mid=kerb26(phase,1.65,aa.y)*kerb26(dx,.140625,aa.x);
  vec3 asphalt=mix(vec3(83.,85.,92.),vec3(254.,252.,247.),mid);
  col=mix(col,asphalt,kerb26(dx,4.50,aa.x));
 }
 if(z>70.&&z<115.){
  float median=abs(road);
  vec3 paving=mix(vec3(208.,203.,195.),vec3(180.,173.,167.),kerb26(median-14.33,.31,aa.y));
  float detail=1.-smoothstep(.085,.295,max(aa.x,aa.y));
  if(detail>0.){
   // The avenue uses 500 mm pavers in a 4 m repeat.
   vec2 tile=mod(floor(p*2.),8.);
   vec3 hash3=fract(vec3(tile.xyx)*.1031);
   hash3+=dot(hash3,hash3.yzx+33.33);
   vec2 seams=abs(fract(2.*p+.5)-.5);
   float grit=fract((hash3.x+hash3.y)*hash3.z)-.5;
   paving+=vec3(detail*(grit*16.+1.-13.*kerb26(min(seams.x,seams.y),.025,2.*max(aa.x,aa.y))));
  }
  float bars=kerb26(mod(p.x-218.+2.25,8.)-4.,1.75,aa.x);
  float lanes=abs(mod(median-1.+1.625,3.25)-1.625);
  float separator=bars*kerb26(lanes,.070,aa.y)*step(2.6,median)*step(median,12.4);
  float tracks=abs(abs(fract((median-1.)/3.25)-.5)-.233);
  vec3 tar=vec3(91.,94.,100.)+detail*(1.7-6.3*(1.-smoothstep(.0,.135,tracks)));
  vec3 asphalt=mix(tar,vec3(254.,252.,248.),separator);
  asphalt=mix(asphalt,vec3(248.,196.,62.),kerb26(median-1.25,.075,aa.y));
  vec3 island=mix(vec3(159.,148.,132.),vec3(188.,186.,177.),kerb26(median-.91,.09,aa.y));
  asphalt=mix(asphalt,island,kerb26(road,1.,aa.y));
  vec3 avenue=mix(paving,asphalt,kerb26(road,14.,aa.y));
  col=mix(col,avenue,kerb26(z-92.,19.,aa.y));
 }
 // Pruned crowns and broadleaf clumps. Alpha records their dome heights.
 // Three samples toward the eye lift leaves from their painted footprints.
 float gain=(1.-smoothstep(325.,495.,dist))*(1.-smoothstep(1.48,2.70,-inclination));
 if(gain>.001 && (abs(o.x)>76.||abs(o.y)>98.)){
  vec2 shift=direction*min(2.28,1.54/max(.01,-inclination));
  // The plot (179 x 223 m) covers this picture. Crowns that lean over its edge
  // were cut on a ruler line, so the lean closes up over the last few metres.
  vec2 way=mix(vec2(-1.),vec2(1.),step(0.,direction))*max(abs(direction),vec2(1.e-5));
  vec2 wide=vec2(89.5,111.5)*sign(way),enter=(-wide-o)/way,leave=(wide-o)/way;
  float gate=max(enter.x,enter.y);
  if(gate>0.&&gate<min(leave.x,leave.y))shift*=min(1.,gate/(3.*length(shift)));
  vec4 a=canopy26(o-shift),b=canopy26(o-shift*2.),c=canopy26(o-shift*3.);
  vec3 veg=col*(1.-.34*smoothstep(.018,.238,1.-site.a));
  veg=mix(veg,a.rgb*211.,smoothstep(.038,.272,1.-a.a));
  veg=mix(veg,b.rgb*253.,smoothstep(.174,.403,1.-b.a));
  veg=mix(veg,c.rgb*289.,smoothstep(.345,.545,1.-c.a));
  col=mix(col,veg,gain);
 }
 vec3 tone=col*(vec3(1.)-dusk*vec3(.098,.214,.281)-night*vec3(.605,.535,.395))
           -dusk*vec3(1.4,3.5,.9)-night*vec3(7.7,6.1,5.5);
 // Alpha stores sunset occlusion beyond the original plot, sampled
 // once from the existing building and light. No runtime shadow pass.
 // The building footprint reserves 288 x 416 alpha texels for sunset.
 if(dusk>.1&&p.x>386.&&p.x<492.&&z>-144.&&z<10.){
  vec2 shadowUV=(vec2(880.,1232.)+(p-vec2(385.,-145.))*vec2(1.,-1.)/.375)/2048.;
  float dim=clamp(1.613*(1.-texture2D(fields26,shadowUV).a),0.,1.);
  tone*=mix(vec3(1.),vec3(.568,.737,.90),dim);
 }
 if(minute>.5){
  float x=mod(p.x-240.,30.)-15.,w=mod(z+115.,36.)-18.;
  float k=min(length(vec2(x,abs(road)-14.52)),length(vec2(w,dx+5.04))+step(-110.,z)*150.);
  tone+=(.3*dusk+night)*vec3(1.,.78,.42)*(145.*kerb26(k,.9,max(.14,aa.x))+30.*(1.-smoothstep(0.,8.,k)));
 }
 return clamp(tone/255.,.0,1.);
}

// Infinite ground with a circular chain of four separate tree-covered ridgelines.
// All ray positions are in site metres. No sky colours are attached to a window.
uniform float minute26;
uniform sampler2D relief26,air26;
varying vec3 origin26,ray26;
const vec2 centre26=vec2(307.5,-.5);
const float TAU26=6.283185307;
float bearing26(vec2 p){return .5+atan(p.x,-p.y)/TAU26;}
float cross26(vec2 o, vec2 ray,float r){
 float s=dot(o,ray);
 return sqrt(max(0.,s*s-dot(o,o)+r*r))-s;
}
vec3 daylight26(vec3 sun,vec3 late,vec3 dark){
 return minute26<.5?sun:minute26<1.5?late:dark;
}
vec3 skies26(vec2 dir,float elevation){
 vec3 gaze=normalize(vec3(dir,max(0.,elevation)));
 float h=gaze.z, theta=bearing26(dir);
 vec3 sun=normalize(daylight26(vec3(.86,.60,.76),vec3(-1.24,.62,.329),vec3(.52,-.84,.388)));
 float dotS=clamp(dot(sun,gaze),0.,1.);
 float shine=dotS*dotS;shine*=shine;shine*=shine;
 vec3 light=daylight26(vec3(.823,.91,.947),vec3(1.,.71,.47),vec3(.237,.317,.46));
 vec3 upper=daylight26(vec3(.176,.493,.803),vec3(.275,.32,.592),vec3(.027,.053,.145));
 vec3 sky=mix(light,upper,smoothstep(.02,.79,h));
 if(minute26<.5){
   sky+=vec3(.125,.079,.034)*shine;
 }else if(minute26<1.5){
   sky=mix(sky,vec3(1.,.495,.333),.48*exp(-44.*(h-.22)*(h-.22)));
   sky+=vec3(.224,.144,.038)*shine;
 }
 float glare=exp(-36.*(1.-dotS));
 sky+=glare*daylight26(vec3(.21,.18,.15),vec3(.34,.25,.14),vec3(.066,.085,.109));
 // Soft cirrus and sunlit cumulus are sampled by celestial bearing, including at the seam.
 float elev=clamp(1.04*h,.002,.997);
 vec3 atm=textureLod(air26,vec2(theta,elev),0.).rgb;
 float alpha=atm.r*smoothstep(.022,.16,h)*(1.-smoothstep(.89,.999,h));
 vec3 shade=daylight26(vec3(.593,.716,.806),vec3(.535,.376,.454),vec3(.116,.18,.281));
 vec3 bright=daylight26(vec3(1.,.995,.969),vec3(1.,.779,.592),vec3(.33,.416,.532));
 vec3 cloud=mix(shade,bright,smoothstep(.06,.90,atm.g));
 cloud+=glare*daylight26(vec3(.12,.11,.08),vec3(.16,.122,.087),vec3(.079,.076,.081));
 if(minute26>1.5)sky+=smoothstep(.157,.57,atm.b)*vec3(.95,.978,1.)*smoothstep(.18,.48,h);
 float radius=minute26<.5?.024:minute26<1.5?.033:.022;
 // Compensate the local angular scale of the diorama projection, keeping
 // celestial discs circular while the horizon spans a wide field of view.
 float gap=length(sun-gaze);
 if(isOrthographic){
  vec2 along=normalize(sun.xy);
  vec2 q=vec2(dot(gaze.xy,vec2(-along.y,along.x)),dot(gaze,vec3(-along*sun.z,length(sun.xy))));
  vec2 dx=dFdx(q),dy=dFdy(q);float area=dx.x*dy.y-dx.y*dy.x;
  if(dotS>.965&&abs(area)>1.e-11){
   vec2 pixel=vec2(dy.y*q.x-dy.x*q.y,dx.x*q.y-dx.y*q.x)/area;
   gap=length(pixel)*clamp(length(dy)*.81,.00006,.04);
  }
 }
 float disc=1.-smoothstep(radius-.0018,radius+.0018,gap);
 sky=mix(sky,daylight26(vec3(1.),vec3(1.,.957,.767),vec3(.987,.974,.90)),disc);
 return mix(sky,cloud,alpha*daylight26(vec3(.82),vec3(.84),vec3(.58)).r);
}
vec4 ridge26(vec2 x,vec2 d,float originY,float slope,float R,float i,float offset){
 float t=cross26(x,d,R);
 float y=(originY+t*slope)/R;
 if(y<-.01||y>.42||t<=0.)return vec4(0.);
 vec2 p=(x+d*t)/R;
 vec2 uv=vec2(bearing26(p),(.0+3.-i+clamp((y-offset)/.31,.008,.992))*.25);
 vec3 dem=textureLod(relief26,uv,0.).rgb;
 float depth=i/3.;
 float a=smoothstep(.12,.87,dem.b)*smoothstep(.0,.097-.013*depth,y);
 vec2 solar=normalize(daylight26(vec3(.86,.6,0.),vec3(-1.24,.62,0.),vec3(.58,-.56,0.)).xy);
 float lit=(dem.r-.5)*dot(vec2(-p.y,p.x),solar)+.57*(dem.g-.54);
 vec3 low=daylight26(vec3(.209,.395,.296),vec3(.211,.251,.280),vec3(.048,.097,.126));
 vec3 upper=daylight26(vec3(.473,.641,.727),vec3(.58,.463,.539),vec3(.131,.187,.28));
 vec3 leaf=daylight26(vec3(.072,.094,-.017),vec3(.053,.018,-.012),vec3(.005,.012,.019));
 vec3 col=mix(low,upper,smoothstep(-.1,1.24,depth));
 col+=leaf*(1.-depth)*smoothstep(.095,.26,y);
 col+=vec3(.211,.191,.119)*lit*(1.-.69*depth)*(1.-minute26*.389);
 vec3 mist=daylight26(vec3(.778,.858,.873),vec3(.971,.689,.522),vec3(.255,.337,.475));
 float base=1.-smoothstep(.0+.126*depth,.185+.14*depth,y);
 col=mix(col,mist,.085+.218*depth+.28*base);
 return vec4(col,a);
}
void main(){
 vec3 d=normalize(ray26),o=origin26;
 vec2 O=o.xz-centre26;
 float horizontal=max(.00001,length(d.xz)),slope=d.y/horizontal;
 vec2 dir=horizontal>.00002?d.xz/horizontal:vec2(0.,1.);
 // The diorama camera has parallel rays. Preserve its exact projection across
 // the entire existing site. Give only the land beyond its far side a horizon.
 if(isOrthographic&&slope> -1.04){
  float lens=(1.-smoothstep(.375,1.04,-slope))*.0096;
  float t=dot(abs(dir),vec2(90.,112.))+3.-dot(O,dir);
  float y0=o.y+t*slope;
  if(y0>0.&&t>0.){
   O+=dir*t;
   o=vec3(centre26.x+O.x,y0,centre26.y+O.y);
   float ramp=smoothstep(0.,23.,y0);
   lens*=.56+.44*ramp;
   vec2 ray=dir+(O-dir*dot(O,dir))*(lens*.237*ramp);
   slope=(slope+y0*lens)/length(ray);dir=normalize(ray);
  }
 }
 float landT=(o.y+.05)/max(-slope,.00001);
 vec2 ground=o.xz+dir*landT;
 float range=length(ground-centre26);
 vec3 col=vec3(0.);
 // Orthographic pixels live on a plane, not at a pinhole. The lower
 // rows can lie below grade. A signed intersection is correct there.
 // Only the far horizon may fade to sky, never the near half of the site.
 float forward=dot(ground-centre26,dir);
 bool hit=slope<-.00001 && (isOrthographic||landT>0.);
 bool horizon=!isOrthographic || (forward>0. && slope> -1.04);
 if(hit && (!horizon || range<1250.)){
  vec3 land=field26(ground,range,minute26,dir,slope);
  vec3 fog=daylight26(vec3(.666,.787,.799),vec3(.876,.646,.465),vec3(.134,.209,.276));
  float haze=.9*smoothstep(139.,820.,range);
  if(isOrthographic)haze*=1.-.83*smoothstep(120.,390.,-forward);
  col=mix(land,fog,haze);
 }
 if(!hit || (horizon && range>338.)){
  float t=cross26(O,dir,1460.);
  float h=(o.y+slope*t)/1460.;
  vec3 sky=skies26(normalize(O+dir*t),h);
  if(!hit||range>1240.)col=sky;
  vec4 q=ridge26(O,dir,o.y,slope,1230.,3.,.015);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,825.,2.,.0);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,538.,1.,-.014);col=mix(col,q.rgb,q.a);
  q=ridge26(O,dir,o.y,slope,345.,0.,-.023);col=mix(col,q.rgb,q.a);
 }
 col=clamp(col,0.,1.);
 vec3 linear=mix(col/12.92,pow((col+.055)/1.055,vec3(2.4)),step(vec3(.04045),col));
 gl_FragColor=linearToOutputTexel(vec4(linear,1.));
}
`
};
