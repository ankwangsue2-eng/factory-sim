// 3 nearest-filtered reads per rigid vertex. One optional second frame at a seam.
// Garment and skin attributes are uniforms. The ID mask is compiled only when testing.
const vertexPerson=`
precision highp float;
uniform sampler2D bones;
uniform sampler2D wear;
#define wardrobe(n) texture2D(wear,vec2((n+.5)/5.,(row+.5)/ROWS))
uniform float block;
attribute float rid;
attribute vec4 part;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
#ifdef IDPASS
varying vec3 maskId;
#endif
void transform(float j,float row,vec3 p,vec3 n,out vec3 P,out vec3 N){
 vec2 addr=vec2((3.*j+.5)/72.,(row+.5)/ROWS);
 vec4 x=texture2D(bones,addr);
 vec4 y=texture2D(bones,addr+vec2(1./72.,0.));
 vec4 z=texture2D(bones,addr+vec2(2./72.,0.));
 vec4 h=vec4(p,1.);
 P=vec3(dot(x,h),dot(y,h),dot(z,h));
 vec3 a=vec3(x.y,y.y,z.y);
 N=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n))+a*n.y*(inversesqrt(max(.0001,dot(a,a)))-1.));
}
void main(){
 float row=rid+block;
 vec4 top=wardrobe(0.),pants=wardrobe(1.),skin=wardrobe(2.),hair=wardrobe(3.),garment=wardrobe(4.);
 float id=part.x,s=part.y,k=step(.5,s),W=skin.w,style=top.w;
 float seated=fract(garment.z)*4.;
 float shoe=mod(floor(garment.z),2.),prop=mod(floor(garment.z*.5),8.),uni=mod(floor(garment.z/16.),4.);
 float printID=mod(floor(garment.z/64.),4.);
 bool meal=prop==5.||prop==6.;
 #ifdef NOTOTE
 bool tote=false;if(id==15.&&garment.z>=512.){gl_Position=vec4(2.,2.,2.,1.);return;}
 #else
 bool tote=prop==2.||mod(floor(garment.z/256.),2.)==1.;
 #endif
 #ifdef NOTRAY
 if(id==13.||id==22.||id==23.||(id==14.||id==15.)&&(prop==1.||meal)){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 #ifdef NOSERVE
 if(id==14.&&prop==4.){gl_Position=vec4(2.,2.,2.,1.);return;}
 #endif
 bool hidden=(id==11.&&style!=2.&&style!=5.)||(id==12.&&pants.w==0.&&uni==0.&&seated<=.0001)||(id==19.&&style==7.)||
  (id==13.&&prop!=1.&&!tote&&!meal)||(id==14.&&prop!=1.&&prop<4.)||(id==15.&&prop!=3.&&prop!=6.)||
  (id==21.&&!tote)||(id==22.&&prop!=1.&&!meal)||(id==23.&&prop!=6.);
 if(hidden){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=position,n=normal,c=top.xyz,second=skin.xyz,p2=p;
 float j=1.,j2=0.,w=0.,ao=1.,mask=0.,boundary=1.,surface=0.;
 vec2 uv=vec2(.5);
 float cell=0.;
 vec3 apron=uni==1.?vec3(.83,.706,.54):uni==2.?vec3(.142,.213,.263):vec3(.115,.253,.218);
 meta=vec4(id,uni,hair.w,garment.w);
 feature=vec4(position,1.);
 if(id==0.||id==3.||id==12.||id==20.){
   p.x*=W;p.z*=.5+.5*W;
   if(id==0.){
     j=1.;j2=0.;w=1.-smoothstep(.03,.27,p.y);
     if(uni==0.&&pants.w==0.){float edge=1.-smoothstep(-.034,.049,p.y);p.xz*=1.+.066*edge;p.z+=.013*edge;}
     // Tuck the hem at the waist before the legs swing under it.
     float tuck=(1.-smoothstep(-.03,.103,p.y))*(pants.w>.5||uni>.5?.754:seated);
     p.xz*=1.-(pants.w>.5||uni>.5?.226:.102)*tuck;
     p.y+=.081*tuck;
     p2=p;second=apron;
     cell=uni>0.?4.+uni:printID>0.?13.+printID:4.;
     uv=vec2(.5+position.x/.414,(.5-position.y)/.6);
     mask=smoothstep(-.01,.031,position.z);
     ao-=.173*smoothstep(.12,.175,abs(position.x))*(1.-smoothstep(.032,.116,abs(p.y-.316)));
     ao-=.09*(1.-smoothstep(.022,.115,abs(p.y-.027)))+.14*smoothstep(.39,.475,p.y);
   }else if(id==3.){j=21.;surface=1.;c=skin.xyz;ao=.79-.16*smoothstep(.48,.573,p.y);}
   else if(id==12.){
     j=15.;c=pants.xyz;
     float flare=1.-smoothstep(-.26,.04,p.y);
     p.z*=1.04+.16*flare;p.x*=1.+.042*flare;
     if(uni>0.){c=apron;p.xz*=vec2(1.105,1.21);p.y*=.57;}
     // Lay the skirt over the two thighs and tuck its underside above the seat.
     float lap=clamp((.044-position.y)/.354,0.,1.);
     vec3 folded=vec3(position.x*W*1.075,.046-lap*(uni>.5?.292:.398),
          max(-.048,position.z*.91+.018-.019*smoothstep(.84,1.,lap)));
     // The last ring is the curved front edge over the lap.
     float hem=smoothstep(.972,1.,lap);
     folded.z=mix(folded.z,max(-.041,position.z*.30+.003),hem);
     folded.y-=.024*hem;
     p=mix(p,folded+vec3(0.,.008*lap,.014*sin(3.14159*lap)),smoothstep(.0,.88,seated));
     if(pants.w==0.&&uni==0.){
       // Reuse the unused skirt rings as a curved trouser seat. The thighs
       // rotate independently and would otherwise expose their open top.
       float t=clamp((position.y+.31)/.354,0.,1.);
       float width=.744+.256*smoothstep(.0,.38,t);
       j=0.;
       p=vec3(position.x*W*width*.93,-.069+.13*t,
          position.z*width*.85-.012-.009*(1.-t))*smoothstep(.015,.58,seated);
     }
     ao-=.13*smoothstep(-.12,.037,p.y);
   }else{
     p.y-=.021*smoothstep(.017,.075,p.z)*(1.-part.z);p.z+=.005*step(.01,p.z);
     c=mix(c,vec3(.994,.943,.86),uni>.5?.33:.16);
   }
 }else if(id==1.||id==2.||id==10.||id==11.||id==18.||id==19.){
    j=2.;
    if(id==1.||id==10.||id==18.){
      c=skin.xyz;second=hair.xyz;surface=1.;
      if(id==1.){
        p.x*=mix(.963+.09*fract(7.3*W),1.,smoothstep(.021,.11,p.y));
        p.z+=.0045*smoothstep(.078,.094,p.z)*(1.-smoothstep(.005,.022,abs(p.x)));
        p.z-=.002*smoothstep(.107,.118,p.y)*(1.-smoothstep(.126,.135,p.y))*step(.05,p.z);
        cell=1.;uv=vec2(.5+position.x/.224,1.-position.y/.233);mask=smoothstep(.02,.06,p.z);
        ao-=.149*(1.-smoothstep(.014,.054,p.y))+.077*smoothstep(.13,.173,p.y);
        feature.w=style;
      }else if(id==18.)c*=vec3(.966,.866,.824);
      else ao=.95;
    }else{
      c=hair.xyz;surface=2.;
      float drape=1.-part.z,front=smoothstep(-.018,.08,p.z),u=p.x/.10;
      float bob=style==3.?1.:0.,longH=style==4.?1.:0.,wave=style==6.?1.:0.;
      if(id==11.&&style==5.){p.y=(p.y-.262)*1.93+.16;p.z-=.033+(.14-p.y)*.24;p.x*=.83;}
      if(id==19.){
        p.y+=drape*((style==0.?.042:style==1.?.034*(s+1.):.012)-.05*bob-.094*longH+.017*wave);
        p.x+=s*drape*(-.003+.012*(bob+longH));
      }
      if(id==2.){
        float t=clamp((.197-p.y)/.118,0.,1.);
        float edge=style==0.?.173:style==1.?.154+.032*u:style==7.?.198:style==3.?.15:.172;
        float drop=(1.-front)*(.093*bob+.215*longH+(style==5.?.012:0.));
        float hairline=edge+.009*sin(3.1*u+style)+.0045*wave*sin(u*17.);
        p.y+=t*front*(hairline-.076)-drape*drape*drop;
        p.y+=step(part.z,.02)*(.016+.021*abs(u))*(1.-front);
        p.z-=drape*drape*drop*.24;
        p.xz*=1.-.108*t*(1.-front)*(1.-longH-bob)+.016*front;
        p.x*=1.+.107*drape*(longH+bob);
        p.x+=.012*sin(part.z*3.14)*float(style==1.);
        if(wave>.5){p.xz*=1.+.055*sin(u*13.+p.z*84.);p.y+=.018*part.z;}
        if(style==7.)p.y-=.018*part.z;
      }
      cell=9.;uv=vec2(.5+p.x*3.74+p.z*.42,.91-p.y*3.19);mask=.74;
      c*=.926+.193*max(0.,1.-abs(p.y-.183)*18.);
    }
 }else if(id>=4.&&id<=7.){
   bool arm=id>=6.,upper=id==4.||id==6.;
   float t=p.y,prox=arm?9.+3.*k:3.+3.*k;
   j=upper?prox:prox+1.;j2=upper?prox+1.:prox;
   float cut=arm?garment.x:(pants.w>.5?.305:garment.y);
   boundary=(upper?0.:.5)+.5*t-(cut>.91?1.5:cut);
   c=arm?top.xyz:pants.xyz;
   if(arm&&upper&&p.y<.06){
     w=.56*(1.-smoothstep(-.15,.06,t));j2=22.+k;
     p2=vec3(p.x,-.293*t,p.z);
   }else{
     w=.5*(upper?smoothstep(.66,1.,t):1.-smoothstep(.0,.34,t));
     if(arm&&!upper&&t>.76){
        w=smoothstep(.76,1.,t);j2=prox+2.;
        p2=vec3(p.x,(t-1.)*1.87,p.z);
     }else{
        p2=vec3(p.x,t+(upper?-1.:1.),p.z);
     }
   }
   if(arm)ao-=.11*(1.-smoothstep(0.,.48,t))*float(upper);
   else if(upper)ao-=.174*(1.-smoothstep(0.,.52,t));
   else ao-=.123*smoothstep(.78,1.,t);
   float sc=1.+.104*(1.-smoothstep(.0,.051,abs(boundary)))-.056*smoothstep(.011,.071,boundary);
   if(id==7.)sc=mix(sc,1.,smoothstep(.78,1.,t));
   if(id==4.)sc*=.918+.082*smoothstep(0.,.24,t);
   p.xz*=sc;p2.xz*=sc;
   if(boundary>0.)surface=1.;
   feature.w=boundary;
 }else if(id==8.){
   j=5.+k*3.;
   c=mix(vec3(.166,.155,.154),vec3(.94,.913,.852),shoe);
   ao-=.2*(1.-smoothstep(.018,.068,p.y));
   cell=8.;uv=vec2(.5+p.x/.146,(.166-p.z)*4.46);
   mask=smoothstep(.04,.068,p.y);
   if(p.z<-.022)c*=.88;
 }else if(id==9.||id==17.){
   j=11.+k*3.;c=skin.rgb;surface=1.;
   if(id==17.){p.x+=s*.005*part.z;p.z+=.009*part.z;}
   if(prop==1.&&p.y>0.)p.z=min(p.z,.029);
   if(tote&&id==9.&&k<.5)p.z-=.015*smoothstep(.47,1.,p.y);
   ao-=.119*(1.-smoothstep(.04,.35,p.y));
 }else if(id==16.){
   j=20.;c=vec3(.33,.274,.242);
 }else{
   if(id==13.||id==21.){
     j=16.;c=part.z<.25?vec3(.264,.148,.096):vec3(.546,.352,.219);
     if(part.z>.9)c=vec3(.653,.444,.275);
     if(tote){
       if(id==13.){
         p.y=(p.y+.011)*8.9-.246;p.xz*=vec2(.626,.393);
         c=part.z<.25?vec3(.706,.392,.193):vec3(.946,.762,.525);
         cell=10.;uv=vec2(.5+p.x/.29,(-.048-p.y)/.214);mask=1.;
       }else c=vec3(.22,.146,.114);
     }
   }else if(id==14.){
     j=17.;c=vec3(.422,.696,.619);
     if(prop==6.){c=vec3(.36,.58,.61);}
     else if(prop==7.){p*=vec3(.78,1.29,.78);c=p.y>.09?vec3(.88,.7,.33):vec3(.462,.232,.206);}
     else {cell=12.;uv=.5+p.xz*11.63;mask=step(.091,p.y);if(prop!=1.)c=vec3(.872,.923,.869);}
   }else if(id==23.||(id==15.&&prop==6.)){
     j=18.;c=vec3(.79,.805,.78);if(id==15.){p.x*=.20;p.z=p.z*1.95-.082;}
   }else if(id==15.&&garment.z>=512.){
     j=18.;p.xz*=vec2(1.38,1.72);c=(abs(p.x)<.032&&abs(p.z)<.065)?vec3(.29,.47,.57):vec3(.089,.105,.131);
   }else if(id==15.){j=18.;c=vec3(.101,.395,.381);cell=13.;uv=vec2(.5)+p.xz*vec2(16.,10.);mask=1.;}
   else{j=19.;c=vec3(.942,.89,.774);cell=11.;uv=.5+p.xz*5.62;mask=step(.041,p.y);}
 }
 vec3 world,N;
 transform(j,row,p,n,world,N);
 if(w>.0001){
    vec3 other,M;transform(j2,row,p2,n,other,M);
    world=mix(world,other,w);N=normalize(mix(N,M,w));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 ink=vec3((vec2(mod(cell,4.),floor(cell*.25))+clamp(uv,.023,.977))*.25,mask);
 base=c;aux=second;
 #ifdef IDPASS
 maskId=vec3((row+1.)/255.,(id+1.)/255.,(j+1.)/255.);
 #endif
 float sun=dot(N,vec3(-.423,.793,.441));
 float hemi=.5+.5*N.y;
 vec3 illum=mix(vec3(.661,.636,.625),vec3(.886,.901,.948),hemi);
 illum+=vec3(1.,.904,.827)*(.219*max(0.,sun+.21)+.061*sun);
 if(surface==1.)illum+=vec3(.04,.018,.011);
 light=ao*illum;bounce=vec3(.022,.018,.016);
 #ifdef HIGH
 vec3 V=normalize(cameraPosition-world);
 float rim=1.-clamp(abs(dot(N,V)),0.,1.);
 float gleam=max(0.,dot(N,normalize(V+vec3(-.33,.72,.59))));
 gleam*=gleam;gleam*=gleam;gleam*=gleam;
 float soft=surface==1.?.044:surface==2.?.03:.007;
 bounce+=vec3(1.,.88,.76)*(.079*rim*rim*hemi+gleam*soft*ao);
 #endif
}
`
const fragmentPerson=`
precision highp float;
varying vec3 base,aux,light,bounce;
varying vec4 feature,meta;
varying vec3 ink;
uniform sampler2D marks;
#ifdef IDPASS
varying vec3 maskId;
#endif
float edge(float d){float w=max(.00008,.63*fwidth(d));return smoothstep(-w,w,d);}
float stroke(float d,float r){float aa=max(.00008,fwidth(d));return 1.-smoothstep(max(r,.64*aa)-.54*aa,max(r,.64*aa)+.54*aa,abs(d));}
void main(){
 #ifdef IDPASS
 gl_FragColor=vec4(maskId,1.);return;
 #endif
 float id=meta.x;
 vec3 p=feature.xyz;
 if(abs(id-16.)<.4){
   vec2 q=p.xz/vec2(.36,.24);
   #ifdef LINEAR
   gl_FragColor=vec4(pow(base,vec3(2.2)),.42*(1.-smoothstep(.035,1.,dot(q,q))));return;
   #endif
   gl_FragColor=vec4(base,.312*(1.-smoothstep(.035,1.,dot(q,q))));return;
 }
 vec3 c=base;
 #if !defined(FAR) && !defined(PLAIN)
 // The decision is uniform per surface. No atlas samples on arms, hands or plain trousers.
 if(id<2.5||abs(id-8.)<.4||abs(id-11.)<.4||abs(id-13.)<.4||abs(id-14.)<.4||abs(id-15.)<.4||abs(id-19.)<.4||abs(id-22.)<.4){
   vec4 mark=texture2D(marks,ink.xy);
   c=mix(c,mark.rgb,mark.a*ink.z);
 }
 #endif
 float x=abs(p.x);
 if(id<.5){
    float apron=meta.y;
    float bib=min(.118-x,.338-p.y);
    float straps=min(.008-abs(x-.087),.467-p.y);
    float cloth=max(.057-p.y,min(p.z-.003,max(bib,straps)));
    float aw=max(.00005,.36*fwidth(cloth));float blendIn=step(.5,apron)*smoothstep(-aw,aw,cloth);
    float seam=stroke(p.y-.043,.002)*.06;
    c=mix(c,aux*(.99+seam),blendIn);
    #ifdef HIGH
    float front=step(.026,p.z);
    float v=stroke(p.y-.389-x*.68,.0025)*front*step(x,.07);
    c=mix(c,mix(vec3(.96,.904,.825),vec3(.34,.291,.212),step(1.81,c.r+c.g+c.b)),v*.42);
    // Stitched waist pocket and enamel name badge. Do not fade through the apron.
    float badge=max(abs(p.x-.048)-.037,abs(p.y-.296)-.016);
    float admin=front*step(.5,apron);
    vec3 badgeInk=mix(vec3(.96,.852,.675),vec3(.196,.248,.193),.7*stroke(p.y-.296,.002)*step(abs(p.x-.046),.022));
    c=mix(c,badgeInk,admin*(1.-edge(badge)));
    float pocket=max(abs(p.x)-.086,abs(p.y-.114)-.043);
    c+=admin*vec3(.101,.094,.062)*stroke(pocket,.00113);
    float trim=front*step(.5,apron)*stroke(cloth-.004,.00125);
    c*=1.+.097*trim;
    c+=vec3(.46,.324,.154)*step(.5,apron)*front*(1.-edge(length(vec2(x-.087,p.y-.319))-.0049));
    #endif
 }else if(id<1.5){
   float style=feature.w;
   float hairLine=.063+.066*smoothstep(-.049,.041,p.z)+.056*smoothstep(.034,.084,p.z);
   hairLine+=.023*step(6.5,style);
   float h=min(p.y-hairLine,.053-p.z);
   c=mix(c,aux,edge(h));
   #ifndef FAR
   float visible=smoothstep(.035,.058,p.z);
   float dx=abs(p.x-meta.w)-.037;
   float ey=.117+.002*clamp(p.z*10.,0.,1.);
   float brow=p.y-.141+10.2*(x-.037)*(x-.037)+.068*(x-.038);
   float b=stroke(brow,.00284)*(1.-smoothstep(.014,.024,abs(x-.038)));
   float opening=meta.z;
   #ifdef HIGH
   float tilt=.0016*clamp(dx/.011,-1.,1.);
   float e=p.y-ey-tilt;
   float lid=stroke(e-.003+dx*dx*20.,.00125)*(1.-smoothstep(.009,.013,abs(dx)));
   float eye=1.-edge(length(vec2(dx*.943,e))-.00642);
   float lash=mix(stroke(e-.001,.00185)*(1.-smoothstep(.008,.013,abs(dx))),max(eye,lid),opening);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.198,.115,.085),b*.84*visible);
   c=mix(c,vec3(.103,.061,.052),lash*visible);
   c+=vec3(.23,.177,.141)*(1.-smoothstep(.0003,.00193,length(vec2(dx+.0017,e-.0021))))*visible*opening;
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   c+=vec3(.033,.012,.008)*(1.-smoothstep(.002,.018,length(p.xy-vec2(0.,.044))))*visible;
   #else
   float eye=1.-edge(length(vec2(dx,p.y-ey))-.0062);
   float mouth=stroke(p.y-.056-9.7*x*x,.00264)*(1.-smoothstep(.017,.023,x));
   c=mix(c,vec3(.146,.075,.056),max(eye*opening,b*.82)*visible);
   c=mix(c,vec3(.425,.159,.121),mouth*visible);
   #endif
   #endif
 }else if(id>3.5&&id<7.5){
   float d=feature.w;
   c=mix(c,aux,edge(d));
   c*=1.-.133*stroke(d+.012,.004);
 }else if(abs(id-8.)<.4){
   c=mix(c,vec3(.322,.286,.239),1.-edge(p.y-.022));
   c*=1.-.18*stroke(p.y-.024,.0017);
 }
 gl_FragColor=vec4(c*light+bounce,1.);
 #ifdef LINEAR
 gl_FragColor.rgb=pow(max(vec3(.001),gl_FragColor.rgb),vec3(2.2));
 #endif
}
`
