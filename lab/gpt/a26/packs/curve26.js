/*
 * Curve26 | Display furniture | metres, right-handed, customer at +Z.
 * Plain script. No scene, dependencies, I/O, animation or camera state.
 * Curve26.build(3,{tone:0}) or Curve26.build(Curve26.list[2], opt).
 * IDs are 1-based. 'levels' comprises [left U, right U, finished Y] in metres.
 * Use signed U around 0. [0,w,y] is also accepted as a full-width span.
 * shelves: y = requested elevation, top = finished upper surface, v0/v1 = usable
 * depth limits. For circular shelves these are signed centreline extents.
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
  const ids=[1,3,8,12,15];
  const list=Object.freeze(ids.map(i=>names[i-1]));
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
  function clamp(x,l,r){return min(r,max(l,x));}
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
        if(p.some(t=>t!==i&&t!==k&&t!==l&&diff(a,b,path[t])>=-1e-11&&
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
    let id=typeof kind==='string'&&names.includes(kind)?names.indexOf(kind)+1:Number(kind);
    if(!ids.includes(id))throw new RangeError('Curve26: unknown kind '+kind);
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
        const key=v.join(',');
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
    const sorted=levels.slice().sort((x,z)=>x[2]-z[2]);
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
        x.push(...grid(p,q).slice(1));
      }
      x.pitch=pitch;x.start=l;return x;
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
            const tab=x.pitch&&abs(t-Math.floor(t)-.5)<=(u-l)/x.pitch*.5+1e-7&&
              t-Math.floor(t)>=.5-1e-7&&m!=='panel';
            if(gap)face('dark',p,pp,qq,q);
            else door(sg>0?l:u,sg>0?u:l,c[0],min(c[1],e[1]),max(c[1],e[1]),sg,
              m==='drawer'?'paint':'wood',Math.floor(t)%2?.89:1,tab);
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
    function platform(y,D,x,body='door',top='stone'){
      let p=min(.082,y*.20),t=min(.024,y*.12),e=min(.006,t*.28),s=min(D*.19,.066);
      const profile=[
        [D-s,0,'dark'],[D-s,p*.70,'metal'],[D-s,p,'dark'],
        [D-.027,p,body],[D-.027,y-t-.028,'metal'],[D-.027,y-t-.017,'dark'],
        [D-.027,y-t,'dark'],[D,y-t,'metal'],[D,y-e,top,blend(1,.12)],
        [D-e,y,null,blend(.10,1)]];
      sweep(pair(profile,top),x,'wood');
    }
    function table(two){
      let y=two?h*.63:h;
      if(levels.length)y=sorted[0][2];
      platform(y,b,bays(max(2,Math.round(w/.72))));
      record(y,-b+.006,b-.006);
      let more=sorted.length?sorted.slice(1):two?[[L+.12,U-.12,h]]:[];
      more.forEach(([l,r,t],i)=>{
        let D=b*max(.26,.57-i*.13);
        const z=i?more[i-1][2]:y;
        if(t-z<.025)return;
        const e=min(.14,(r-l)/8);
        sweep(pair([[D*.70,z,'wood'],[D*.70,t-.044,'metal'],[D*.70,t-.022]],null),
          grid(l+e,r-e),'wood',[true,true]);
        board(l,r,t,-D,D,'stone');
        record(t,-D+.003,D-.003);
      });
      supplied(z=>z[2]===y?[-b+.006,b-.006]:[-b*.57+.003,b*.57-.003]);
    }
    function vitrine(low){
      const y=sorted.length?sorted[0][2]:h*(low?.55:.61);
      const x=bays(max(2,Math.round(w/(low?.73:.85))));
      const p=b-.014,c=b-.024,lip=min(.028,(h-y)*.22), z=h-.012;
      const base=[[b-.095,0,'dark'],[b-.095,y*.12,'metal'],[b-.095,y*.145,'dark'],
        [b-.033,y*.145,low?'drawer':'door'],[b-.033,y-.049,'dark'],
        [b-.033,y-.027,'dark'],[b,y-.027,'metal'],[b,y-.005,'stone',blend(1,.12)],
        [b-.005,y,'stone',blend(.15,1)],[p,y,null],[c,y,'paint']];
      sweep(pair(base,'paint'),x,'wood');
      if(h-y>.040){
        // Continuous 10 mm sides and a 12 mm glass canopy with a lit inner reveal.
        const pth=[[p,y,'metal'],[p,y+.013,'glass'],[p,h-lip,'metal'],
          [p,h-.003,'metal',blend(1,.18)],[p-.003,h,'metal',blend(.2,1)],
          [p-.029,h,'glass'],[-p+.029,h,'metal'],[-p+.003,h,'metal',blend(-.2,1)],
          [-p,h-.003,'metal',blend(-1,.18)],[-p,h-lip,'glass'],[-p,y+.013,'metal'],
          [-p,y,null],[-c,y,'metal'],[-c,y+.013,'glass'],[-c,h-lip,'light'],
          [-c,z,'light'],[-c+.014,z,'glass'],[c-.014,z,'light'],[c,z,'light'],
          [c,h-lip,'glass'],[c,y+.013,'metal'],[c,y]];
        const l=L+(first?.013:0),r=U-(last?.013:0);
        const g=grid(l,r);
        sweep(pth,g,'metal',[false,false]);
        // End lights and glass cheeks meet the arch at a common radial section.
        for(let t=0;t<2;t++)if(t?last:first){
          const j=t?r:l,edge=t?U:L,sg=t?1:-1;
          const xx=t?[j,edge]:[edge,j];
          sweep([[p,y,'metal'],[p,h-.003,'metal',blend(1,.18)],[p-.003,h,'metal',blend(.2,1)],
            [-p+.003,h,'metal',blend(-.2,1)],[-p,h-.003,'metal',blend(-1,.18)],[-p,y]],xx,null);
          function pane(u,D,y1,y2,side,m){
            const v=(x,y)=>point(u,x,y,0,0,side);
            const s=side*D;face(m,v(s,y1),v(-s,y1),v(-s,y2),v(s,y2));
          }
          pane(edge,p,y,y+.013,sg,'metal');
          pane(edge,p,y+.013,h-lip,sg,'glass');pane(edge,p,h-lip,h,sg,'metal');
          pane(j,c,y,z,-sg,'glass');
        }
      }
      record(y,-c+.004,c-.004);
      for(const [l,r,t] of sorted.slice(1))if(t<z-.005&&t>y+.021)
        board(max(l,L+.018),min(r,U-.018),t,-c+.015,c-.015,'glass',.018);
      supplied(-c+.004,c-.004);
    }
    function rail(l,r,v,y,radius=.018,n=10){
      const poly=[];
      for(let i=0;i<n;i++){
        let f=TAU*(i+.5)/n;
        poly.push([v+radius*cos(f),y+radius*sin(f),'metal',[cos(f),sin(f)]]);
      }
      sweep(poly,grid(l,r),'metal',endFor(l,r));
    }
    function postList(l,r){
      if(Array.isArray(o.posts))return o.posts.map(p=>Array.isArray(p)?Number(p[0]):Number(p.u??p.x??p))
        .filter(u=>isFinite(u)&&u>=l&&u<=r);
      let n=Number.isInteger(o.posts)?o.posts:2;
      return n>1?span(l,r,n):n===1?[(l+r)*.5]:[];
    }
    function railList(defaultY,l=L,r=U){
      if(Array.isArray(o.rails))return o.rails.map(t=>Array.isArray(t)?
        [t[0],t[1],t[2],t[3]||0]:[t.left??l,t.right??r,t.y??t,t.v||0]);
      if(o.rails===false||o.rails===0)return [];
      if(Number.isInteger(o.rails)&&o.rails>1)return span(defaultY*.56,defaultY,o.rails).map(y=>[l,r,y,0]);
      return [[l,r,defaultY,0]];
    }
    function hanger(){
      const B=min(.119,h*.10);
      const rows=[[b-.043,0,'dark'],[b-.043,B*.33,'dark'],[b-.008,B*.33,'metal'],
        [b,B*.42,'wood',blend(1,-.04)],[b,B-.008,'wood',blend(1,.15)],
        [b-.008,B,null,blend(.12,1)]];
      sweep(pair(rows,'wood'),grid(),'wood');
      const bars=railList(h-.018), top=bars.length?max(...bars.map(z=>z[2])):h;
      for(const [l,r,y,v] of bars)rail(l,r,v,y);
      for(const u of postList(L+.17,U-.17)){
        const p=point(u,0,0),r=.024;
        turn([[.058,B,'metal'],[.058,B+.016,'metal'],[r+.004,B+.038,'metal'],
          [r+.004,B+.091,'metal'],[r,B+.095,'dark'],[r,top-.069,'metal'],
          [r,top-.042,'metal'],[.016,top-(bars.length?.018:0)]],p[0],p[2],8);
      }
      record(B,-b+.008,b-.008);supplied(-b+.008,b-.008);
    }
    function roundTable(){
      const y=sorted.length?sorted[0][2]:h*.59;
      const levels2=sorted.length?sorted.slice(1).map(t=>t[2]):[h];
      const r=a*.55, core=r*.72;
      let P=[[a*.87,0,'dark'],[a*.87,y*.145,'metal'],[a*.97,y*.145,'wood'],
        [a-.009,y-.025,'metal'],[a,y-.021,'stone',blend(1,-.05)],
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
      const Y=sorted.length?sorted[sorted.length-1][2]:h*.873;
      const B=h*.102,M=h*.295,Q=h*.565,lip=b-min(.14,d*.24),I=b-.028;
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
      const x=bays(4);
      sweep(p,x,'wood');
      record(B+.035,-I,b-.12);record(M,-I,b-.12);record(Y,-b+.005,lip);record(h,lip+.006,b-.007);
      supplied(-b+.005,lip);
    }
    switch(id){
      case 1:table(false);break;
      case 3:vitrine(false);break;
      case 8:hanger();break;
      case 12:roundTable();break;
      case 15:checkout();break;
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
