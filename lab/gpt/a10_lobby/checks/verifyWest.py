"""Check the delivered build, rendered evidence and exact user limits."""
import hashlib,json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
def load(name):
    return json.loads((root/'checks'/(name+'.json')).read_text(encoding='utf8'))
def verify():
    subprocess.run([sys.executable,'-B','checks/spec.py'],cwd=root,check=True)
    r=load('render')
    mb=load('phone')
    old=load('a10-legacy')
    px=load('pixels')
    out=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
    assert r['hash']==mb['hash']==old['a10_lobby']['sha256']==out==px['resultSHA256']
    assert r['quality'] and not r['errors'] and not r['qualityErrors']
    assert r['pose']==[275.4,1.45,-36.5,1.08,.9,15] and r['west']['survey']['pass']
    assert all(x['changed']==0 and x['a10']==x['west'] for x in px['shots'])
    assert px['baseline']['data']['pose']=='275.4,1.45,-36.5,1.08,0.9,15'
    def triangles(result):
        return sum(result['counts'][key]['triangles'] for key in ('base','moving'))
    assert triangles(px['baseline'])==204358 and triangles(r)==r['newTotal']
    assert 0<r['newTotal']-triangles(px['baseline'])==r['increase']<=40000
    assert r['west']['totals']['gross']<=40000
    assert len(r['frames'])>=12 and max(v[1] for v in r['frames'])<=244358
    assert mb['mobile'] and not mb['errors'] and mb['maxTexture']<=2048
    assert [v['level'] for v in mb['floors']]==['B5','B4','B5']
    assert all(v['ok'] and not v['errors'] and v['bake'][:2]==[780,1688] for v in mb['floors'])
    for file in [root/r['picture'],*list((root/'photos').glob('*.png'))]:
        header=file.read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and int.from_bytes(header[16:20],'big')==1280 and int.from_bytes(header[20:24],'big')==800
    assert len(list((root/'photos').glob('*.png')))==8
    print('PASS local A10 lobby evidence, render counts, 9 photos and phone smoke')
    print('A10 frozen file checks (separate, pinned to the original release):',old['a10_lobby']['failed'])
if __name__=='__main__':
    verify()
