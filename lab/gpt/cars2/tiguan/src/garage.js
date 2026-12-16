// Compact EV6 demonstration set, metres, no additional lights or textures.
// Only the marked bay is monitored. The other seven-minus-one bays stay empty.
function makeGarage(T) {
  const stage = new T.Group();
  stage.name = 'Parking studio · 2.65 × 5.25 m';
  const P = 2.65, pitch = 3*P, rear = -3.18, bayZ = -1.8362;
  function rgb(hex) {
    return new T.Color().setRGB(((hex>>>16)&255)/255,((hex>>>8)&255)/255,(hex&255)/255).convertSRGBToLinear();
  }

  // A single plane for both paint and concrete eliminates coplanar paint edges.
  const surface = new T.MeshStandardMaterial({color:0xffffff,metalness:.035,roughness:.72});
  surface.customProgramCacheKey = ()=>'garage.ev6.01';
  surface.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 garageP; varying vec3 garageV;\n' + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      garageP=position.xz;
      garageV=(vec4(cameraPosition,1.)-modelMatrix*vec4(position,1.)).xyz;
    `);
    shader.fragmentShader = `
      varying vec2 garageP;
      varying vec3 garageV;
      float field6(float x,float r,float feather) {
        return 1.-smoothstep(max(0.,r-feather),r+feather,x);
      }
      float cell6(float x, float p) {return mod(x+.5*p,p)-.5*p;}
      float h6(vec2 p) {
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float grain6(vec2 p) {
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h6(i),h6(i+vec2(1.,0.)),f.x),mix(h6(i+vec2(0.,1.)),h6(i+1.),f.x),f.y);
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p6=garageP, edge6=abs(fwidth(p6))*.62+vec2(.0006);
      float px6=max(edge6.x,edge6.y);
      float u6=cell6(p6.x,2.65);
      float x6=abs(u6);
      float z6=min(p6.y,12.125-p6.y);
      float end6=field6(abs(p6.x),9.3275,edge6.x);
      float stripe6=field6(1.325-x6,.049,edge6.x)*field6(abs(z6),2.625,edge6.y);
      float cap6=field6(abs(z6+2.576),.049,edge6.y);
      float tip6=field6(1.325-x6,.221,edge6.x)*field6(abs(z6-2.575),.050,edge6.y);
      float paint6=max(max(stripe6,cap6),tip6)*end6;
      float road6=smoothstep(2.625-edge6.y,2.625+edge6.y,z6);
      float base6=grain6(p6*1.32)-.5;
      float fine6=(grain6(p6*117.)-.5)*max(0.,1.-px6*71.);
      vec3 epoxy6=mix(vec3(.134,.190,.181),vec3(.118,.146,.159),road6);
      vec3 tone6=mix(epoxy6,vec3(.787,.790,.748),paint6);
      float transverse6=abs(cell6(p6.x-3.975,7.95));
      float joint6=field6(transverse6,.007,edge6.x)*min(1.,.009/edge6.x);
      float mark6=.043*field6(abs(x6-.795),.14,.095)*field6(abs(z6),2.05,.9)*end6;
      float pools6=exp(-.16*u6*u6-.14*(z6-.18)*(z6-.18));
      float light6=.83+.28*pools6+.14*exp(-.23*(z6-5.95)*(z6-5.95));
      // Wall, pier and stopper contact falloff, independent of shadow-map size.
      float wallD6=max(0.,p6.y+3.18);
      float stopD6=length(max(vec2(abs(x6-.79)-.31,abs(z6+1.8362)-.090),0.));
      float pierD6=length(max(vec2(transverse6-.357,abs(z6+2.77)-.357),0.));
      float oc6=(1.-.54*exp(-wallD6*5.7))*(1.-.46*exp(-pierD6*3.35));
      oc6*=1.-end6*(.59*exp(-stopD6*17.)+.17*exp(-stopD6*5.));
      diffuseColor.rgb=tone6*(1.+base6*.065+fine6*.18-mark6-joint6*.25)*light6*oc6;
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      // Reflected area emitters soften toward grazing views.
      vec2 contact6=p6+garageV.xz*(3.04/max(.45,garageV.y));
      vec2 lamp6=abs(vec2(cell6(contact6.x,2.65),cell6(contact6.y-1.95,4.10)));
      float soft6=clamp(.092+length(garageV.xz)*.014,.13,.42);
      float shine6=field6(lamp6.x,1.005,soft6)*exp(-lamp6.y*lamp6.y/(2.*soft6*soft6));
      float limit6=field6(abs(contact6.x),12.8,2.)*field6(abs(contact6.y-5.),9.6,2.);
      totalEmissiveRadiance+=vec3(.025,.032,.038)*shine6*limit6*oc6*(1.+fine6*.14);
    `);
  };
  const plane=new T.PlaneGeometry(39,21.0);
  plane.rotateX(-Math.PI/2);plane.translate(0,0,7.24);
  const ground=new T.Mesh(plane,surface);
  ground.name='Epoxy · bay paint / reflected lights'; ground.receiveShadow=true;
  stage.add(ground);
  const solid={p:[],c:[],i:[]}, lit={p:[],c:[],i:[]};
  function face(kind,col,...points) {
    const j=kind.p.length/3,c=rgb(col);
    for(const p of points) {
      kind.p.push(p[0],p[1],p[2]);
      const k=p[3]===undefined?1:p[3];
      kind.c.push(c.r*k,c.g*k,c.b*k);
    }
    for(let i=2;i<points.length;i++)kind.i.push(j,j+i-1,j+i);
  }
  function rect(x,y,z,w,h,d,col,kind=solid) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,u=z-d/2;
    face(kind,col,[l,b,f],[r,b,f],[r,t,f],[l,t,f]);
    face(kind,col,[r,b,u],[l,b,u],[l,t,u],[r,t,u]);
    face(kind,col,[l,b,u],[l,b,f],[l,t,f],[l,t,u]);
    face(kind,col,[r,b,f],[r,b,u],[r,t,u],[r,t,f]);
    face(kind,col,[l,t,f],[r,t,f],[r,t,u],[l,t,u]);
    face(kind,col,[l,b,u],[r,b,u],[r,b,f],[l,b,f]);
  }
  // Low, faceted rubber stops. The coloured segments replace, rather than
  // overlap, the inclined moulded faces.
  function stopper(x,z,dir) {
    const profile=[[-.09,0],[-.09,.047],[-.036,.103],[.036,.103],[.09,.047],[.09,0]];
    const bands=[-.310,-.253,-.156,.156,.253,.310];
    function v(i,d) {
      const [a,y]=profile[i];
      return [x+d,y,z+dir*a,i===0||i===5?.44:1];
    }
    for(let j=0;j<5;j++)
      for(let i=0;i<5;i++){
        const a=bands[j],b=bands[j+1];
        face(solid,(j===1||j===3)&&i>0&&i<4?0xe3b744:0x34383a,v(i,a),v(i,b),v(i+1,b),v(i+1,a));
      }
    for(const k of [-1,1]) face(solid,0x282c2e,...profile.map((_,j)=>v(j,k*.31)));
    const cap=[];
    for(let i=0;i<8;i++)cap.push([x+.017*Math.cos(i*Math.PI/4),.104,z+.017*Math.sin(i*Math.PI/4)]);
    face(solid,0x828783,...cap);
  }
  // Rear wall. Vertex-weighted falloff on jointed precast panels.
  const wallInk=[0xc7c9c6,0xc5c8c6,0xc3c7c5,0xc9cac5];
  const panel=[[.0,.24],[.34,.7],[1.29,.92],[2.22,.99],[2.92,1.37],[3.58,.89]];
  for(let i=-6;i<=6;i++) {
    const x=P*i,l=x-P*.5+.007,r=x+P*.5-.007;
    for(let j=0;j<panel.length-1;j++) {
      let [b,B]=panel[j],[t,H]=panel[j+1];
      face(solid,wallInk[(i+6)%4],[l,b,rear,B],[r,b,rear,B],[r,t,rear,H],[l,t,rear,H]);
    }
    rect(l-.007,1.79,rear-.007,.015,3.58,.006,0x787e7c);
  }
  rect(0,.101,rear+.024,34.46,.202,.05,0x404b50);
  rect(0,.477,rear+.004,34.45,.321,.006,0x4e746b);
  rect(0,.699,rear+.004,34.45,.018,.006,0x6d9184);
  rect(0,2.63,rear+.020,34.45,.061,.063,0x6b7678);
  rect(0,2.659,rear+.053,34.45,.009,.006,0xbcc5c2);
  for(let i=-3;i<=3;i++) {
    const x=P*i;
    for(const k of [-1,1]){
      stopper(x+k*.79,bayZ,1);
      stopper(x+k*.79,12.125-bayZ,-1);
    }
    rect(x,2.903,rear+.127,2.04,.09,.247,0x899492);
    rect(x,2.884,rear+.252,1.97,.035,.012,0xe4ece8,lit);
    rect(x,2.854,rear+.129,1.97,.007,.212,0xfffdf6,lit);
    rect(x,2.527,rear+.103,.37,.185,.174,0x293236);
    rect(x,2.509,rear+.187,.336,.125,.009,0x18272b);
    for(const k of [-1,1])rect(x+k*.766,2.632,rear+.043,.042,.106,.061,0x959e9e);
  }
  // Continue the same garage finishes in the two sight lines beside the bay.
  for (let s of [-1,1]) {
    rect(s*16.72,1.80,6.4,.18,3.60,19.11,0x959d9f)
    rect(s*16.61,.47,6.4,.11,.37,19.11,0x45655f)
    rect(s*16.60,.087,6.4,.11,.174,19.11,0x303940)
    for(let j=0;j<=5;j++){
      let z=2.75*j-1.44
      rect(s*16.51,2.76,z,.28,.105,2.15,0x566068)
      rect(s*16.36,2.76,z,.023,.073,1.98,0xfbfaf3,lit)
      rect(s*16.485,1.74,z-1.32,.36,3.48,.19,0x818c8e)
    }
    for(let z of [1.16,10.965]){
      rect(s*10.8,1.74,z,.63,3.48,.65,0x9ca3a4)
      rect(s*10.8,1.77,z,.634,.73,.654,0x41645c)
      rect(s*10.8,.19,z,.64,.38,.66,0x394341)
    }
  }
  rect(0,1.8,15.34,33.5,3.6,.16,0x8d999d)
  rect(0,.48,15.245,33.5,.38,.02,0x45655f)
  rect(0,2.65,15.234,33.5,.048,.023,0x555e61)
  for (let i=-5;i<=5;i++){
    rect(i*P,2.915,15.15,1.96,.086,.20,0x616c70)
    rect(i*P,2.89,15.038,1.91,.045,.035,0xeaf2fb,lit)
  }
  for (let s of [-1,1]){
    rect(s*16.7,5.17,6.4,.18,3.16,19.11,0x50595e)
    rect(s*16.56,3.53,6.4,.36,.21,19.11,0x4c565e)
    rect(s*16.51,3.20,6.4,.13,.08,19.11,0xae5340)
  }
  for (let z of [-3.29,15.32]){
    rect(0,5.17,z,33.5,3.20,.14,0x444c52)
    rect(0,3.53,z,33.5,.22,.31,0x525e62)
    rect(0,3.28,z+.19*(z<0?1:-1),33.5,.07,.09,0x924638)
  }
  // Columns use the same chamfered 700 mm profile as the parking deck.
  const columnZ=-2.77;
  for(const x of [-11.925,-3.975,3.975,11.925]) {
    function ring(R,y,L) {
      const a=R-.042;
      return [[-a,R],[a,R],[R,a],[R,-a],[a,-R],[-a,-R],[-R,-a],[-R,a]].map(([s,t])=>[s+x,y,t+columnZ,L]);
    }
    function piece(r,b,t,c,lo=1,hi=1,edge=false) {
      const v=ring(r,b,lo),u=ring(r,t,hi);
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        if(edge&&j%2===0){
          const mix=(p,q)=>p.map((e,n)=>e+.132*(q[n]-e));
          face(solid,c,v[j],mix(v[j],v[k]),mix(u[j],u[k]),u[j]);
          face(solid,c,mix(v[k],v[j]),v[k],u[k],mix(u[k],u[j]));
        }else face(solid,c,v[j],v[k],u[k],u[j]);
      }
    }
    piece(.359,0,.155,0x42494c,.3,.83);
    piece(.35,.155,1.25,0xc7cac6,.71,1);
    piece(.35,1.25,2.11,0x4c7568);
    piece(.35,2.11,3.58,0xd3d4cd,1.01,1.04);
    face(solid,0x777a74,...ring(.35,3.58,1));
    const steps=[.16,.363,.452,.681,.77,1.001];
    for(let i=0;i<steps.length-1;i++)piece(.368,steps[i],steps[i+1],i%2?0xe4b745:0x373e40,1,1,true);
  }
  // Guide lenses face the aisle. Only one small colour span changes at runtime.
  let centreBegin=0,centreEnd=0;
  for(let i=-3;i<=3;i++){
    const z=rear+.198,x=i*P;
    if(i===0)centreBegin=lit.c.length;
    const p=[];
    for(let j=0;j<14;j++)p.push([x+.052*Math.cos(j*Math.PI/7),2.512+.052*Math.sin(j*Math.PI/7),z]);
    face(lit,0x40dc90,...p);
    if(i===0)centreEnd=lit.c.length;
  }
  function seal(buf,mat,name) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));
    g.setIndex(buf.i);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);m.name=name;stage.add(m);return m;
  }
  const trim=seal(solid,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.045,roughness:.79}),'Bay · piers, walls, stops and fittings');
  trim.receiveShadow=true;
  const LEDs=seal(lit,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false}),'Lighting · edge and bay indicators');
  const lamp=LEDs.geometry.attributes.color;
  let active=false;
  stage.userData.parked = occupied => {
    if(active===!!occupied)return;
    const c=rgb((active=!!occupied)?0xf44134:0x40dc90);
    for(let j=centreBegin;j<centreEnd;j+=3)lamp.setXYZ(j/3,c.r,c.g,c.b);
    lamp.needsUpdate=true;
  };
  return stage;
}
