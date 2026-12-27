"""R19 #4. Filter the verified B1F9 stream at build time, before embedding."""
def paint19(assets):
    import json,struct,gzip,base64,collections
    src=gzip.decompress(base64.b64decode(assets['pack']))
    n=struct.unpack_from('<I',src,4)[0]
    assert src[:4]==b'B1F9'
    head=json.loads(src[8:8+n])
    buf=bytearray(src[(n+11)&~3:])
    mesh,=[m for m in head['meshes'] if m['material']=='paint']
    attr=mesh['attributes']
    def tris(k):
        a=attr[k];start=a['offset']
        return list(struct.iter_unpack('<'+'f'*a['itemSize']*3,buf[start:start+4*a['length']]))
    pos=tris('position')
    def color(c):return tuple(round(v,3)for v in c[:3])
    swatch=list(map(color,tris('color')))
    # Keep the original 3D triangles exactly, including slope, outline and UVs.
    # For the two guest ramps one arrow occupies the centre of the whole road.
    # For staff cars there is one per travel direction, a quarter-width in.
    keep={'IN':(274.75,-85.9),'OUT':(247.95,18.242),'up':(353.,66.125),'down':(349.,69.375)}
    loop=[(292,67.75),(291,50.8),(257.5,59.275),(326.,59.275)]
    omit=set()
    valid=collections.defaultdict(list)
    # dept_food.js, B1 room 13. Survey the actual ring centerline once.
    # offP(simp(hole, .12), 1.8 m pedestrian lane + 3 m cart lane / 2).
    from pathlib import Path
    import math
    segments=json.loads(Path(__file__).with_name('cart19.json').read_text('utf-8'))
    carts=collections.defaultdict(list)
    for i,(rgb,points) in enumerate(zip(swatch,pos)):
        x,y,z=points[:3]
        if rgb in ((.002,.051,.015),(.011,.291,.077)):
            # Each glyph has a two-triangle shaft plus tip, twice with edge.
            for k,(cx,cz) in list(keep.items())+list(enumerate(loop)):
                if abs(x-cx)<1.52 and abs(z-cz)<1.52:
                    valid[k].append(i)
                    break
            else:
                assert y>.1 and (z<-84 or x<249 or x>=335 and z>65)
                omit.add(i)
        # Clip the two white central dashes that intersect the retained glyphs.
        if rgb==(.769,.748,.699) and y>.1:
            for cx,cz in [keep['IN'],keep['OUT']]:
                if min(points[0::3])<cx+1.51 and max(points[0::3])>cx-1.51 and min(points[2::3])<cz+1.51 and max(points[2::3])>cz-1.51:
                    omit.add(i)
        if (rgb==(.347,.223,.021) and abs(y-.0145)<1e-5 or rgb==(.012,.013,.015) and abs(y-.0125)<1e-5):
            for j,(a,b,u,v) in enumerate(segments):
                length=math.hypot(u-a,v-b)
                dx,dz=(u-a)/length,(v-b)/length
                along=(x-a)*dx+(z-b)*dz
                if 0<along<length and abs((x-a)*dz-(z-b)*dx)<.37:
                    carts[j].append(i)
                    break
            else:raise ValueError(('B1 cart is outside the ring',x,z))
    for j,ids in carts.items():
        a,b,u,v=segments[j]
        length=math.hypot(u-a,v-b)
        dx,dz=(u-a)/length,(v-b)/length
        def projection(i):
            x,_,z=pos[i][:3]
            return (x-a)*dx+(z-b)*dz
        # Preserve the complete closest original arrow, never just its tip.
        ids.sort(key=projection)
        groups=[ids[i:i+6]for i in range(0,len(ids),6)]
        best=min(groups,key=lambda g:abs(sum(map(projection,g))/6-length*.5))
        transverse=[(t-a)*dz-(w-b)*dx for i in best for t,w in zip(pos[i][0::3],pos[i][2::3])]
        assert len(best)==6 and abs(max(transverse)+min(transverse))<.001,(j,best)
        omit.update(i for i in ids if i not in best)
    assert len(carts)==14
    for k,indices in valid.items():
        assert len(indices)==6,(k,indices)
        axis=0 if k=='OUT' or k in (2,3) else 2
        center=(keep[k] if k in keep else loop[k])[axis//2]
        q=[v for i in indices for v in pos[i][axis::3]]
        assert abs((min(q)+max(q))/2-center)<.001
    assert len(valid)==8 and len(omit)==76,(len(valid),len(omit))
    # Compact each channel in place. Never touch the material, data textures
    # or standing assets in the rest of the pack. Padding stays aligned.
    for a in attr.values():
        stride=12*a['itemSize']
        assert len(pos)*stride==a['length']*4
        start=a['offset']
        rows=b''.join(buf[start+i*stride:start+(i+1)*stride]for i in range(len(pos))if i not in omit)
        buf[start:start+a['length']*4]=rows+bytes(stride*len(omit))
        a['length']-=3*a['itemSize']*len(omit)
    assert head['stat']['tris']==assets['geomTriangles']
    head['stat']['tris']-=len(omit)
    assets['geomTriangles']=head['stat']['tris']
    header=json.dumps(head,ensure_ascii=False,separators=(',',':')).encode()
    payload=b'B1F9'+struct.pack('<I',len(header))+header+bytes((-len(header))%4)+buf
    assets['pack']=base64.b64encode(gzip.compress(payload,compresslevel=5,mtime=0)).decode('ascii')
