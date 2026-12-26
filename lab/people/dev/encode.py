"""Pair rendered footage on one clock, with no retiming, interpolation, or version tags."""
import json, subprocess as sp, secrets, sys, csv, hashlib, shutil
from pathlib import Path as P
work=P('.work/encoded');work.mkdir(exist_ok=True,parents=True)
scenes=json.loads(P('dev/shots.json').read_text())
answer=P('qa/정답표.csv')
if not answer.is_file():
    rng=secrets.SystemRandom()
    order=[5]*4+[6]*4
    rng.shuffle(order)
    with answer.open('w',encoding='utf-8-sig',newline='') as h:
        w=csv.writer(h);w.writerow(['장면','장소','A','B','6차'])
        for i,(v,s) in enumerate(zip(order,scenes)):
            w.writerow([i+1,s['name'],str(v)+'차',str(11-v)+'차','A' if v==6 else 'B'])
with answer.open(encoding='utf-8-sig') as f:order=[int(row['A'][0]) for row in csv.DictReader(f)]
meta=[]
for k,(v,s) in enumerate(zip(order,scenes)):
 if len(sys.argv)>1 and str(k+1) not in sys.argv:continue
 inputs=[]; raw=[]; n=s['n']
 for ver in (v,11-v):
    root=P('.work/film')/str(ver)
    assert len(list(root.glob(f'{k}_*.jpg')))==n,(k,ver)
    source=P(f'qa/capture-{k+1}-{ver}.json')
    r=json.loads(source.read_text())
    assert r['camera']==s and not r['console'] and len(r['frames'])==n
    raw.append(r['frames']);inputs+=['-framerate','30','-threads','1','-i',str(root/f'{k}_%04d.jpg')]
    for j,dt in enumerate([-.5,0,.5,1]):
        ix=round((s['at']+dt)*30)-s['start']*30
        assert P(f'review/s{k+1:02d}_{j+1}_v{ver}.jpg').read_bytes()==(root/f'{k}_{ix:04d}.jpg').read_bytes()
 diff=sum(t[0]!=u[0]or t[4]!=u[4] for t,u in zip(*raw))
 assert not diff,(k,diff)
 path=work/f'{k+1:02d}.webm'
 if P(__file__).stat().st_mtime>(path.stat().st_mtime if path.exists() else 0) or any(P(f'qa/capture-{k+1}-{a}.json').stat().st_mtime>path.stat().st_mtime for a in (5,6)):
    sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-filter_complex_threads','2',*inputs,'-filter_complex','[0:v][1:v]hstack=inputs=2,format=yuv420p','-an','-c:v','libvpx-vp9','-deadline','good','-cpu-used','4','-threads','4','-b:v','1100k','-crf','32','-maxrate','1550k','-bufsize','2200k','-row-mt','1','-g','54','-map_metadata','-1',str(path)],check=True)
 probe=json.loads(sp.check_output(['ffprobe','-v','error','-count_frames','-show_entries','stream=nb_read_frames,width,height','-of','json',str(path)]))['streams'][0]
 assert int(probe['nb_read_frames'])==n and probe['width']==800 and probe['height']==600
 meta.append(dict(scene=k+1,frames=n,pairedErrors=diff,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),bytes=path.stat().st_size))
 print(k+1,n,path.stat().st_size,flush=True)
if len(meta)==8:P('qa/paired.json').write_text(json.dumps(meta,indent=1))
