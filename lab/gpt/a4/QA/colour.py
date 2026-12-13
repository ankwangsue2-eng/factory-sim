"""Read only. Compare 13px square image patches at fixed viewport coordinates. Requires Pillow."""
from pathlib import Path
from PIL import Image
import statistics,json
out=Path(__file__).resolve().parent
root=out.parent
report={}
for k,name,coords in [(0,'주차 차로',[(439,445),(357,522),(1050,686),(1016,702),(1168,583)]),(1,'서 로비',[(427,654),(738,278),(694,119),(558,647),(617,184)])]:
    row={'centres':coords,'sidePx':13}
    for i,f in enumerate([f'reference/a2_{k}.jpg',f'before/{k}.png',f'views/{k}.png'],2):
        im=Image.open(root/f).convert('RGB')
        assert im.size==(1280,800)
        def sample(x,y):
            return [im.getpixel((a,b)) for a in range(x-6,x+7) for b in range(y-6,y+7)]
        def median(p):return [int(statistics.median(c)) for c in zip(*p)]
        patches=[sample(x,y) for x,y in coords]
        row['R'+str(i)]={'medians':[median(a) for a in patches],'combined':median(sum(patches,[]))}
    report[name]=row
    print(name,[row['R'+str(i)]['combined'] for i in [2,3,4]])
(out/'colour.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
