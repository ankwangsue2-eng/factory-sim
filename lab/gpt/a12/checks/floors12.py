"""Create the extra upper-floor index from the live integration report."""
import json
from html import escape
from pathlib import Path
D=Path(__file__).resolve().parents[1]
qa=json.loads((D/'checks/integration12.json').read_text('utf8'))
assert qa['pass'] and len(qa['levels'])==17
body=[]
for f in qa['levels'][7:]:
 k=f['k'];m=f['slice']
 lamps=[f'{name} {m[j]}' for j,name in [('panels','평판'),('pendants','펜던트'),('linear','선형'),('downlights','다운라이트'),('displayBars','진열등')] if m.get(j)]
 image=f'comparisons/floors/{k}.jpg'
 assert (D/image).is_file()
 name=escape(m['name'])
 body.append(f'''<article><div class="meta"><span>{k}</span>바닥 +{m["height"]:.1f} m　/　단면 +{f["cut"]:.1f} m</div>
 <h2>{name}</h2><a class="pic" href="{image}"><img src="{image}" alt="{k} {name} 단면"></a>
 <p>{" · ".join(lamps)}</p>
 <a class="visit" href="index.html?level={k}">{k} 모형 열기　↗</a></article>''')
css="""
@font-face{font-family:An;src:url('B5/src/P.woff2') format('woff2');font-weight:100 900;font-display:swap}
*{box-sizing:border-box}body{margin:0;color:#182f36;background:#faf8f3;font:16px/1.62 An,'Malgun Gothic',sans-serif;word-break:keep-all}
header{background:#142f36;color:white;border-top:5px solid #d7ae72}.wrap,main{margin:auto;width:min(1550px,92%)}header .wrap{padding:28px 0 30px}
h1{font-size:clamp(30px,4vw,57px);line-height:1.2;letter-spacing:-.05em;margin:16px 0}
p{margin:.5em 0}header p{max-width:820px;color:#dfebea}a{color:inherit;text-decoration:none}
header a{color:#efd6a7}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:30px 24px;padding:34px 0 60px}
article{display:flex;flex-direction:column;gap:8px;border-top:2px solid #bfd0ca;padding-top:16px}
.meta{display:flex;color:#556769;gap:16px;font-size:14px;align-items:center}.meta span{font-size:27px;font-weight:780;color:#955923}
h2{font-size:21px;line-height:1.4;letter-spacing:-.03em;min-height:2.8em;margin:0}
.pic{overflow:hidden;display:block;aspect-ratio:1;background:#e8e8e3}.pic img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 48%}
article p{font-size:15px;color:#52696b;margin:4px 0 10px}.visit{margin-top:auto;align-self:flex-start;font-weight:690;color:#0e6355;border-bottom:1px solid}
"""
(D/'03_Floors.html').write_text(f'''<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>상층 단면 · 12차</title><style>{css}</style>
<header><div class="wrap"><a href="01_Compare.html">← 전후 비교로 돌아가기</a><h1>8층부터 17층까지</h1>
<p>매장과 사무실의 배치를 확인할 수 있는 추가 사진입니다. 각 층은 바닥에서 1.8 m 위로 잘랐습니다. 사진을 누르면 세로 원본이 열립니다. 조명 기구 수는 모델에서 집계했고, 천장 기구는 ‘천장 보기’에서 확인할 수 있습니다.</p></div></header>
<main>{"".join(body)}</main></html>''',encoding='utf8')
