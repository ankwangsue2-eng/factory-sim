/*
 * Curve26 | Display furniture | metres, right-handed, customer at +Z.
 * Plain script. No scene, dependencies, I/O, animation or camera state.
 * Curve26.build(3,{tone:0}) or Curve26.build(Curve26.list[2], opt).
 * IDs are 1-based. 'levels' comprises [left U, right U, finished Y] in metres.
 * Use signed U around 0. [0,w,y] is also accepted as a full-width span.
 * shelves: y = requested elevation, top = finished upper surface, v0/v1 = usable
 * depth limits. For circular shelves these are signed centreline extents.
 * posts: count or array of U positions for kind 8. For kind 9, the count
 * sets equal angular spacing. rails: true, count, Y array or [u0,u1,y,v][].
 * On 18, omit rails for the shelf version. Use rails:true for the wardrobe.
 * Join equal-R bays by rotating around (0,0,R-d/2). Set last/first=false.
 * Parts are indexed. Optional color is linear RGB for THREE.BufferAttribute(...,3)
 * with a white vertexColors material. Apply transmission/opacity to glass only.
 * tone = 0 luxury, 1 beauty, 2 casual. wood, metal accept sRGB 0xRRGGBB or #RGB/#RRGGBB.
 */
(function (root) {
  'use strict';
  const PI=Math.PI, TAU=2*PI, EPS=1e-8;
  const {abs,cos,sin,acos,ceil,min,max,hypot}=Math;
  const names=[
    '부채꼴 평대','부채꼴 2단 평대','곡면 양면 유리 진열장','곡면 양면 낮은 유리 진열장',
    '곡면 양면 화장품 카운터','곡면 양면 낮은 진열장','곡선 와인 섬','곡선 행거',
    '원형 행거','원형 유리 포컬 진열장','원형 유리 탑','원형 2단 평대','원형 낮은 단',
    '도넛 메이크업 바','원호 계산대','반달 소품 탑','곡면 쇼윈도 단','곡면 벽장'
  ];
  const sizes=[null,[2.7,.9,.75,29],[3.4,1.2,.75,31],[3.4,1.3,.95,33],
    [2.2,1.25,1,29.6],[4.1,1.3,1.25,33],[3.4,.8,1.2,32],[3.7,1,1.4,33],
    [3.6,.6,1.45,33],[1.3,1.3,1.45,0],[1.3,1.3,1.1,0],[1.1,1.1,1.4,0],
    [1.5,1.5,.9,0],[1.6,1.6,.3,0],[4,.65,1.25,0],[2.4,.7,.95,-3],
    [1.5,.75,1.3,-.75],[3,.6,.4,-24],[1.2,.5,2.4,24]];
  const list=Object.freeze(names.slice());
  const materials=['wood','paint','metal','stone','glass','light','dark'];
  const palettes=[
    [0x593528,0xbda887,0xc19855,0xeadfca,0xafdcd8,0xffedc3,0x261f21],
    [0xe2b8a7,0xffeee1,0xd29c56,0xf6d6d4,0xbbe3e1,0xfff3da,0x69494b],
    [0xc5935f,0xf6f3e9,0x303536,0xd9d6c9,0xaad4d4,0xfff8e3,0x222629]
  ];
  function tint(c,def) {
    if(typeof c==='string'){
      let s=c.replace(/^(#|0x)/i,'');
      if(/^[0-9a-f]{3}$/i.test(s))s=s.split('').map(x=>x+x).join('');
      c=/^[0-9a-f]{6}$/i.test(s)?parseInt(s,16):def;
    }
    if(!Number.isInteger(c)||c<0||c>0xffffff)c=def;
    return [16,8,0].map(b=>{let x=(c>>b&255)/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);});
  }
  function palette(o,id){
    const s=String(o.tone).toLowerCase();
    const t=/^(0|명품|luxury|lux|dark|luxe)$/.test(s)?0:
      /^(1|여성|화장품|beauty|cream|pink|밝은|feminine)$/.test(s)?1:
      /^(2|생활|편한|casual|oak|light|life)$/.test(s)?2:
      [5,12,14].includes(id)?1:[2,6,8,9,13,18].includes(id)?2:0;
    const map={};
    materials.forEach((k,i)=>map[k]=tint(o[k],palettes[t][i]));
    return map;
  }
  function count(r,a){
    // Maximum chord deviation 1.98 mm. Leave headroom for Float32 conversion.
    return max(1,ceil(abs(a)/(2*acos(1-min(1,.00198/r)))-1e-10));
  }
  function span(l,r,n){return Array.from({length:n+1},(_,j)=>j===n?r:l+(r-l)*j/n);}
  function unit(x,y){let m=hypot(x,y)||1;return [x/m,y/m];}
  function diff(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}
  // Triangulate a radial end section once. Clear collinear profile samples first.
  function capTriangles(path) {
    let p=path.map((_,i)=>i), out=[];
    while(p.length>2){
      let ear=-1,quality=-1;
      for(let j=0,n=p.length;j<n;j++){
        const i=p[(j+n-1)%n],k=p[j],l=p[(j+1)%n],a=path[i],b=path[k],c=path[l];
        const d=diff(a,b,c);
        if(abs(d)<1e-11){ear=j;quality=-1;break;}
        if(d<0)continue;
        const q=d/((c[0]-a[0])**2+(c[1]-a[1])**2);
        if(q<=quality)continue;
        if(p.some(t=>t!==i&&t!==k&&t!==l&&
          ![a,b,c].some(z=>abs(path[t][0]-z[0])+abs(path[t][1]-z[1])<1e-10)&&diff(a,b,path[t])>=-1e-11&&
          diff(b,c,path[t])>=-1e-11&&diff(c,a,path[t])>=-1e-11))continue;
        ear=j;quality=q;
      }
      if(ear<0)throw new RangeError('Curve26: invalid radial section');
      if(quality>=0)out.push([p[(ear+p.length-1)%p.length],p[ear],p[(ear+1)%p.length]]);
      p.splice(ear,1);
    }
    return out;
  }
  function build(kind,opt){
    const id=typeof kind==='string'&&names.includes(kind)?names.indexOf(kind)+1:Number(kind);
    if(!Number.isInteger(id)||id<1||id>names.length)throw new RangeError('Curve26: unknown kind '+kind);
    const o=opt||{}, sz=sizes[id], full=id>=9&&id<=13, ring=id===14;
    const w=Number(o.w??sz[0]),d=full?w:Number(o.d??sz[1]),h=Number(o.h??sz[2]),
          R=Number(o.R??sz[3]), a=w*.5, b=d*.5, first=o.first!==false,last=o.last!==false;
    if(![w,h,d,R].every(Number.isFinite)||min(w,h,d)<=0)throw new RangeError('Curve26: dimensions');
    const k=full||ring?1:R>0?-1:1;
    const A=abs(R), scale=ring?a-b:full?a:R>0?R-d:A;
    if(scale<=0||ring&&a-d<=.45)throw new RangeError('Curve26: insufficient radius');
    const half=ring?scale*(PI-Math.asin(.45/(a-d))):full?PI*a:a;
    const L=-half, U=half, big=ring||full?a:A+(k===1?d:0);
    if(half>PI*scale+EPS)throw new RangeError('Curve26: overlapping arc');
    const col=palette(o,id), buffers={}, shelves=[];
    let tri=0;
    // Vertex = [x,y,z, nx,ny,nz, s,t, shade]. Share vertices across adjacent quads.
    function face(m,p,q,r,s){
      const g=buffers[m]||(buffers[m]={mat:m,position:[],normal:[],uv:[],index:[],color:[],keys:new Map()});
      function add(v){
        const key=v;
        let i=g.keys.get(key);
        if(i===undefined){
          i=g.position.length/3;g.keys.set(key,i);
          g.position.push(v[0],v[1],v[2]); g.normal.push(v[3],v[4],v[5]);
          g.uv.push(v[6],v[7]);
          const f=v[8]??1,c=col[m];g.color.push(c[0]*f,c[1]*f,c[2]*f);
        }
        return i;
      }
      let x=add(p),z=add(r);g.index.push(x,add(q),z);tri++;
      if(s){g.index.push(x,z,add(s));tri++;}
    }
    // Local coordinates and their orthonormal frame. The sign convention is
    // chosen so the front edge of a concave bay measures w, rear if convex.
    function point(u,v,y,nv=0,ny=0,nu=0,t=y,shade=1){
      const f=u/scale, sn=sin(f),cs=cos(f);
      const r=ring?scale+v:full?v:A+k*(v+b);
      const z=ring||full?r*cs:k*(r*cs-A)-b;
      return [r*sn,y,z,k*sn*nv+cs*nu,ny,cs*nv-k*sn*nu,u,t,shade];
    }
    const steps=(l,r)=>count(big,(r-l)/scale);
    // Vary the cross-section with curvature, never with viewing distance.
    // Long frontages can spend the same number of triangles per metre.
    const tight=!!R&&!ring&&!full&&(A<=12||steps(L,U)>8*max(1,w/3.4));
    function grid(l=L,r=U,n=steps(l,r)){return span(l,r,n);}
    function shelf(y,v0,v1){shelves.push({y,top:y,v0,v1});}
    const levels=(Array.isArray(o.levels)?o.levels:[]).map(z=>{
      const y=Number(Array.isArray(z)?z[2]:typeof z==='number'?z:z.y);
      let l=Number(z[0]??L),r=Number(z[1]??U);
      if(l===0&&abs(r-w)<EPS){l=L;r=U;}
      if(full||ring){l=L;r=U;}
      l=max(l,L);r=min(r,U);
      if(!(y>0&&y<=h+EPS&&r>l))throw new RangeError('Curve26: invalid level');
      return [l,r,y];
    });
    // Adjacent left/right records at one height share a physical board.
    const sorted=[];
    for(const [l,r,y] of levels.slice().sort((a,b)=>a[2]-b[2])){
      const z=sorted[sorted.length-1];
      if(z&&abs(z[2]-y)<EPS){z[0]=min(z[0],l);z[1]=max(z[1],r);}
      else sorted.push([l,r,y]);
    }
    function record(y,v0,v1){if(!levels.length)shelf(y,v0,v1);}
    function supplied(v0,v1){
      levels.forEach(l=>{const vs=typeof v0==='function'?v0(l):[v0,v1];shelf(l[2],vs[0],vs[1]);});
    }
    // A stile line is a real narrow span in the surface, never a decal.
    function bays(n,l=L,r=U){
      let x=[l],pitch=(r-l)/n, seam=.0024;
      for(let i=0;i<n;i++){
        const p=l+i*pitch+(i?seam:0),q=l+(i+1)*pitch-(i===n-1?0:seam);
        if(i)x.push(p);
        const m=steps(p,q);
        x.push(...grid(p,q,m+(m%2===0?1:0)).slice(1));
      }
      x.pitch=pitch;x.start=l;return x;
    }
    function doors(usual){
      if(!tight)return bays(usual);
      let best=Infinity,result;
      for(let n=max(2,ceil(w/(id===1?1.02:1.85)));n<=max(3,ceil(w/.61));n++){
        const x=bays(n),cost=x.length+.91*n+.12*abs(n-w/.94);
        if(cost<best){result=x;best=cost;}
      }
      return result;
    }
    // A folded metal tab replaces a rectangular patch of door skin. No back face.
    function door(l,r,v,y0,y1,sign,m,shade,tab){
      const height=y1-y0,dy=min(.038,height*.19),y=y0+height*.73;
      const dt=min(.015,abs(r-l)*.07), side=sign;
      function row(s,t,z=0,nx=0,ny=0,nv=1,f=1){
        const A=point(l,v,y0),B=point(r,v,y0),x=A[0]+s*(B[0]-A[0]),zz=A[2]+s*(B[2]-A[2]);
        const a=(l+r)*.5/scale, sn=sin(a),cs=cos(a);
        const p=point(l+(r-l)*s,v,t,nv*side,ny,nx*side,t,f);
        p[0]=x+z*k*sn*side;p[2]=zz+z*cs*side;
        return p;
      }
      const p=(s,t)=>row(s,t,0,0,0,1,shade);
      let a0=p(0,y0),a1=p(1,y0),a2=p(1,y1),a3=p(0,y1);
      if(!tab||abs(r-l)<.10){face(m,a0,a1,a2,a3);return;}
      const x=.5-min(.31,.070/abs(r-l)),xx=1-x;
      const b0=p(x,y),b1=p(xx,y),b2=p(xx,y+dy),b3=p(x,y+dy);
      face(m,a0,a1,b1,b0);face(m,a1,a2,b2,b1);face(m,a2,a3,b3,b2);face(m,a3,a0,b0,b3);
      const f=(s,t)=>row(s,t,dt), e=(s,t,z,n)=>row(s,t,z,n,0,0),
        f0=f(x,y),f1=f(xx,y),f2=f(xx,y+dy),f3=f(x,y+dy);
      face('metal',f0,f1,f2,f3);
      for(let t of [-1,1]){
        let s=t<0?x:xx,yy=t<0?y:y+dy, i=t<0?0:dt,j=dt-i;
        face('metal',e(s,y,i,t),e(s,y,j,t),e(s,y+dy,j,t),e(s,y+dy,i,t));
        const edge=(x0,z)=>row(x0,yy,z,0,t,0);
        face(t<0?'dark':'metal',edge(x,i),edge(xx,i),edge(xx,j),edge(x,j));
      }
    }
    // Sweep one continuous counter-clockwise section, [v, y, outgoing material,
    // optional shared (depth,up) normal, colour multiplier]. null = open joint.
    function sweep(path,x=grid(),cap='wood',ends=[first,last]){
      const n=path.length;
      for(let i=0;i<n;i++){
        let c=path[i],e=path[(i+1)%n],m=c[2];
        if(!m)continue;
        const dv=e[0]-c[0],dy=e[1]-c[1];
        if(hypot(dv,dy)<EPS)continue;
        let N=unit(dy,-dv),n0=c[3]||N,n1=e[3]||N;
        const row=(u,v,nn,t)=>point(u,v[0],v[1],nn[0],nn[1],0,t,c[4]??1);
        let p=row(x[0],c,n0,dy?c[1]:c[0]),q=row(x[0],e,n1,dy?e[1]:e[0]);
        for(let j=1;j<x.length;j++){
          const u=x[j],pp=row(u,c,n0,dy?c[1]:c[0]),qq=row(u,e,n1,dy?e[1]:e[0]);
          if(m==='door'||m==='drawer'||m==='panel'){
            const l=x[j-1],t=((u+l)*.5-x.start)/x.pitch;
            const gap=u-l<.009,sg=dy>0?1:-1;
            const tab=x.pitch&&abs(t-Math.floor(t)-.5)<(u-l)/x.pitch*.40&&m!=='panel';
            if(gap)face('dark',p,pp,qq,q);
            else door(sg>0?l:u,sg>0?u:l,c[0],min(c[1],e[1]),max(c[1],e[1]),sg,
              m==='drawer'?'paint':'wood',Math.floor(t)%2? 0.89:1,tab);
          }else face(m,p,pp,qq,q);
          p=pp;q=qq;
        }
      }
      if(!cap||!ends.some(Boolean))return;
      const tris=capTriangles(path);
      for(let j=0;j<2;j++)if(ends[j]){
        const u=x[j?x.length-1:0];
        const v=path.map(z=>{let t=point(u,z[0],z[1],0,0,j?1:-1);t[6]=z[0];return t;});
        for(const [s,t,r] of tris)face(cap,v[s],v[j?r:t],v[j?t:r]);
      }
    }
    // Mirror only the section in depth. Both arcs are evaluated independently.
    function pair(rows,top,bottom=null){
      const p=rows.map(t=>t.slice());p[p.length-1][2]=top;
      for(let j=rows.length-1;j>=0;j--){
        const z=rows[j],n=z[3];
        p.push([-z[0],z[1],j?rows[j-1][2]:bottom,n?[-n[0],n[1]]:null,j?rows[j-1][4]:1]);
      }
      return p;
    }
    const blend=(a,b)=>unit(a,b);
    // Closed or open radial layer. Zipper triangulation joins different angular
    // resolutions without T-junctions or centre-point degeneracies.
    function turn(path,cx=0,cz=0,fixed=0){
      function ringN(r){return r<EPS?0:fixed||max(6,count(r,TAU));}
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],m=a[2]; if(!m)continue;
        const N=unit(b[1]-a[1],a[0]-b[0]),n=ringN(a[0]),p=ringN(b[0]);
        function V(z,j,h){
          let f=h?TAU*(j%h)/h:0,s=sin(f),c=cos(f),k=z[3]||N;
          return [cx+z[0]*s,z[1],cz+z[0]*c,s*k[0],k[1],c*k[0],h?j/h:0,z[1]+z[0],a[4]??1];
        }
        let j=0,l=0,X=V(a,0,n),Y=V(b,0,p);
        while(j<n||l<p){
          const r=j<n?(j+1)/n:2,t=l<p?(l+1)/p:2;
          let X1=r<=t?V(a,j+1,n):X, Y1=t<=r?V(b,l+1,p):Y;
          if(r===t)face(m,X,X1,Y1,Y);
          else if(r<t)face(m,X,X1,Y);
          else face(m,X,Y1,Y);
          if(r<=t){j++;X=X1;}
          if(t<=r){l++;Y=Y1;}
        }
      }
    }
    // Open seams are reserved for the neighbouring bay. A cut inside the bay
    // still has a finished radial end.
    const endFor=(l,r)=>[l>L+EPS||first,r<U-EPS||last];
    function board(l,r,y,v0,v1,m='wood',t=.022,x=grid(l,r),edge='metal'){
      const e=min(.003,t/4);
      sweep([[v1,y-t,edge],[v1,y-e,m,blend(1,.18)],[v1-e,y,m,blend(.10,1)],
        [v0+e,y,m,blend(-.10,1)],[v0,y-e,edge,blend(-1,.18)],[v0,y-t,m]],x,m,endFor(l,r));
    }
    function table(two){
      const rows=sorted.length?sorted.map(t=>t.slice()):[[L,U,two?h*.63:h]];
      if(two&&rows.length===1&&rows[0][2]<h-.04)rows.push([L+(first? 0.12:0),U-(last? 0.12:0),h]);
      const y=rows[0][2],x=doors(two?3:4);
      let p=min(.082,y*.20),t=min(.024,y*.12),e=min(.006,t*.28),s=min(b*.19,.066);
      const profile=[
        [b-s,0,'dark'],[b-s,p*.70,'metal'],[b-s,p,'dark'],
        [b-.027,p,'door'],[b-.027,y-t-.028,'metal'],[b-.027,y-t-.017,'dark'],
        [b-.027,y-t,'dark'],[b,y-t,'metal'],[b,y-e,'stone',blend(1,.12)],
        [b-e,y,null,blend(.10,1)]];
      if(tight){
        profile.splice(1,1);
        profile.splice(3,3,[b-.027,y-t,'dark']);
        if(two)profile.splice(profile.length-2,1);
      }
      sweep(pair(profile,null),x,'wood');
      record(y,-b+e,b-e);
      // Cut the pedestal out of both horizontal skins. Stitch different grids
      // on a flat span so the edges coincide with the two adjoining sweeps.
      function deck(g,D,H,m,hole,up){
        const v=(u,d)=>point(u,d,H,0,up,0,d);
        function bridge(outer,inner,p,q){
          let i=0,j=0;
          while(i<outer.length-1||j<inner.length-1){
            const A=v(outer[i],p),B=v(inner[j],q);
            let C=(outer[i+1]??Infinity)<(inner[j+1]??Infinity)?v(outer[++i],p):v(inner[++j],q);
            if((p-q)*up>0)face(m,A,C,B);else face(m,A,B,C);
          }
        }
        if(!hole){bridge(g,g,D,-D);return;}
        const [l,r,C,G]=hole;
        const line=[...g.filter(u=>u<l-EPS),...G,...g.filter(u=>u>r+EPS)];
        bridge(g,line,D,C);bridge(g,line,-D,-C);
        for(let i=1;i<line.length;i++){
          const u=line[i-1],z=line[i];
          if(u>=l-EPS&&z<=r+EPS)continue;
          const d=up*C;
          face(m,v(u,d),v(z,d),v(z,-d),v(u,-d));
        }
      }
      let prev=x,D=b-e,old=y;
      for(let i=1;i<rows.length;i++){
        let [l,r,H]=rows[i];
        const V=b*max(.24,.57-.13*(i-1)),C=V*.70,pad=min(.14,(r-l)/8);
        const l0=l+(l>L+EPS||first?pad:0), r0=r-(r<U-EPS||last?pad:0);
        const G=grid(l0,r0), g=grid(l,r), hole=[l0,r0,C,G];
        deck(prev,D,old,'stone',hole,1);
        const neck=[[C,old,'wood'],[C,H-.040,'metal'],[C,H-.022]];
        if(tight)neck.splice(1,1);
        sweep(pair(neck,null),G,'wood',endFor(l0,r0));
        deck(g,V,H-.022,'stone',hole,-1);
        const rim=[[V,H-.022,'metal'],[V,H-.003,'stone',blend(1,.12)],
          [V-.003,H,null,blend(.12,1)]];
        if(tight)rim.splice(1,1);
        sweep(pair(rim,null),g,'stone',endFor(l,r));
        D=V-.003;prev=g;old=H;record(H,-D,D);
      }
      deck(prev,D,old,'stone',null,1);
      supplied(z=>z[2]===y?[-b+e,b-e]:[-b*.57+.003,b*.57-.003]);
    }
    function vitrine(low){
      // The interior is cut out as cavities. At a fitted shelf it stops at
      // the upper and lower faces, leaving neither a buried edge nor a back.
      const inner=sorted.filter(t=>t[2]<h-.04);
      const y=inner.length?inner[0][2]:h*(low? 0.55:.61), p=b-.014,c=p-.010,
        lip=min(.028,(h-y)*.20),z=h-.012, l=L+(first? 0.013:0),r=U-(last? 0.013:0);
      const base=[[b-.095,0,'dark'],[b-.095,y*.12,'metal'],[b-.095,y*.145,'dark'],
        [b-.033,y*.145,low?'drawer':'door'],[b-.033,y-.049,'dark'],
        [b-.033,y-.027,'dark'],[b,y-.027,'metal'],[b,y-.005,'stone',blend(1,.12)],
        [b-.005,y,'stone',blend(.15,1)],[p,y,null]];
      const x=doors(low?3:4);
      if(tight){base.splice(1,1);base.splice(3,2,[b-.033,y-.027,'dark']);base.splice(5,1);}
      sweep(pair(base,null),x,'wood');
      const arch=[[p,y,'metal'],[p,y+.013,'glass'],[p,h-lip,'metal'],
        [p,h-.003,'metal',blend(1,.18)],[p-.003,h,'metal',blend(.2,1)],[p-.030,h]];
      if(tight){arch.splice(1,1);arch[0][2]='glass';}
      sweep(pair(arch,'glass'),x,null);
      function pane(u,D,y1,y2,side,m){
        const v=(x,y)=>point(u,x,y,0,0,side);
        const s=side*D;face(m,v(s,y1),v(-s,y1),v(-s,y2),v(s,y2));
      }
      for(let side of [-1,1])if(side<0?first:last){
        const u=side<0?L:U;
        pane(u,p,y,y+.013,side,'metal');
        pane(u,p,y+.013,h-lip,side,'glass');pane(u,p,h-lip,h-.003,side,'metal');
        const q=(v,t)=>point(u,side*v,t,0,0,side);
        face('metal',q(p,h-.003),q(-p,h-.003),q(.003-p,h),q(p-.003,h));
      }
      const fitted=[], g=grid(l,r);
      if(low&&!levels.length)fitted.push(y+(h-y)*.45);
      for(const [u,v,t] of inner.slice(1)){
        if(u<=l+EPS&&v>=r-EPS)fitted.push(t);
        else board(max(u,l),min(v,r),t,-c+.018,c-.018,'glass',.018);
      }
      let bottom=y;
      for(const H of fitted.concat([h])){
        let top=H===h?z:H-.018;
        const path=[[-c,bottom,bottom===y&&!tight?'metal':'glass']];
        if(bottom===y&&!tight)path.push([-c,y+.013,'glass']);
        if(H===h)path.push([-c,h-lip,'light'],[-c,z,'light'],[-c+.014,z,'glass'],
          [c-.014,z,'light'],[c,z,'light'],[c,h-lip,'glass']);
        else path.push([-c,top,'glass'],[c,top,'glass']);
        if(bottom===y&&!tight)path.push([c,y+.013,'metal']);
        path.push([c,bottom,bottom===y?'paint':'glass']);
        sweep(path,g,null);
        if(first)pane(l,c,bottom,top,1,'glass');
        if(last)pane(r,c,bottom,top,-1,'glass');
        record(bottom,-c+.003,c-.003);bottom=H;
      }
      supplied(v=>v[2]>=h-.04?[-p+.03,p-.03]:[-c+.003,c-.003]);
    }
    function rail(l,r,v,y,radius=.018,n=10,ends=endFor(l,r)){
      const poly=[];
      for(let i=0;i<n;i++){
        let f=TAU*(i+.5)/n;
        poly.push([v+radius*cos(f),y+radius*sin(f),'metal',[cos(f),sin(f)]]);
      }
      sweep(poly,grid(l,r),'metal',ends);
    }
    function postList(l,r){
      if(Array.isArray(o.posts))return [...new Set(o.posts.map(p=>Array.isArray(p)?Number(p[0]):Number(p.u??p.x??p))
        .filter(u=>Number.isFinite(u)&&u>=L-EPS&&u<=U+EPS).map(u=>min(r,max(l,u))))];
      l+=.095;r-=.095;
      let n=Number.isInteger(o.posts)?o.posts:tight&&w<=4.1?2:3;
      return n>1?span(l,r,n-1):n===1?[(l+r)*.5]:[];
    }
    function railList(defaultY,l=L,r=U){
      if(Array.isArray(o.rails)){
        const list=typeof o.rails[0]==='number'&&o.rails[0]<=0&&o.rails.length>=3?[o.rails]:o.rails;
        return list.map(t=>Array.isArray(t)?
          [t[0],t[1],t[2],t[3]||0]:[t.left??l,t.right??r,t.y??t,t.v||0])
          .map(q=>[max(l,q[0]),min(r,q[1]),q[2],q[3]])
          .filter(q=>q.every(Number.isFinite)&&q[1]>q[0]&&q[2]>0&&q[2]<=h);
      }
      if(o.rails===false||o.rails===0)return [];
      if(Number.isInteger(o.rails)&&o.rails>1)return span(defaultY*.56,defaultY,o.rails-1).map(y=>[l,r,y,0]);
      return [[l,r,defaultY,0]];
    }
    // Horizontal sheet with a through-hole at the foot or collar. Bridge the
    // nearest pair of polygon vertices, then triangulate the exposed annulus.
    function collar(border,centre,r,y,side,m,n){
      const hole=span(0,TAU,(n||max(6,count(r,TAU)))).slice(0,-1).map(t=>
        [centre[0]+r*sin(t),y,centre[2]+r*cos(t)]);
      let low=Infinity,i=0,j=0;
      border.forEach((p,s)=>hole.forEach((q,t)=>{
        let v=(p[0]-q[0])**2+(p[2]-q[2])**2;
        if(v<low){low=v;i=s;j=t;}
      }));
      const poly=border.slice(0,i+1).concat(hole.slice(0,j+1).reverse(),hole.slice(j).reverse(),border.slice(i));
      const v=poly.map(p=>[p[0],y,p[2],0,side,0,p[0],p[2],1]);
      for(const [a,b,c] of capTriangles(poly.map(t=>[t[2],t[0]])))
        face(m,v[a],v[side>0?b:c],v[side>0?c:b]);
    }
    function strip(x,v0,v1,y,side,m,posts,r){
      if(!posts.length){
        const p=(u,v)=>point(u,v,y,0,side,0,v);
        for(let j=1;j<x.length;j++){
          const V=side>0?v1:v0,W=side>0?v0:v1;
          face(m,p(x[j-1],V),p(x[j],V),p(x[j],W),p(x[j-1],W));
        }
        return;
      }
      posts.forEach((u,i)=>{
        let l=i?(u+posts[i-1])*.5:x[0],b=i+1<posts.length?(u+posts[i+1])*.5:x[x.length-1];
        const a=[l,...x.filter(t=>t>l+EPS&&t<b-EPS),b];
        const p=a.map(s=>point(s,v1,y)).concat(a.slice().reverse().map(s=>point(s,v0,y)));
        collar(p,point(u,(v0+v1)/2,y),r,y,side,m);
      });
    }
    function hanger(){
      const B=sorted.length&&sorted[0][2]<h*.25?sorted[0][2]:min(.119,h*.10);
      const rows=[[b-.043,0,'dark'],[b-.043,B*.33,'dark'],[b-.008,B*.33,'metal'],
        [b,B*.42,'wood',blend(1,-.04)],[b,B-.008,'wood',blend(1,.15)],
        [b-.008,B,null,blend(.12,1)]];
      if(tight)rows.splice(2,2,[b,B*.42,'wood',blend(1,-.04)]);
      const bars=railList(h-.018),top=bars.length?max(...bars.map(z=>z[2])):h;
      const main=bars.find(t=>t[2]===top);
      const poles=postList(L+.066,U-.066).sort((a,b)=>a-b);
      const x=grid(),clean=main&&bars.length===1&&main[3]===0&&
        poles.every((u,i)=>u>main[0]+.02&&u<main[1]-.02&&(!i||u-poles[i-1]>.122));
      if(clean)for(let j=1;j<poles.length;j++){
        let t=(poles[j-1]+poles[j])*.5;if(x.every(v=>abs(v-t)>EPS))x.push(t);
      }
      x.sort((a,b)=>a-b);
      sweep(pair(rows,clean?null:'wood'),x,'wood');
      if(clean)strip(x,-b+.008,b-.008,B,1,'wood',poles,.051);
      for(const [l,r,y,v] of bars){
        if(!clean){rail(l,r,v,y);continue;}
        const N=tight?8:10, R=.018/cos(PI/N),p=[];
        for(let i=0;i<N;i++){
          const f=TAU*(i+.5)/N-PI/2;
          p.push([R*cos(f),y+R*sin(f),i===N-1?null:'metal',[cos(f),sin(f)]]);
        }
        const g=l===L&&r===U?x:grid(l,r);
        sweep(p,g,'metal',endFor(l,r));
        strip(g,p[N-1][0],p[0][0],y-.018,-1,'metal',poles,.0036);
      }
      for(const u of poles){
        const p=point(u,0,0),r=.023;
        const foot=[[.051,B,'metal'],[.051,B+.016,'metal'],[r+.004,B+.038,'metal'],
          [r+.004,B+.091,'metal'],[r,B+.095,'dark'],[r,top-.069,'metal'],
          [r,top-.042,'metal'],[.0036,top-(bars.length? 0.018:0)]];
        if(tight){
          foot.splice(2,3,[r,B+.048,'dark']);
          if(poles.length>2&&w<=4.1)foot.splice(1,1);
          if(poles.length>3&&w<=4.1)foot.splice(2,1);
        }
        turn(foot,p[0],p[2]);
      }
      record(B,-b+.008,b-.008);supplied(-b+.008,b-.008);
    }
    function roundTable(){
      const y=sorted.length&&sorted[0][2]<h-.04?sorted[0][2]:h*.59;
      const levels2=sorted.length>1?sorted.slice(1).map(t=>t[2]):y<h-.040?[h]:[];
      const r=a*.55, core=r*.72;
      let P=[[a*.87,0,'dark'],[a*.87,y*.145,'metal'],[a*.97,y*.145,'wood'],
        [a,y-.025,'metal'],
        [a,y-.006,'stone',blend(1,.12)],[a-.006,y,'stone',blend(.05,1)]];
      record(y,-a+.006,a-.006);
      for(let i=0;i<levels2.length;i++){
        const H=levels2[i],B=i?levels2[i-1]:y,R=r/(1+i*.36),C=core/(1+i*.36);
        P.push([C,B,'wood'],[C,H-.036,'metal'],[R,H-.023,'metal',blend(1,-.12)],
          [R,H-.006,'stone',blend(1,.13)],[R-.006,H,'stone',blend(.08,1)]);
        record(H,-R+.006,R-.006);
      }
      P.push([0,levels2.length?levels2[levels2.length-1]:y]);turn(P);
      supplied(t=>t[2]===y?[-a+.006,a-.006]:[-r+.006,r-.006]);
    }
    function checkout(){
      const work=sorted.filter(t=>t[2]<h-.036);
      const Y=work.length&&work[work.length-1][2]>.58*h?work[work.length-1][2]:h*.873;
      const storage=work.filter(q=>q[2]<Y-.124);
      const B=storage.length?max(.014,storage[0][2]-.035):h*.102;
      const M=storage.length>1?storage[1][2]:max(B+.065,h*.295);
      const Q=max(M+.065,min(h*.565,Y-.11)),lip=b-min(.14,d*.24),I=b-.028;
      const p=[[b-.085,0,'dark'],[b-.085,B*.72,'metal'],[b-.085,B,'dark'],
        [I,B,'wood'],[I,Y-.056,'metal'],[I,Y-.044,'dark'],[I,Y-.026,'light'],
        [b-.009,Y-.026,'metal'],[b-.009,h-.026,'metal'],[b,h-.026,'stone'],
        [b,h-.007,'stone',blend(1,.12)],[b-.007,h,'stone',blend(.09,1)],
        [lip+.006,h,'stone',blend(-.14,1)],[lip,h-.006,'stone',blend(-1,.13)],
        [lip,h-.026,'metal'],[lip+.006,h-.026,'paint'],[lip+.006,Y,'stone'],
        [-b+.005,Y,'stone',blend(-.15,1)],[-b,Y-.005,'stone',blend(-1,.12)],
        [-b,Y-.024,'dark'],[-I,Y-.024,'dark'],[-I,Y-.044,'drawer'],
        [-I,Q+.024,'metal'],[-I,Q,'paint'],[b-.12,Q,'dark'],[b-.12,M,'wood'],
        [-I,M,'metal'],[-I,M-.022,'wood'],[b-.12,M-.022,'dark'],[b-.12,B+.035,'wood'],
        [-I,B+.035,'metal'],[-I,B,'dark'],[-b+.085,B,'dark'],[-b+.085,0]];
      const l=L+(first? 0.026:0),r=U-(last? 0.026:0), x=bays(4,l,r);
      sweep(p,x,null);
      for(let sign of [-1,1])if(sign<0?first:last){
        const u=sign<0?l:r, outer=[...p.slice(0,21),[-I,Y-.044,'wood'],[-I,B,'dark'],...p.slice(-2)];
        sweep(outer,sign<0?[L,l]:[r,U],'wood',[sign<0,sign>0]);
        for(let [low,high] of [[B+.035,M-.022],[M,Q]]){
          const P=(v,y)=>point(u,v,y,0,0,-sign);
          const s=sign>0?-I:b-.12,t=sign>0?b-.12:-I;
          face('paint',P(s,low),P(t,low),P(t,high),P(s,high));
        }
      }
      record(B+.035,-I,b-.12);record(M,-I,b-.12);record(Y,-b+.005,lip);record(h,lip+.006,b-.007);
      supplied(t=>t[2]>=h-.036?[lip+.006,b-.007]:t[2]===Y?[-b+.005,lip]:[-I,b-.12]);
    }
    function beauty(){
      const y=sorted.length&&sorted[0][2]<h-.14?sorted[0][2]:h*.682, rise=min(.127,(h-y)*.30), S=.052;
      const D=b*.62, core=.036,t=.025;
      // Tester slope behind the level product ledge, freestanding illuminated spine.
      const rows=[[b-.095,0,'dark'],[b-.095,.065,'metal'],[b-.095,.087,'dark'],
        [b-.034,.087,'drawer'],[b-.034,y-.061,'metal'],[b-.034,y-.051,'dark'],
        [b-.034,y-t,'light'],[b,y-t,'metal'],[b,y-.007,'stone',blend(1,.16)],
        [b-.007,y,'stone',blend(.12,1)],[D+.023,y,'metal'],[D+.023,y+.026,'metal'],
        [D+.010,y+.026,'metal'],[D+.010,y+.008,'paint'],[S,y+rise,'metal'],
        [S,y+rise+.016,'stone'],[core,y+rise+.016,'paint'],[core,h-.102,'light'],
        [core,h-.036,'metal'],[S,h-.036,'metal'],[S,h-.01,'stone',blend(1,.12)],
        [S-.01,h,null,blend(.15,1)]];
      if(tight){
        const r=[0,2,3,6,7,9,10,12,13,14,16,17,18,21].map(i=>rows[i]);
        r[0][2]='dark';r[3][2]='light';r[7][2]='metal';r[12][2]='metal';
        sweep(pair(r,'stone'),doors(3),'paint');
      }else sweep(pair(rows,'stone'),doors(3),'paint');
      record(y,-b+.007,-D-.023);record(y,D+.023,b-.007);
      for(const [l,r,z] of sorted.slice(1))if(z>y+rise+.05&&z<h-.102){
        board(l,r,z,core,D,'paint');board(l,r,z,-D,-core,'paint');
      }
      supplied(z=>z[2]===y?[D+.023,b-.007]:[core,D-.003]);
    }
    function island(wine){
      const ys=sorted.length?sorted.map(e=>e[2]):(wine?[.154,.443,.732,1.021]:[.162,.496,.832,h]);
      if(!sorted.length)for(let j=0;j<ys.length;j++)if(wine||j!==ys.length-1)ys[j]*=h/(wine?1.4:1.2);
      const S=wine? 0.042:.026, v=b-.019, Y=ys[0], pl=min(.078,Y*.51);
      const P=[[b-.082,0,'dark'],[b-.082,pl,'dark'],[b-.021,pl,'wood'],
        [b-.021,Y-.023,'metal'],[b,Y-.023,'metal'],[b,Y-.005,'wood',blend(1,.10)],
        [b-.005,Y,'wood',blend(.15,1)],[S,Y,'paint']];
      if(tight&&wine)P.splice(1,5,[b-.068,pl,'wood'],[b,Y-.023,'metal']);
      const lastY=ys[ys.length-1];
      const extra=[];
      function register(yy,D){
        record(yy,-D,-S);record(yy,S,D);
      }
      register(Y,b-.005);
      for(let j=1;j<ys.length;j++){
        const y=ys[j], high=y>=h-.001, D=high?b:v;
        let rise=wine&&!high?min((y-ys[j-1])*.30,(h-y)*.40,(D-S)*.21):0;
        if(high){
          P.push([S,h-.023,'light'],[D,h-.023,'metal'],[D,h-.005,'wood',blend(1,.17)],
            [D-.005,h,null,blend(.12,1)]);
          record(y,-D+.005,D-.005);
        }else{
          let rows=[[S,y+rise-.022,'wood'],[D,y-.022,'metal']];
          if(wine)rows.push([D,y+.034,'metal'],[D-.014,y+.034,'wood'],[D-.014,y,'wood']);
          else rows.push([D,y-.003,'wood',blend(1,.23)],[D-.003,y,'wood',blend(.14,1)]);
          rows.push([S,y+rise,'paint']);
          if(wine&&tight)rows.splice(2,2,[D-.004,y+.029,'metal']);
          const unit=sorted[j];
          if(unit&&(unit[0]>L+EPS||unit[1]<U-EPS)){
            rows[rows.length-1][2]=null;extra.push([unit,rows]);
          }else P.push(...rows);
          register(y,D-.015);
        }
      }
      if(lastY<h-.001){
        const e=min(.079,(h-lastY)*.30);
        if(wine&&tight)P.push([S,h-.044,'light'],[S,h]);
        else P.push([S,h-e,'light'],[S,h-e*.45,'metal'],[S+.012,h-e*.45,'wood'],[S+.012,h]);
      }
      sweep(pair(P,'wood'),grid(),'wood');
      for(let [[l,r],row] of extra){
        const X=grid(l,r);sweep(row,X,'wood',endFor(l,r));
        const other=row.slice().reverse().map((z,j)=>[-z[0],z[1],j<row.length-1?row[row.length-2-j][2]:null,
          z[3]?[-z[3][0],z[3][1]]:null]);
        sweep(other,X,'wood',endFor(l,r));
      }
      supplied(l=>l[2]===h?[-b+.005,b-.005]:[S,l[2]===Y?b-.005:v-.015]);
    }
    function circularRack(){
      const rad=min(.0145,a*.027),r=a-rad,H=h-rad*cos(PI/6),N=count(a,TAU);
      const B=sorted.length&&sorted[0][2]<h*.25?sorted[0][2]:.075;
      const Y=H-rad*cos(PI/6);
      const n=Array.isArray(o.posts)?o.posts.length:Number.isInteger(o.posts)?o.posts:3;
      const ringProfile=[];
      for(let i=0;i<=6;i++){
        const f=TAU*(i%6)/6;
        ringProfile.push([r+rad*cos(f),H+rad*sin(f),n&&i===4?null:'metal',[cos(f),sin(f)]]);
      }
      turn(ringProfile,0,0,N);
      turn([[a-.036,0,'dark'],[a-.036,.024,'metal'],[a,B]],0,0,N);
      const at=(R,t)=>[R*sin(t),0,R*cos(t)];
      for(let j=0;j<n;j++){
        const start=Math.round(N*((j-.5)/n+.5)),end=Math.round(N*((j+.5)/n+.5));
        const arc=span(start,end,end-start).map(i=>TAU*(i%N)/N);
        const t=TAU*Math.round((start+end)*.5)/N, c=at(r,t);
        const rim=arc.map(q=>at(a,q)).concat([[0,0,0]]);
        collar(rim,c,.011,B,1,'wood',6);
        const tube=arc.map(q=>at(r+rad*.5,q)).concat(arc.slice().reverse().map(q=>at(r-rad*.5,q)));
        collar(tube,c,.004,Y,-1,'metal',6);
        turn([[.011,B,'metal'],[.011,Y-.018,'metal'],[.004,Y]],c[0],c[2],6);
      }
      if(!n)turn([[a,B,'wood'],[0,B]],0,0,N);
      record(B,-a,a);supplied(-a,a);
    }
    function cylinder(tower){
      const ys=sorted.length&&sorted[0][2]<h-.035?sorted.map(z=>z[2]):tower?[h*.167,h*.423,h*.679]:[h*.575];
      const y=ys[0],p=a-.012,top=h-.012,g=.022;
      const base=tower?
        [[a-.065,0,'dark'],[a-.065,.057,'metal'],[a-.019,.071,'wood'],[a-.019,y-.020,'metal']]:
        [[a*.76,0,'dark'],[a*.76,.076,'metal'],[a*.85,.092,'wood'],
         [a*.89,y-.087,'metal'],[a*.89,y-.068,'dark'],[a*.89,y-.036,'stone'],
         [a-.007,y-.029,'metal']];
      base.push([a,y,'glass',blend(1,0)],[a,h-g,'metal'],[a-.004,h,'glass',blend(.6,.8)],[0,h]);
      turn(base);
      // The underside of the lid and inner wall form one shell, interrupted
      // at each fitted glass shelf. The two edges never share a triangle.
      const inner=[[0,top,'glass'],[p-.018,top,'light'],[p,top,'glass']];
      for(let i=ys.length-1;i>=1;i--){
        const z=ys[i];if(z>=top-EPS)continue;
        inner.push([p,z,'glass'],[0,z,null],[0,z-.018,'glass'],[p,z-.018,'glass']);
      }
      inner.push([p,y,tower?'glass':'light']);
      if(!tower)inner.push([p-.018,y,'paint'],[p-.024,y,'stone']);
      inner.push([0,y]);turn(inner);
      if(tower)turn([[0,y-.018,'glass'],[p,y-.018,'light'],[p-.015,y-.029,'paint'],[0,y-.029]]);
      ys.forEach(z=>record(z,-p+.024,p-.024));supplied(-p+.024,p-.024);
    }
    function podium(){
      const y=sorted.length?sorted[0][2]:h;
      const p=[[a-.099,0,'dark'],[a-.099,y*.20,'light'],[a-.032,y*.20,'wood'],
        [a-.032,y-.067,'metal'],[a-.032,y-.048,'dark'],[a-.032,y-.028,'stone'],
        [a,y-.024,'stone',blend(1,-.1)],[a,y-.009,'stone',blend(1,.1)],
        [a-.009,y,'stone',blend(.12,1)],[0,y]];
      turn(p);record(y,-a+.009,a-.009);supplied(-a+.009,a-.009);
    }
    function donut(){
      const y=sorted.length&&sorted[0][2]<h-.05?sorted[0][2]:h*.79,s=b-.128;
      // 0.9 m clear chord at the smallest (staff side) radius.
      const P=[[b-.078,0,'dark'],[b-.078,.102,'metal'],[b-.028,.119,'paint'],
        [b-.028,y-.053,'light'],[b,y-.031,'stone'],[b,y-.010,'stone',blend(1,.12)],
        [b-.009,y,'stone',blend(.12,1)],[s,y,'metal'],[s,h-.035,'light'],
        [s,h,'metal',blend(.62,.78)],[s-.028,h,'metal',blend(-.62,.78)],
        [s-.028,y,'stone'],[-b+.006,y,'stone',blend(-.14,1)],[-b,y-.007,'metal',blend(-1,.22)],
        [-b,y-.026,'dark'],[-b+.036,y-.045,'wood'],[-b+.036,.108,'metal'],
        [-b+.083,.101,'dark'],[-b+.083,0]];
      // Staff-side radial doors. Select a whole number of bays so the fine
      // seams never drive the tessellation beyond the counter budget.
      let group=bays(7);
      for(let n=8;n<=12;n++){
        const trial=bays(n);
        if(trial.length+n*.55<group.length+((U-L)/group.pitch)*.55)group=trial;
      }
      P[15][2]='door';
      P.splice(14,1);P.splice(5,1);P.splice(1,1);
      if((P.length-1)*2*(group.length-1)+16*(U-L)/group.pitch+34>2500){
        P.splice(2,1);
      }
      sweep(P,group,'paint');
      record(y,-b+.006,s-.028);record(y,s,b-.009);
      supplied(-b+.006,s-.028);
    }
    function windowDeck(){
      const y=sorted.length?sorted[0][2]:h;
      const P=[[b-.065,0,'dark'],[b-.065,y*.20,'metal'],[b-.065,y*.24,'light'],
        [b-.017,y*.24,'wood'],[b-.017,y-.102,'metal'],[b-.017,y-.091,'wood'],
        [b-.017,y-.067,'dark'],[b-.017,y-.047,'light'],[b-.017,y-.026,'dark'],
        [b,y-.026,'metal'],[b,y-.018,'stone'],[b,y-.007,'stone',blend(1,.13)],
        [b-.007,y,null,blend(.12,1)]];
      sweep(pair(P,'stone'),grid(),'stone');
      record(y,-b+.007,b-.007);supplied(-b+.007,b-.007);
    }
    function wall(crescent){
      const hanging=!crescent&&!!o.rails&&(!Array.isArray(o.rails)||o.rails.length>0);
      const ys=sorted.length&&sorted[0][2]<h-.037?sorted.map(z=>z[2]):(crescent?[.14,.421,.70,1]:
        hanging?[.154,.836]:[.154,.298,.442,.586,.73,.874]).map(x=>x*h);
      const y=ys[0], v=-b+.034,V=b-.021;
      const end=ys[ys.length-1]>=h-.0001;
      let l=L+(first&&!crescent? 0.023:0),r=U-(last&&!crescent? 0.023:0);
      const rows=[[b-.068,0,'dark'],[b-.068,y*.28,'dark'],[V,y*.28,crescent?'wood':'drawer'],
        [V,y-.025,'dark'],[b,y-.025,'metal'],[b,y-.004,'wood',blend(1,.1)],
        [b-.004,y,'wood',blend(.1,1)]];
      const crown=[[b,h-.037,'metal'],[b,h-.006,'wood',blend(1,.18)],
        [b-.006,h,'wood',blend(.16,1)],[-b,h,'wood'],[-b,0]];
      const cut=[], extra=[];
      const p=rows.slice();p.push([v,y,'paint']);
      let prev=y;
      record(y,v,b-.004);
      for(let i=1;i<ys.length;i++){
        const z=ys[i];if(z>=h-.0001)break;
        const span=sorted[i];
        if(span&&(span[0]>l+EPS||span[1]<r-EPS)){
          extra.push([max(l,span[0]),min(r,span[1]),z]);continue;
        }
        cut.push([prev,z-.022]);
        p.push([v,z-.022,'wood'],[V,z-.022,'metal'],
          [V,z-.004,'wood',blend(1,.15)],[V-.004,z,'wood',blend(.08,1)],[v,z,'paint']);
        prev=z;record(z,v,V-.004);
      }
      cut.push([prev,h-.037]);
      p.push([v,h-.037,'wood'],[V-.062,h-.037,'light'],[V-.026,h-.037,'wood'],...crown);
      const x=crescent?grid():bays(2,l,r);
      sweep(p,x,crescent?'wood':null);
      if(!crescent){
        const rods=hanging?railList(h*.735,l,r):[];
        for(let j=0;j<2;j++)if(j?last:first){
          const u=j?r:l,sg=j?1:-1, side=j?[r,U]:[L,l];
          const cap=[...rows,[V,y,'metal'],[V,h-.037,'wood'],...crown];
          // Exposed end panel. Inner faces exist only between shelf surfaces.
          cap[2]=[V,y*.28,'wood'];
          sweep(cap,side,'wood',j?[false,true]:[true,false]);
          for(let [y0,y1] of cut){
            const pt=(depth,Y)=>point(u,depth,Y,0,0,-sg);
            const hits=rods.filter(bar=>(j?bar[1]>=r-EPS:bar[0]<=l+EPS)&&
              bar[2]>y0+.016&&bar[2]<y1-.016&&bar[3]>v+.016&&bar[3]<V-.016).sort((a,b)=>a[2]-b[2]);
            if(!hits.length){
              const s=j?v:V,t=j?V:v;
              face('wood',pt(s,y0),pt(t,y0),pt(t,y1),pt(s,y1));
            }
            hits.forEach((bar,i)=>{
              const lo=i?(bar[2]+hits[i-1][2])*.5:y0,hi=i+1<hits.length?(bar[2]+hits[i+1][2])*.5:y1;
              const poly=[[v,lo],[V,lo]];
              for(let n=9;n>=-1;n--){
                const f=TAU*(n+.5)/10;
                poly.push([bar[3]+.016*cos(f),bar[2]+.016*sin(f)]);
              }
              poly.push([V,lo],[V,hi],[v,hi]);
              const q=poly.map(z=>pt(z[0],z[1]));
              for(const [a,b,c] of capTriangles(poly))face('wood',q[a],q[j?b:c],q[j?c:b]);
            });
            if(y0>y+EPS){
              const A=pt(V-.004,y0),B=pt(V,y0-.004),C=pt(V,y0);
              face('wood',A,j?B:C,j?C:B);
            }
          }
        }
        if(hanging){
          for(let [a,c,Y,v0] of rods){
            const A=max(l,a),B=min(r,c);
            rail(A,B,v0,Y,.016,10,[A>l+EPS,B<r-EPS]);
          }
        }
      }
      for(let [a,c,Y] of extra)board(a,c,Y,v,V);
      if(end)record(h,-b,b-.006);
      supplied(t=>t[2]===h?[-b,b-.006]:[v,t[2]===y?b-.004:V-.004]);
    }
    switch(id){
      case 1:case 2:table(id===2);break;
      case 3:case 4:vitrine(id===4);break;
      case 5:beauty();break;
      case 6:case 7:island(id===7);break;
      case 8:hanger();break;
      case 9:circularRack();break;
      case 10:case 11:cylinder(id===11);break;
      case 12:roundTable();break;
      case 13:podium();break;
      case 14:donut();break;
      case 15:checkout();break;
      case 16:case 18:wall(id===16);break;
      case 17:windowDeck();break;
    }
    const parts=[];
    for(const key of materials)if(buffers[key]){
      const {mat,position,normal,uv,index,color}=buffers[key];
      const Index=position.length>196605?Uint32Array:Uint16Array;
      parts.push({mat,position:new Float32Array(position),normal:new Float32Array(normal),
        uv:new Float32Array(uv),index:new Index(index),color:new Float32Array(color)});
    }
    return {parts,shelves,tri};
  }
  root.Curve26=Object.freeze({list,build});
})(window);
