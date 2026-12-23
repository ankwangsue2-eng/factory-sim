// Coordinates are instance origins. Geometry, tones and growth direction are
// deterministic, so rebuilding the same planting plan produces the same crowns.
function buildTrees(){
  const {trees,prisms}=building.oldPlanting;
  const active=new Set(window.JYP_DATA.trees),exterior=t=>active.has(t);
  const mobile=window.boot?.mobile??(typeof phone!=='undefined'&&phone);
  const V=T.Vector3, C=hex=>new T.Color(hex).convertSRGBToLinear();
  const tau=2*Math.PI, golden=2.39996323, up=new V(0,1,0);
  const vec=(a,r,h)=>new V(r*Math.cos(a),h,r*Math.sin(a));
  let state=3194451;
  function R(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  function canvas(w,h){
    const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
  }
  // Four rows of independent sprig cutouts. The shape of each leaf, light
  // and dark halves, stem and lateral shoots are drawn at startup.
  function makeSprigs(){
    const c=canvas(1024,1024);
    function stroke(x,y,x1,y1,width,color){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
    }
    function shade(q){
      const a=Math.min(255,Math.max(0,Math.round(q)));
      return 'rgb('+a+','+a+','+a+')';
    }
    function leaflet(x,y,dx,dy,w,l){
      const ax=x+.55*dx,ay=y+.55*dy,wx=w*dy,wy=-w*dx;
      for(const side of [1,-1]){
        c.fillStyle=shade(l*(side>0?1:.84));
        c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(ax+side*wx,ay+side*wy,x+dx,y+dy);
        c.quadraticCurveTo(ax+.075*wx,ay+.075*wy,x,y);
        c.fill();
      }
    }
    for(let tile=0;tile<16;tile++){
      c.save(); c.translate(tile%4*256,(tile>>2)*256);
      c.beginPath();c.rect(4,4,248,248);c.clip();
      if(tile===15){
        // Bark runs parallel to each limb. Thin fissures break up the highlights.
        c.fillStyle='#eeeeee';c.fillRect(0,0,256,256);
        for(let i=0;i<285;i++){
          const x=256*R(),y=320*R()-60;
          stroke(x,y,x+5*R()-2.5,y+R()*120,1+R()*4,shade(125+R()*130));
        }
      }else if(tile===14){
        // Small heads, each with a separate warm pollen centre.
        c.translate(128,128);
        for(let i=0;i<11;i++){
          c.rotate(tau/11);c.fillStyle=shade(212+R()*43);
          c.beginPath();c.ellipse(0,62,23+R()*7,47+R()*9,.1,0,tau);c.fill();
        }
        c.fillStyle='#ffce4c';c.beginPath();c.arc(0,0,36,0,tau);c.fill();
        for(let i=0;i<30;i++){
          const t=R()*tau,r=R()*33;c.fillStyle=R()>.5?'#ffef9d':'#d78225';
          c.beginPath();c.arc(r*Math.sin(t),r*Math.cos(t),4,0,tau);c.fill();
        }
      }else{
        const shrub=tile>=8,lean=45*(R()-.5),ax=t=>128+lean*t+Math.sin(t*6)*5;
        const shoots=shrub?16:15+tile%5;
        for(let j=1;j<=shoots;j++){
          const t=j/(shoots+1),k=(j-1)/(shoots+1);
          stroke(ax(k),248-198*k,ax(t),248-198*t,4-2.7*t,'#9a9591');
          const side=j%2?1:-1;
          const x=ax(t),y=248-198*t;
          const dx=side*(.43+R()*.62)*(shrub?85:86)*Math.pow(Math.sin(t*Math.PI),.36+.09*(tile%4));
          const dy=-(24+45*R())*(1-t*.7);
          stroke(x,y,x+dx,y+dy,1.5,'#b7b4ac');
          const l=138+t*43+R()*51;
          for(let n=0;n<10;n++){
            const b=n/10,turn=n%2?1:-1;
            const angle=Math.atan2(dy,dx)+turn*(.51+R()*.8);
            const len=(14+R()*24)*(shrub?.86:1);
            leaflet(x+dx*b,y+dy*b,len*Math.cos(angle),len*Math.sin(angle),.29+R()*.21,l+R()*58-12);
          }
        }
        leaflet(ax(.95),52,lean*.5,-40,.38,242);
      }
      c.restore();
    }
    // Bleed neutral colour behind transparent texels before mip filtering.
    // A 4/255 alpha undercoat stays below alphaTest and avoids readback.
    c.globalCompositeOperation='destination-over';
    c.fillStyle='rgba(192,192,192,.016)';c.fillRect(0,0,1024,1024);
    const map=new T.CanvasTexture(c.canvas);
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.flipY=false;map.encoding=T.sRGBEncoding;map.needsUpdate=true;
    return map;
  }
  const map=makeSprigs();
  const leafMat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:mobile ? .27 : .31,side:T.DoubleSide});
  // Some supplied roots are already within an enclosed stair volume.
  // Keep the actual instance transforms and trim only shoots that would
  // appear to grow through its side walls. Use the same cut for shadows.
  function clipRooms(shader){
    const varying='varying vec4 vStairEdges;\n';
    shader.vertexShader='attribute vec4 stairEdges;\n'+varying+shader.vertexShader.replace(
      '#include <project_vertex>',
      'vec2 plantXZ = (instanceMatrix * vec4(transformed, 1.)).xz;\n'+
      'vStairEdges = vec4(plantXZ - stairEdges.xy, stairEdges.zw - plantXZ);\n#include <project_vertex>');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(any(lessThan(vStairEdges,vec4(0.)))) discard;');
  }
  // Sprig normals follow the growing shoot, independent of the viewing
  // direction. Both sides therefore retain the same soft crown lighting.
  leafMat.onBeforeCompile=shader=>{
    clipRooms(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;',''));
  };
  leafMat.customProgramCacheKey=()=> 'growing-shoot';
  const depth=new T.MeshDepthMaterial({map,alphaTest:.36,depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.onBeforeCompile=clipRooms;
  depth.customProgramCacheKey=()=> 'plant-depth';
  function plantGeometry(species){
    const p=[],n=[],u=[],c=[],ix=[],head=[],reduced=[];
    function vert(a,b,tile,s,t,color){
      p.push(a.x,a.y,a.z);n.push(b.x,b.y,b.z);
      u.push(((tile%4)+s)*.25,((tile>>2)+t)*.25);
      c.push(color.r,color.g,color.b);
      if(species===4)head.push(tile===14?1:0);
    }
    // Tapered woody limbs with independent bends and flared root bases.
    function wood(a,b,r0,r1,count,light,pigment=0x69513d,sides=0){
      const d=b.clone().sub(a).normalize(),x=d.clone().cross(new V(0,0,1)).normalize(),z=d.clone().cross(x);
      const offset=p.length/3,base=C(pigment).multiplyScalar(light);
      for(let i=0;i<=count;i++){
        const angle=i*tau/count,v=x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle));
        const color=base.clone().multiplyScalar(species===4?1:.8+R()*.35);
        vert(a.clone().addScaledVector(v,r0),v,15,.05+.9*i/count,.95,color);
        vert(b.clone().addScaledVector(v,r1),v,15,.05+.9*i/count,.05,color.clone().multiplyScalar(1.16));
        if(i<count){const j=offset+2*i;ix.push(j,j+2,j+1,j+2,j+3,j+1)}
      }
      if(mobile)for(let i=0;i<sides;i++){
        const a=offset+2*Math.round(i*count/sides),b=offset+2*Math.round((i+1)*count/sides);
        reduced.push(a,b,a+1,b,b+1,a+1);
      }
    }
    function sprig(a,d,width,len,tile,color,normal,cards,keep=1){
      const axis=d.clone().cross(Math.abs(d.y)<.98?up:new V(1,0,0)).normalize();
      const phase=R()*Math.PI;
      for(let i=0;i<cards;i++){
        const side=axis.clone().applyAxisAngle(d,phase+i*Math.PI/cards);
        const tip=a.clone().addScaledVector(d,len*(.86+.26*R())).addScaledVector(side,.30*len*(R()-.5));
        const bottom=color.clone().multiplyScalar(.5+R()*.23),top=color.clone().multiplyScalar(.99+R()*.49);
        bottom.r*=.82;bottom.b*=1.17;
        top.r*=1.18;top.g*=1.06;top.b*=.88;
        const j=p.length/3;
        for(const sign of [-1,1]){
          const v=normal.clone().addScaledVector(side,sign*.45).normalize();
          const lower=a.clone().addScaledVector(side,sign*width*.5);
          lower.y=Math.max(.003,lower.y);
          vert(lower,v,tile,sign<0?0:1,1,bottom);
          vert(tip.clone().addScaledVector(side,sign*width*.5),v.clone().addScaledVector(up,.45).normalize(),tile,sign<0?0:1,0,top);
        }
        ix.push(j,j+1,j+2,j+1,j+3,j+2);
        if(mobile&&i<keep)reduced.push(j,j+1,j+2,j+1,j+3,j+2);
      }
    }
    if(species<3){
      const spread=[1.11,.83,1.22][species],height=[1,1.08,.91][species];
      const bark=[new V(),vec(.6,.04,.32),vec(1.8,.12,1.9),vec(.5,.23,3.22),vec(2,.22,4.48),vec(2.7,.27,5.82)];
      const rad=[.235,.185,.144,.102,.069,.017];
      for(let i=0;i<5;i++)wood(bark[i],bark[i+1],rad[i],rad[i+1],i<3?8:5,i===0?.58:.81,undefined,i<3?4:3);
      for(let i=0;i<6;i++)wood(vec(i*golden,.11,.23),vec(i*golden,.4+.15*R(),.005),.092,.013,4,.55);
      const base=C([0x84ac4f,0x699f58,0x99b65b][species]);
      const limbs=15;
      for(let i=0;i<limbs;i++){
        const t=i/(limbs-1),a=i*golden+R()*.5+species*.9;
        const y=1.87+t*3.35;
        const seg=y<1.9?1:y<3.22?2:y<4.48?3:4;
        const root=bark[seg].clone().lerp(bark[seg+1],(y-bark[seg].y)/(bark[seg+1].y-bark[seg].y));
        const r=spread*(1.03+.32*R())*(1-[.67,.84,.48][species]*t*t);
        const elbow=vec(a+.23,r*.54,y+.57);
        const end=vec(a,r,3.23+2.42*t+.45*R());
        wood(root,elbow,.075-.034*t,.044-.014*t,5,.76,undefined,i<8?3:0);
        wood(elbow,end,.049-.014*t,.021,4,.75,undefined,i<8?4:0);
        const count=i===limbs-1?5:4;
        for(let k=0;k<count;k++){
          const phase=a+(k-1.47)*.96+(R()-.5)*.48;
          const h=k===0?.09:k===1?.27:k===2?.49:.72;
          const direction=vec(phase,.52+R()*.58,h+R()*.42+.68*t*t).normalize();
          const pivot=elbow.clone().lerp(end,.49+R()*.51);
          const fork=pivot.clone().addScaledVector(direction,.32+R()*.32);
          wood(pivot,fork,.023,.008,3,.72);
          const brightness=.55+.40*t+.19*h+.24*R();
          const color=base.clone().multiplyScalar(brightness);
          const normal=new V(fork.x,fork.y-4.18,fork.z).normalize().addScaledVector(direction,.85).addScaledVector(up,.65).normalize();
          // Follow the wood from the fork outwards. Two smaller sprays
          // grow from the same stem, one near the junction, one near the tip.
          const origin=pivot.clone().lerp(fork,.39);
          direction.y+=.32;direction.normalize();
          sprig(origin,direction,.94+.5*R(),1.19+.5*R(),Math.floor(8*R()),color,normal,3,2);
          const inner=vec(phase-1.19,.35+R()*.48,.95+.2*R()).normalize();
          sprig(pivot,inner,.59+.37*R(),.72+.64*R(),Math.floor(8*R()),color,normal,2,k%2);
          const outer=vec(phase+.51+R()*.54,.5+.24*R(),.4+.57*R()).normalize();
          const node=fork.clone().addScaledVector(direction,.38);
          sprig(node,outer,.47+.38*R(),.63+.54*R(),Math.floor(8*R()),color,normal,2,0);
        }
      }
      for(let i=1;i<p.length;i+=3)p[i]*=height;
    }else{
      const bloom=species===4;
      const base=C(bloom?0x619343:0x82ad4c);
      for(let i=0;i<(bloom?15:23);i++){
        const a=i*golden,r=Math.sqrt((i+.25)/(bloom?15:23));
        const root=vec(a,.48*r,-.012);
        const h=(bloom?.62:1.37)*(1.04-.39*r*r)*(.86+.25*R());
        const d=vec(a,(bloom?.48:.64)*r,h).normalize();
        const color=base.clone().multiplyScalar(.77+.54*R());
        sprig(root,d,bloom?.66:.88,h/d.y,8+Math.floor(R()*6),color,d,2);
        if(bloom){
          const end=vec(a,.96*r,h+.21+.13*R());
          // Stem bases reach the .35 m stone lip below the .40 m soil
          // datum at two adjacent seams without moving their CAD anchors.
          wood(vec(a,.48*r,-.21),end,.012,.007,3,.93,0x699146);
          const face=vec(a,.69*R(),1).normalize(),x=vec(a+Math.PI/2,1,0),z=x.clone().cross(face);
          const radius=.104+.064*R(),white=C(0xffffff).multiplyScalar(1.3);
          const j=p.length/3;
          for(const u of [-1,1])for(const v of [-1,1]){
            const corner=end.clone().addScaledVector(x,u*radius).addScaledVector(z,v*radius);
            vert(corner,face,14,(1+u)/2,(1+v)/2,white);
          }
          ix.push(j,j+1,j+2,j+1,j+3,j+2);
          if(mobile&&i%2===0)reduced.push(j,j+1,j+2,j+1,j+3,j+2);
        }
      }
    }
    const g=new T.BufferGeometry();
    for(const [name,arr,len] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(arr,len));
    if(head.length)g.setAttribute('flowerHead',new T.Float32BufferAttribute(head,1));
    g.setIndex(ix);g.computeBoundingBox();
    // Same growth points, atlas and instance buffers for both views. Only
    // the triangle list changes, so a gesture never rerolls the planting.
    const overview=mobile?new T.BufferGeometry():g;
    if(mobile){
      for(const [name,attr] of Object.entries(g.attributes))overview.setAttribute(name,attr);
      overview.setIndex(reduced);overview.boundingBox=g.boundingBox;
    }
    return {near:g,overview};
  }
  const batches=[],groups=[[],[],[],[],[]];
  const stairs=prisms.filter(p=>p.m==='orange');
  const rooms=trees.map(([x,y,z,k])=>{
    // Ignore a lower storey's shallow roof overlap at a tree's foot.
    const p=stairs.find(p=>p.z0<=z&&z+k*.8<p.z1&&contains(p.o,x,y));
    if(!p)return null;
    const xs=p.o.map(a=>a[0]),ys=p.o.map(a=>a[1]);
    return [Math.min(...xs)+.025,Math.min(...ys)+.025,Math.max(...xs)-.025,Math.max(...ys)-.025];
  });
  trees.forEach((t,id)=>{
    let species=t[4]===1?3:t[4]===3?4:Math.floor(R()*3);
    if(species<3&&rooms[id])species=2;
    groups[species].push(id);
  });
  // Only the flower heads acquire the five colors from the source palette.
  // The stem and leaves keep the underlying green.
  const flowerMat=leafMat.clone();
  flowerMat.customProgramCacheKey=()=> 'flower-heads';
  flowerMat.onBeforeCompile=shader=>{
    leafMat.onBeforeCompile(shader);
    shader.vertexShader='attribute float flowerHead;\n'+shader.vertexShader.replace('#include <color_vertex>',
      T.ShaderChunk.color_vertex.replace('vColor.xyz *= instanceColor.xyz;',
        'if(flowerHead > .5) vColor.xyz *= instanceColor.xyz;'));
  };
  const colors=[0xe85a8a,0xf2c94c,0xb57be0,0xf08a3c,0xffffff];
  groups.forEach((ids,species)=>{
    const {near,overview}=plantGeometry(species);
    const edges=new T.InstancedBufferAttribute(new Float32Array(ids.length*4),4);
    near.setAttribute('stairEdges',edges);overview.setAttribute('stairEdges',edges);
    const mesh=new T.InstancedMesh(overview,species===4?flowerMat:leafMat,ids.length);
    mesh.name='Planting '+['broad','upright','spreading','shrub','flowers'][species];
    mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.customDepthMaterial=depth;
    ids.forEach((id,i)=>{
      const [x,y,z,k]=trees[id],rot=new T.Quaternion().setFromAxisAngle(up,R()*tau);
      const room=rooms[id];
      if(room)edges.setXYZW(i,260+room[0],18-room[3],260+room[2],18-room[1]);
      else edges.setXYZW(i,-1024,-1024,1024,1024);
      mesh.setMatrixAt(i,new T.Matrix4().compose(new V(x+260,z,18-y),rot,new V(k,k,k)));
      const tone=.82+.37*R();
      mesh.setColorAt(i,species===4?C(colors[i%5]):new T.Color(tone*(.78+.44*R()),tone,tone*(.86+.46*R())));
    });
    // Compact *after* consuming exactly the R10 seeded draws, including colour
    // and rotation. Removing an indoor tree cannot shuffle outdoor planting.
    let live=0
    for(let i=0;i<ids.length;i++)if(exterior(trees[ids[i]])){
      if(live!==i)for(const a of [edges,mesh.instanceColor,mesh.instanceMatrix]){
        const t=a.itemSize
        a.array.copyWithin(live*t,i*t,(i+1)*t)
      }
      ids[live++]=ids[i]
    }
    mesh.count=ids.length=live
    S.add(mesh);batches.push({mesh,ids,near,overview,kind:[0,0,0,1,3][species]});
  });
  // A ground contact patch belongs to exactly one CAD surface. Clip each
  // patch to its triangulated host, including the holes in the raised beds.
  function contains(poly,x,y){
    let flag=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[c,d]=poly[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)flag=!flag;
    }
    return flag;
  }
  const on=(p,x,y)=>contains(p.o,x,y)&&p.h.every(h=>!contains(h,x,y));
  function footprint(p){
    const ring=r=>r.map(([x,y])=>new T.Vector2(x,y));
    const o=ring(p.o),h=p.h.map(ring);
    const faces=T.ShapeUtils.triangulateShape(o,h),points=o.concat(...h);
    return faces.map(f=>f.map(j=>points[j]));
  }
  function clip(poly,k,limit,sgn){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],u=(a[k]-limit)*sgn,v=(b[k]-limit)*sgn;
      if(u>=0)out.push(a);
      if((u>=0)!==(v>=0))out.push(a.clone().lerp(b,u/(u-v)));
    }
    return out;
  }
  function contactMap(){
    const ctx=canvas(512,512);
    ctx.translate(256,256);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,251);
    for(const [p,a] of [[0,.83],[.086,.58],[.21,.31],[.47,.16],[.74,.08],[1,0]])
      shadow.addColorStop(p,'rgba(19,19,25,'+a+')');
    ctx.fillStyle=shadow;ctx.fillRect(-254,-254,508,508);
    const map=new T.CanvasTexture(ctx.canvas);map.encoding=T.sRGBEncoding;return map;
  }
  const hosts=new Map(),missingSupport=[],sourceOcclusionIds=[];
  const lipContacts=[];
  const ap=[],au=[],ai=[];
  trees.forEach(([x,y,z,k,kind],id)=>{
    if(!exterior(trees[id]))return;
    const support=prisms.find(p=>p.z1===z&&on(p,x,y))||
      prisms.find(p=>kind===3&&p.m==='planter'&&p.z1<z&&z-p.z1<.051&&on(p,x,y));
    if(support&&support.z1<z)lipContacts.push(id);
    if(!support){missingSupport.push(id);return}
    if(prisms.some(p=>p.m==='orange'&&p.z0<=z&&z<p.z1&&on(p,x,y)))sourceOcclusionIds.push(id);
    if(!hosts.has(support))hosts.set(support,footprint(support));
    const r=k*(kind===0?2.58:kind===1?1.64:1.26);
    function patch(poly){
      if(poly.length<3)return;
      const start=ap.length/3;
      for(const p of poly){
        ap.push(p.x+260,support.z1+.009,18-p.y);
        au.push(.5+.5*(p.x-x)/r,.5+.5*(p.y-y)/r);
      }
      for(let j=1;j<poly.length-1;j++)ai.push(start,start+j,start+j+1);
    }
    for(let poly of hosts.get(support)){
      poly=clip(poly,'x',x-r,1);poly=clip(poly,'x',x+r,-1);
      poly=clip(poly,'y',y-r,1);poly=clip(poly,'y',y+r,-1);
      if(rooms[id]){
        const [a,b,c,d]=rooms[id];
        poly=clip(clip(poly,'x',a,1),'x',c,-1);
        poly=clip(clip(poly,'y',b,1),'y',d,-1);
      }
      patch(poly);
    }
  });
  const ag=new T.BufferGeometry();
  ag.setAttribute('position',new T.Float32BufferAttribute(ap,3));
  ag.setAttribute('uv',new T.Float32BufferAttribute(au,2));
  ag.setIndex(ai);ag.computeVertexNormals();
  const shadeMat=new T.MeshLambertMaterial({map:contactMap(),transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const contact=new T.Mesh(ag,shadeMat);
  contact.receiveShadow=true;contact.name='Planting • surface contact';contact.renderOrder=1;S.add(contact);
  function audit(){
    const errors=[],histogram={},seen=new Set(),m=new T.Matrix4(),scale=new V();
    let worst=0,triangles=ai.length/3,overviewTriangles=triangles,nearTriangles=triangles;
    // Ground-level roots must remain outside refreshed vehicle surfaces.
    const {L}=window.DEPT_YARD;
    const vehicular=[...L.STALLS,...L.LANES,L.IN_HOLE,L.RAMP_HOLE,L.STAFF_HOLE];
    let hash=2166136261,vehicleConflicts=0,clearance=Infinity;
    const ground=[];
    for(const t of active)for(const n of t)hash=Math.imul(hash^Math.round(n*1e5),16777619)>>>0;
    for(const {mesh,ids,kind,overview,near} of batches){
      if(mesh.parent!==S||mesh.count!==ids.length||!mesh.visible)errors.push(mesh.name+' count or visibility');
      triangles+=mesh.count*mesh.geometry.index.count/3;
      overviewTriangles+=mesh.count*overview.index.count/3;
      nearTriangles+=mesh.count*near.index.count/3;
      for(let i=0;i<mesh.count;i++){
        const id=ids[i],[x,y,z,k,type]=trees[id];
        mesh.getMatrixAt(i,m);scale.setFromMatrixScale(m);
        const v=new V().setFromMatrixPosition(m);
        const d=v.distanceTo(new V(x+260,z,18-y));
        if(type!==kind||seen.has(id)||!(d<.00003)||!(scale.distanceTo(new V(k,k,k))<.000001))
          errors.push('planting '+id);
        if(v.y<1){
          ground.push(v);
          for(const q of vehicular){
            const d=Math.max(q.x0-v.x,v.x-q.x1,q.z0-v.z,v.z-q.z1);
            if(d<0)vehicleConflicts++;
            clearance=Math.min(clearance,d);
          }
        }
        histogram[kind]=(histogram[kind]||0)+1;seen.add(id);worst=Math.max(worst,d);
      }
    }
    const plaza=L.PLAZA_TREES.filter(([x,z])=>ground.some(v=>Math.hypot(x-v.x,z-v.z)<.00003)).length;
    if(vehicleConflicts||plaza!==16)errors.push('planting exclusions');
    if(seen.size!==183||active.size!==seen.size||histogram[0]!==24||histogram[1]!==94||
      histogram[3]!==65||hash!==2125159031||[...seen].some(i=>!exterior(trees[i])))errors.push('planting source');
    if(missingSupport.length)errors.push('missing support '+missingSupport.join(','));
    return {errors,count:seen.size,histogram,terrace:trees.filter(t=>exterior(t)&&t[2]>1).length,
      plaza,hash,vehicleConflicts,clearance,lipContacts,
      maxPositionError:worst,missingSupport,sourceOcclusionIds,wallClips:rooms.filter((r,i)=>r&&exterior(trees[i])).length,
      triangles,overviewTriangles,nearTriangles,batches:batches.length+1};
  }
  function night(n){shadeMat.opacity=1-.22*n}
  let reduced=mobile;
  function view(x,z,size){
    if(!mobile)return;
    const far=Detail26.current()||size>(reduced?65:78);
    if(far===reduced)return;
    reduced=far;
    for(const batch of batches)batch.mesh.geometry=far?batch.overview:batch.near;
    // Keep distant tips visible after the cutout atlas has been minified.
    leafMat.alphaTest=flowerMat.alphaTest=far ? .27 : .31;
  }
  return {night,audit,view};
}
