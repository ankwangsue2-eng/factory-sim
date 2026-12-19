// B5-04 only. The polygon follows the measured room (including its west leg).
// The original logo, vestibule and floor graphics are above this finish.
function westStone(B,contacts){
 if(LEVEL!=='B5')return
 const room=plan.rooms.find(r=>r.id==='B5-04')
 const xy=room.p[0][0].map(([x,z])=>new T.Vector2(x,z))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xy.flatMap(v=>[v.x,.00865,v.y]),3))
 g.setIndex(T.ShapeUtils.triangulateShape(xy,[]).flatMap(([a,b,c])=>[a,c,b]))
 g.computeVertexNormals()

 // A small repeatable bank of independent mineral grains. UVs are in metres.
 let seed=19773
 const data=new Uint8Array(128*128*4)
 for(let i=0;i<data.length;i++)data[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
 const noise=new T.DataTexture(data,128,128,T.RGBAFormat)
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipMapLinearFilter
 noise.generateMipmaps=true;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const m=new T.MeshLambertMaterial({polygonOffset:true,polygonOffsetUnits:-2})
 m.extensions={derivatives:true}
 m.addEventListener('dispose',()=>{noise.dispose();contacts.dispose()})
 m.customProgramCacheKey=()=>'B5-04.travertine.1'
 m.onBeforeCompile=sh=>{
  sh.uniforms.wNoise={value:noise}
  sh.uniforms.wField={value:parkingLight}
  sh.uniforms.wProximity={value:contacts}
  sh.vertexShader='varying vec2 wFloor;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwFloor=position.xz;')
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',`
    #include <shadowmask_pars_fragment>
    uniform sampler2D wNoise,wField,wProximity;
    varying vec2 wFloor;
    vec4 mineral(vec2 q){
      vec2 t=fract(q);
      return texture2D(wNoise,(floor(q)+t*t*(3.-2.*t)+.5)/128.)-.5;
    }
    float falloff(vec2 d){return exp2(-dot(d,d));}
    void main() {`).replace('#include <output_fragment>',`
    vec2 p=wFloor-vec2(271.625,-37.375);
    vec2 fw=max(fwidth(p),vec2(.0003));
    float px=max(fw.x,fw.y);
    float detail=1.-smoothstep(.055,.16,px);

    // 1200 x 600 mm honed limestone, fine eased edges and a 4 mm joint.
    vec2 tile=vec2(1.20,.60);
    vec2 uv=(p+tile*.5)/tile;
    vec2 edge=(.5-abs(fract(uv)-.5))*tile;
    vec2 joint=(1.-smoothstep(vec2(.0005),.0035+fw*.64,edge))*min(vec2(1.),.007/fw);
    float seam=max(joint.x,joint.y);
    vec4 cut=texture2D(wNoise,(floor(uv)+.5)/128.,-8.)-.5;

    // Broken calcite threads along the bedding plane. Consecutive cuts
    // share its direction while the veins stop at each tile edge.
    vec2 q=vec2(dot(p,vec2(.91,.41)),dot(p,vec2(-.41,.91)))+22.*cut.xy;
    q.y+=.12*cut.z*q.x;
    vec4 clouds=mineral(q*vec2(1.6,3.6));
    vec4 strata=mineral(q*vec2(4.,10.)+clouds.gb*.66);
    vec4 pores=mineral(q*vec2(14.,39.)+strata.zy*.7);
    float grit=mineral(p*133.).b;
    float band=abs(clouds.x+.24*strata.x+.065*pores.x+.009*grit);
    float vein=(1.-smoothstep(.0,.025+px,band))*(.5+.8*clouds.b);
    float tint=.066*cut.z+.067*clouds.b+.043*strata.r+.025*pores.a+.033*grit;
    vec3 stone=vec3(.653,.607,.555)*(1.+detail*(tint-.094*vein-.34*seam));
    stone+=vec3(.024,.006,-.021)*(clouds.a+cut.w)*detail;

    // A flush, narrow bronze fillet follows the original island bench.
    float radius=length(vec2(p.x,max(abs(p.y)-1.37,0.)));
    float bevel=max(.001,px*.57);
    float inset=1.-smoothstep(.71-bevel,.71+bevel,radius);
    vec3 ashlar=vec3(.44,.385,.317)*(1.+tint*1.4-.11*vein);
    stone=mix(stone,ashlar,inset);
    float rim=1.-smoothstep(.013-bevel,.013+bevel,abs(radius-.714));
    vec3 metal=mix(vec3(.426,.257,.129),vec3(.923,.67,.315),smoothstep(-.9,.95,p.y*.44-p.x));
    stone*=1.-.19*(1.-smoothstep(.02,.059,abs(radius-.714)))*detail;
    stone=mix(stone,metal,rim*min(1.,.033/px));
    // Narrow flush expansion joints across the two open boundaries.
    float threshold=min(abs(wFloor.y+31.043),
      max(abs(wFloor.y+44.557),abs(wFloor.x-272.1)-1.50));
    float brass=1.-smoothstep(.018-bevel,.018+bevel,threshold);
    vec3 brushed=mix(vec3(.437,.323,.201),vec3(.887,.719,.455),.5+.5*sin(p.x*3.73+pores.b*.27));
    stone=mix(stone,brushed,brass*min(1.,.047/px));

    // Soft indirect light from the wall and two diffuse ceiling pools.
    float wallWash=falloff(vec2((p.x+3.)*.73,(p.y-.88)*.185));
    float wash=falloff((p-vec2(-1.05,2.65))*vec2(.41,.45))+
               falloff((p-vec2(1.1,-3.1))*vec2(.4,.42));
    stone*=vec3(.89,.900,.923)+vec3(.155,.128,.094)*wash+vec3(.149,.075,.018)*wallWash;

    // Only the surveyed solid wall segments occlude the skylight.
    // Leave the two open hall ends and the 3 m vestibule threshold clear.
    float west=length(vec2(wFloor.x-268.,max(abs(wFloor.y+36.30)-5.30,0.)));
    float east=length(vec2(wFloor.x-276.9,max(1.50-abs(wFloor.y+36.50),0.)));
    float north=length(vec2(wFloor.y+44.6,max(1.50-abs(wFloor.x-272.10),0.)));
    north=mix(4.,north,smoothstep(268.8,269.3,wFloor.x));
    float recess=min(west,min(east,north));
    stone*=mix(vec3(.74,.782,.85),vec3(1.),smoothstep(.04,.88,recess));
    float sconce=falloff(vec2((wFloor.x-268.35)*1.3,(abs(wFloor.y+39.055)-.86)*1.9));
    float picture=falloff((wFloor-vec2(268.53,-32.23))*vec2(1.58,1.18));
    stone+=vec3(.214,.121,.046)*(sconce+picture);

    // The camera-dependent highlights soften off axis and break at the joints.
    vec3 eye=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    vec2 ray=p-2.68*eye.xz/max(.37,eye.y)+vec2(3.16,.23)+.014*strata.rg;
    float d=length(vec2(ray.x,max(abs(ray.y)-3.53,0.)));
    float core=1.-smoothstep(.006,.053+px*.53,d);
    float sheen=(.211*core+.136*exp2(-42.*d*d)+.07*exp2(-3.2*d*d));
    sheen+=.17*falloff((ray-vec2(3.6,3.16))*vec2(3.,.97));
    sheen+=.14*falloff((ray-vec2(3.6,-3.16))*vec2(3.,.97));
    stone+=vec3(1.,.967,.897)*sheen*(1.-seam*.84)*(1.-inset*.87)*detail;
    // Catch the actual paired wall sconces and the light over the picture.
    vec2 slope=eye.xz/max(.37,eye.y);
    vec2 opal=wFloor-vec2(268.10,-39.055)-1.665*slope;
    float glow=falloff(vec2(opal.x*5.1,(abs(opal.y)-.86)*7.8));
    vec2 art=wFloor-vec2(268.13,-32.23)-2.18*slope;
    glow+=.78*falloff(vec2(art.x*7.6,max(abs(art.y)-.44,0.)*4.1));
    stone+=vec3(.24,.169,.068)*glow*(1.-seam)*detail;
    // A view-dependent, rough silhouette from the measured occupied heights.
    vec2 at=(wFloor-vec2(267.6,-45.))/vec2(9.6,14.4);
    vec2 bend=(clamp(slope,vec2(-1.7),vec2(1.7))+.028*strata.zw)/vec2(9.6,14.4);
    vec4 footprint=texture2D(wProximity,at);
    float mirror=.154*texture2D(wProximity,at-.16*bend).g+
                 .113*texture2D(wProximity,at-.57*bend).b+
                 .085*texture2D(wProximity,at-1.14*bend).a;
    float occlusion=dot(footprint,vec4(1.12,.41,.265,.135));
    stone*=vec3(.966,.967,.974)-vec3(.69,.65,.56)*clamp((mirror+occlusion)*detail,0.,.91);

    // Reuse the engine light field and its moving sun-shadow projection.
    float ao=texture2D(wField,(vec2(wFloor.x,-wFloor.y)+vec2(-242.5,71.))/vec2(132.3,162.9)).r;
    stone=mix(vec3(.052,.068,.105),stone,clamp(ao*7.28,.085,1.));
    outgoingLight=stone*mix(vec3(.416,.494,.624),vec3(1.),getShadowMask());
    #include <output_fragment>
    `)
 }
 const floorMesh=new T.Mesh(g,m)
 floorMesh.name='B5-04.honed-stone';floorMesh.receiveShadow=true
 S.add(floorMesh)
 return floorMesh
}
