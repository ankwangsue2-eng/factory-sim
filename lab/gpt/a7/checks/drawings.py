"""Build ten comparison maps from the unmodified R7 game records (Python 3)."""
import json
from math import atan2, degrees
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent/'levels'
CROPS = json.loads((ROOT/'plan-crops.json').read_text('utf8'))
# Offset measured by matching the IAB cutouts to each full-size 1080 px source.
SHIFT = {'B4': {'north','west','south'}, 'B3': {'north','east','ramp'}}
BAY = {'':'#536868','전기차':'#297b63','임산부':'#b76580','경차':'#937847','장애인':'#3677ac'}
ROOM = {'mech':'#96a8b5','staff':'#afbfc4','lobby':'#eedab8','hall':'#fae7bb',
        'stair':'#556a7c','wc':'#acd4d6','ev':'#56687a','shaft':'#7d8c96',
        'vest':'#bbc7cb','esc':'#929fa9'}
DOOR = {'auto':'#038f9a','staff':'#81553d','wc':'#168787','fire':'#b44631','ev':'#c6994b'}
# Fitted to column centres in the 1080-pixel IAB originals, metres to pixels.
K=6.993

def draw(f, area, plan, w,m,s):
    u,v=CROPS[area]
    x0 = 242.5+(u-100*(area in SHIFT[f])+13.39)/K
    z0 = -91.9+(v-355.77)/K
    x1,z1=x0+496/K,z0+352/K
    out=[]
    add=out.append
    add(f'<svg xmlns="http://www.w3.org/2000/svg" width="496" height="352" viewBox="{x0} {z0} {496/K} {352/K}" font-family="Arial, Malgun Gothic, sans-serif" stroke-linejoin="round">')
    add(f'<title>{f} · {area} · R7 구현 자료로 그린 대조용 평면도</title>')
    add('<defs><pattern id="stripes" width=".8" height=".8" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width=".8" height=".8" fill="#383b3c"/><rect width=".4" height=".8" fill="#f6c758"/></pattern></defs>')
    def visible(r):
        x,z=zip(*(a[:2] for a in r))
        return max(x)>=x0-3 and min(x)<=x1+3 and max(z)>=z0-3 and min(z)<=z1+3
    def path(r):
        return 'M'+' '.join(f'{x:.3f},{z:.3f}' for x,z,*_ in r)
    def poly(g,c,b='none',t=.12):
        for rings in g:
            if rings and visible(rings[0]):
                d=''.join(path(r)+'Z' for r in rings if r)
                add(f'<path d="{d}" fill-rule="evenodd" fill="{c}" stroke="{b}" stroke-width="{t}"/>')
    def line(x,z,a,b,L,t,c):
        if visible([(x-a*L/2,z-b*L/2),(x+a*L/2,z+b*L/2)]):
            add(f'<path d="M{x-a*L/2:.3f},{z-b*L/2:.3f} l{a*L:.3f},{b*L:.3f}" stroke="{c}" stroke-width="{t}"/>')
    def txt(t,x,z,h,c,rot=0):
        if visible([(x,z)]):
            add(f'<text transform="translate({x:.3f} {z:.3f}) rotate({rot:.2f})" fill="{c}" font-size="{h:.2f}" font-weight="600" text-anchor="middle" y="{.34*h:.3f}">{escape(t)}</text>')
    def arrow(x,z,a,b,c,scale=1):
        if visible([(x,z)]):
            add(f'<path transform="translate({x:.2f} {z:.2f}) rotate({degrees(atan2(b,a)):.2f}) scale({scale})" fill="{c}" d="M-1.65,-.26 H.23 V-.87 L1.68,0 .23,.87 V.26 H-1.65Z"/>')
    p=plan['park']
    add(f'<rect x="{x0}" y="{z0}" width="{496/K}" height="{352/K}" fill="#dfe4e5"/>')
    poly(plan['plate'],'#67737b')
    poly(p['floor'],'#425356')
    poly(p['bandLanes'],'#435458')
    poly(p['islands'],'#768587','#bac3bd')
    for ramp in p['rampList']:
        col='#f48b6b' if ramp['way']=='up' else '#75c1f8'
        poly([p['ramps'][ramp['id']]],'#536069','#b1c0c4',.2)
        pts=ramp['pts']
        if visible(pts):
            add(f'<path d="{path(pts)}" fill="none" stroke="{col}" stroke-width=".24" stroke-dasharray="1.8 .72"/>')
            for i in range(3,len(pts),7):
                x,z,_=pts[i]
                arrow(x,z,x-pts[i-1][0],z-pts[i-1][1],col)
    for room in plan['rooms']:
        k=room['c']
        if k in ROOM: poly(room['p'],ROOM[k])
    for core in plan['cores']:
        for r in core['parts']:
            k=r['k']
            poly(r['p'],ROOM.get(k,'#b2bcbf'))
            pts=r['p'][0][0]
            if not visible(pts): continue
            X,Z=zip(*pts)
            x,z=(min(X)+max(X))/2,(min(Z)+max(Z))/2
            a,b=max(X)-min(X),max(Z)-min(Z)
            if k in ('stair','esc'):
                for j in range(1,14):
                    off=j/14-.5
                    if a>b: line(x+off*a,z,0,1,b*.84,.078,'#aec0ca')
                    else: line(x,z+off*b,1,0,a*.84,.078,'#aec0ca')
            elif k=='ev':
                for d in (1,-1): line(x,z,a*.77,b*.77*d,1,.085,'#b7cad3')
            elif k=='wc':
                txt(r['n'],x,z,min(.92,a/6),'#30515c')
    poly(p['moto'],'#536868','#c9d3cf',.085)
    assert len(m['stalls']) == len(p['stalls'])
    for rec,bay in zip(m['stalls'],p['stalls']):
        x,z=rec['c']
        assert all(abs(sum(axis)/len(axis)-c)<.01 for c,axis in zip((x,z),zip(*bay['p'][0])))
        if not visible([(x,z)]): continue
        a,b=rec['face']
        poly([bay['p']],BAY[rec['type']],'#dae4dc',.125)
        shift=1.22 if rec['type'] else 0
        txt(rec['num'],x+shift*a,z+shift*b,.78,'#fffdf3',-90 if b else 0)
    for d in m['zebras']:
        n=max(2,int(d['L']/.9))
        for i in range(n):
            offset=d['L']*((i+.5)/n-.5)
            line(d['x']+d['ux']*offset,d['z']+d['uz']*offset,d['sx'],d['sz'],d['W'],.45,'#f6f6ef')
    for x,z,_,_,a,b,_ in m['arrowLines']: arrow(x,z,a,b,'#f4f3e9')
    for d in m['speedBumps']:
        line(d['x'],d['z'],-d['dz'],d['dx'],d['W'],.8,'url(#stripes)')
    for d in m['noEntry']:
        x,z=d['x'],d['z']
        if visible([(x,z)]):
            add(f'<circle cx="{x}" cy="{z}" r=".91" stroke="#fff8ee" stroke-width=".12" fill="#cd5146"/>')
            line(x,z,-d['uz'],d['ux'],1.24,.34,'white')
    for t in s['labels']:
        if t['kind']!='paint' or '-' in t['t']: continue
        x,z=t['x'],t['z']
        if not visible([(x,z)]): continue
        rot=-degrees(t.get('rot',0))
        if t['t']=='@ev':
            add(f'<path transform="translate({x} {z}) rotate({rot})" fill="#f7ffe6" d="M.1,-.88 L-.56,.13 H-.1 L-.26,.88 .54,-.16 H.05 Z"/>')
        elif t['t']=='@wheel':
            add(f'<g transform="translate({x} {z}) rotate({rot})"><circle cx="-.17" cy="-.7" r=".18" fill="#fff"/><path d="M-.18,-.48 L-.1,.13 H.45 L.72,.68 M-.12,-.2 H.35 M-.27,-.19 A.5,.5 0 1 0 .35,.45" fill="none" stroke="#fff" stroke-width=".14"/></g>')
        else:
            txt(t['t'],x,z,min(.91,t['h']*1.15),'#fff8da',rot)
    for pts in p['cols']:
        poly([[pts]],'#1d303c','#d2dace',.08)
    for off,extra,c in [(.19,.29,'#17253155'),(0,.16,'#2b3941'),(0,0,'#e5e7e2')]:
        for d in w['walls']:
            line(d['cx']+off,d['cz']+off,d['dx'],d['dz'],d['length_m'],d['thick_m']+extra,c)
    for d in w['doors']:
        if d['type']=='open': continue
        x,z=d['x'],d['z']
        a,b=d['dir']
        L=d['width_m']
        line(x,z,a,b,L,.43,DOOR[d['type']])
        if d['type'] in ('auto','ev'): line(x,z,-b,a,.43,.12,'#e6f8fc')
    add('</svg>')
    (ROOT/f'{f}-{area}.svg').write_text('\n'.join(out),'utf8')

if __name__=='__main__':
    for level in ('B4','B3'):
        plan=json.loads((ROOT/(level+'.js')).read_text('utf-8-sig').split(']=',1)[1].strip().rstrip(';'))
        data=[json.loads((ROOT/(level+'_'+k+'.json')).read_text('utf8')) for k in ('walls_doors','floor_marks','signs_objects')]
        for area in CROPS: draw(level,area,plan,*data)
