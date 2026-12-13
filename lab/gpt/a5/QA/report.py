"""Render the bundled Korean QA Markdown with no external dependency."""
from pathlib import Path
import re,html
root=Path(__file__).resolve().parents[1]
def inline(s):
 s=html.escape(s)
 s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<a href="\2">\1</a>',s)
 s=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',s)
 return re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
lines=(root/'02_QA.md').read_text(encoding='utf8').splitlines()
page=['''<!DOCTYPE html><html lang=ko><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>AN’S · 검사와 평가</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:80px}body{margin:0;background:#f4f4ef;color:#203733;font:16px/1.78 system-ui,'Malgun Gothic',sans-serif;letter-spacing:-.02em;word-break:keep-all}header{background:#153a34;display:flex;justify-content:space-between;padding:12px 5vw;align-items:center;position:sticky;top:0;z-index:1}header b{color:#fff;font:600 1.15rem Georgia;letter-spacing:.21em}a{color:#165846;font-weight:650;text-underline-offset:4px;text-decoration-color:#7f9f93}header a{color:white;margin-left:6px;font-size:.85rem;text-decoration:none;display:inline-block;padding:5px 9px}header a:last-child{border-radius:24px;background:#faeed7;color:#233e37;padding:4px 15px}
main{max-width:1080px;width:93%;margin:auto;padding:36px 0 70px}h1,h2{line-height:1.35;letter-spacing:-.052em}h1{font-size:clamp(27px,4.2vw,52px);margin:18px 0}h2{margin:55px 0 26px;border-top:1px solid #b5c4bc;padding-top:24px;font-size:1.6rem}p{max-width:95ch;margin:1.1em 0}code{background:#e1e9e4;overflow-wrap:anywhere;font-size:.9em}ul{padding-left:24px}li{margin-bottom:14px}div.t{background:white;margin:24px 0;border:1px solid #d3d9d2;border-radius:13px;overflow:auto}table{font-size:.925rem;border-spacing:0;width:100%;min-width:630px;text-align:left;line-height:1.57;font-variant-numeric:tabular-nums}td,th{padding:12px 16px;border-bottom:1px solid #dfe5df}th{background:#e5ebe4;font-weight:700}td:first-child{font-weight:650}td:first-child,th{white-space:nowrap}tr:last-child td{border:0}tr:hover{background:#faf7f2}div.hero{border-radius:16px;background:#fff;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;margin:25px 0 30px}img{display:block;width:100%}div.hero article{padding:7%;display:flex;justify-content:center;flex-direction:column}div.hero strong{font-size:2rem;line-height:1.3;margin:0 0 12px}div.hero span{color:#53665d;font-size:14px}nav{display:flex;flex-wrap:wrap;gap:9px;margin-top:25px}nav a{font-size:14px;padding:7px 13px;text-decoration:none;background:#e1eae2;border-radius:20px}
@media(max-width:690px){body{font-size:15px}main{padding-top:18px;width:91%}div.hero{grid-template-columns:1fr}div.hero article{padding:20px}div.hero strong{font-size:1.55rem}h2{font-size:1.35rem}header{padding:12px}header b{font-size:16px}header a{font-size:12px;padding:3px}th,td{padding:9px}table{min-width:560px}}
</style><body id="top"><header><b>AN’S</b><section><a href="01_Review.html">사진 비교</a><a href="index.html">모형 열기 ↗</a></section></header><main>''']
table=False
listing=False
chapter=0
for j,s in enumerate(lines+['']):
 if table and not s.startswith('|'):
  page.append('</table></div>');table=False
 if listing and not s.startswith('- '):
  page.append('</ul>');listing=False
 if not s:continue
 if s.startswith('# '):page.append('<h1>'+inline(s[2:])+'</h1>')
 elif s.startswith('## '):
  chapter+=1
  page.append(f'<h2 id="s{chapter}">'+inline(s[3:])+'</h2>')
 elif s.startswith('|'):
  if s.startswith('|---'):continue
  tag='td' if table else 'th'
  if not table:page.append('<div class="t"><table>');table=True
  page.append('<tr>'+''.join(f'<{tag}>'+inline(c.strip())+f'</{tag}>' for c in s.strip('|').split('|'))+'</tr>')
 elif s.startswith('- '):
  if not listing:page.append('<ul>');listing=True
  page.append('<li>'+inline(s[2:])+'</li>')
 elif s.startswith('**최종'):
  page.append('<div class="hero"><a href="views/0.jpg"><img src="views/0.jpg" alt="지상 전경"></a><article><strong>시각 평가 84 / 100</strong><span>'+inline(s.split(' · ',1)[1])+'</span></article></div>')
  page.append('<nav>'+''.join(f'<a href="#s{i}">{v}</a>'for i,v in enumerate(['시작 시간','성능','명세 대조','적용과 한계','B5','점수표'],1))+'</nav>')
 else:page.append('<p>'+inline(s)+'</p>')
page.append('<p><a href="#top">위로 ↑</a></p></main></body></html>')
(root/'02_QA.html').write_text('\n'.join(page),encoding='utf8')
for f in ['01_Review.html','README.md']:
 p=root/f
 p.write_text(p.read_text(encoding='utf8').replace('02_QA.md','02_QA.html'),encoding='utf8')
