#!/usr/bin/env python3
"""Fetch real public OSM and DEM sources for the accompanying index.html.
Requires internet access. Run: python fetch_data.py [srtm|cop90]
No synthetic fallback. On success, import namsan_500m_raw.json in index.html.
"""
import json, math, sys, time, urllib.request, urllib.parse
from datetime import datetime, timezone
from pathlib import Path
center=[37.55130,126.98823]; dy=180/(math.pi*6378137); dx=dy/math.cos(math.radians(center[0])); N=21
mode=sys.argv[1] if len(sys.argv)>1 else 'srtm'
if mode not in ('srtm','cop90'): raise SystemExit('choose srtm or cop90')
def iso(): return datetime.now(timezone.utc).isoformat()
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Namsan500m-research/1.0','Accept':'application/json'})
    with urllib.request.urlopen(req,timeout=40) as r: return json.load(r)
start=time.monotonic(); bbox=','.join(map(str,[center[0]-250*dy,center[1]-250*dx,center[0]+250*dy,center[1]+250*dx]));q=f'[out:json][timeout:25];(way[highway]({bbox});way[building]({bbox});way["building:part"]({bbox});relation[building]({bbox});relation["building:part"]({bbox}););out geom;'
osm=None; errors=[]
for host in ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']:
    try:
        data=get(host+'?'+urllib.parse.urlencode({'data':q}));assert data.get('elements') and not data.get('remark'),'empty or incomplete OSM';osm={'data':data,'url':host,'query':q,'fetchedAt':iso()};break
    except Exception as e: errors.append(str(e))
if osm is None: raise SystemExit('OSM failed: '+' / '.join(errors))
pts=[(center[0]+(250-j*25)*dy,center[1]+(-250+i*25)*dx) for j in range(N) for i in range(N)];heights=[];raw=[];urls=[]
for i in range(0,len(pts),90):
    p=pts[i:i+90]
    if mode=='srtm':
        url='https://api.opentopodata.org/v1/srtm30m?'+urllib.parse.urlencode({'locations':'|'.join(f'{a:.7f},{b:.7f}' for a,b in p),'interpolation':'bilinear'})
    else:
        url='https://api.open-meteo.com/v1/elevation?'+urllib.parse.urlencode({'latitude':','.join(f'{a:.7f}' for a,b in p),'longitude':','.join(f'{b:.7f}' for a,b in p)})
    print('DEM',i,'/',len(pts),flush=True);r=get(url);z=[v['elevation'] for v in r['results']] if mode=='srtm' else r['elevation']
    if len(z)!=len(p) or not all(isinstance(v,(int,float)) and math.isfinite(v) for v in z): raise SystemExit('DEM missing values; no output written')
    heights.extend(z);raw.append(r);urls.append(url)
    if mode=='srtm' and i+90<len(pts): time.sleep(1.1)
dem={'mode':mode,'source':'NASA SRTM 30m / OpenTopoData' if mode=='srtm' else 'Copernicus GLO-90 / Open-Meteo','heights':heights,'raw':raw,'urls':urls,'fetchedAt':iso()};b={'version':1,'center':center,'grid':N,'osm':osm,'dem':dem,'elapsedSeconds':round(time.monotonic()-start,2)};out=Path(__file__).with_name('namsan_500m_raw.json');out.write_text(json.dumps(b,ensure_ascii=False),encoding='utf-8');print(out)
