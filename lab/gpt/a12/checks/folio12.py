"""Build the offline gallery. Run after capture12.cjs, before plates12.cjs."""
from html import escape
from pathlib import Path
import argparse
import json
import shutil

HOME = Path(__file__).resolve().parents[1]
PHOTOS = HOME / 'comparisons'
REF = PHOTOS / 'reference'

# Stable issue numbers correspond to the correction list, not to page numbers.
CHAPTERS = [
    ('매표소와 층별 단면', '01 02 02b 02c'),
    ('네 곳의 화장실', '03 03b 03c 03d'),
    ('정문에서 지붕 마당까지', '04 05 06 06b 07'),
    ('지하층 조명', '08 08b 08c 08d'),
    ('상영관 출입구와 정문', '09 09b 09c 09d 10'),
    ('영사실과 영사창', '11 11c 11d 12 13'),
    ('직원 통로와 객석', '14 15 16 17 18'),
    ('관람 장치와 피난 안내', '19 20 21 22'),
    ('검표대와 운영 공간', '23 23b 24 25 26'),
    ('지붕 마당', 'Ra Rb Rc Rd'),
    ('테라스 카페', 'R4 R5 R6 R7'),
]
FOCUS = {
    '01':'매표소 모퉁이를 돌아설 때 보이는 직원 구역의 경계',
    '02':'백화점과 영화관을 함께 보여 주는 절단면',
    '02b':'2층 바닥과 영화관 윗부분이 만나는 높이',
    '02c':'3층 복도에서 이어지는 중정의 윤곽',
    '03':'가운데 등을 맞댄 소변기와 양옆 칸막이',
    '03b':'입구에서 세면대까지 꺾어 들어가는 길',
    '03c':'벽을 따라 배치한 칸과 가운데 통로',
    '03d':'폭이 좁은 공간에 맞춘 벽 쪽 소변기 배치',
    '04':'회전문 위 둥근 덮개의 청동 글자',
    '05':'스크린과 비상구 사이의 간격',
    '06':'시네마 거리의 개봉 예정작 포스터',
    '06b':'4관 화면에 표시되는 상영 장면',
    '07':'기존 지붕 위에 놓인 관람석과 북쪽 테라스',
    '08':'보행로와 매장 경계에 들어오는 빛',
    '08b':'공용 식탁 위에 매단 조명',
    '08c':'지하 5층 승강기 앞과 서쪽 로비의 밝기',
    '08d':'매대와 식품 진열면에 닿는 빛',
    '09':'입장객과 퇴장객이 지나가는 문 위치',
    '09b':'객석 옆 계단 끝과 퇴장문 사이의 거리',
    '09c':'계단을 따라 내려와 복도로 나가는 길',
    '09d':'입구 복도와 객석 통로가 각각 닿는 문',
    '10':'큰 덮개를 걷어낸 뒤 드러난 양쪽 쇼윈도',
    '11':'천장을 열었을 때 보이는 영사기와 작업 공간',
    '11c':'객석과 영사실을 나누는 뒷벽',
    '11d':'승강참과 영사 장비의 위치 관계',
    '12':'영사기 옆 4D 장치 제어 공간',
    '13':'렌즈가 향하는 창과 관람창의 위치',
    '14':'직원이 영사실로 올라가는 계단',
    '15':'방화문 옆 설비와 배기구',
    '16':'객석 양옆과 화면 아래 스피커',
    '17':'영사창 위쪽과 객석 뒷벽의 마감',
    '18':'가로 통로에서 바로 진입하는 휠체어 자리',
    '19':'계단 쪽에서 읽는 좌석 줄 표시',
    '20':'좌석 주변 바람·물 분사 장치',
    '21':'복도 빛이 객석으로 들어오는 경로',
    '22':'출입문과 통로에 있는 피난 안내 표시',
    '23':'입장 전 표를 확인하는 자리',
    '23b':'스낵바 조리대와 팝콘 기계의 배치',
    '24':'컵과 팝콘 용기를 나눠 반납하는 곳',
    '25':'청소 카트와 벽 쪽 도구 수납',
    '26':'매표소 뒤 구간을 비교합니다. 영사실까지 이어지는 전체 직원 동선은 부분 반영입니다.',
    'Ra':'마당에서 북쪽을 바라본 네 층의 정원과 처마',
    'Rb':'밤에 본 야외 스크린과 계단식 잔디 관람석',
    'Rc':'마당 라운지의 카운터와 아치형 벽감',
    'Rd':'잔디 언덕 가운데 길과 양쪽 수목의 배치',
    'R4':'육각 테라코타 타일과 라탄 의자, 올리브색 카운터',
    'R5':'호두나무 책장과 초록 격자 천장, 긴 공용 탁자',
    'R6':'분홍 조개 의자와 피스타치오색 진열대',
    'R7':'구리색 펜던트와 술장 뒤의 호박색 조명',
}

def stage_refs(source):
    REF.mkdir(exist_ok=True, parents=True)
    dirs = (source / 'roof', source, REF)
    def find(pattern):
        return next((p for d in dirs for p in sorted(d.glob(pattern)) if p.is_file()), None)
    result = {}
    for key in 'abcd4567':
        name = f'cafe_{key}F.jpg' if key.isdigit() else f'roof_{key}.jpg'
        src, crop = find(name), ''
        if not src and key in '67':
            name, crop = '231_cafes.jpg', 'crop'+key
            src = find('231*.jpg')
        if not src:
            raise FileNotFoundError(name)
        dst = REF / name
        if src.resolve() != dst.resolve():
            shutil.copyfile(src, dst)
        result['R'+key] = (dst, crop)
    return result

CSS = """
@font-face{font-family:An;src:url(B5/src/P.woff2) format('woff2');font-weight:100 900;font-display:swap}
:root{--ink:#182f36;--paper:#faf8f3;--green:#0e6355;--sand:#d7ae72;--muted:#516267;--line:#cfcfc4}
*{box-sizing:border-box}html{scroll-padding-top:92px}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.52 An,'Malgun Gothic',sans-serif;word-break:keep-all;letter-spacing:-.014em}
main,.wrap{max-width:1610px;padding-inline:clamp(16px,4vw,72px);margin:auto}a{color:inherit;text-decoration:none}button,select{font:inherit;color:inherit;background:white;border:1px solid #c6c9c1;border-radius:4px;padding:8px 13px;cursor:pointer}a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #d19940;outline-offset:3px}
header{color:#fff;background:#142f36;border-top:5px solid var(--sand)}header .wrap{padding-block:25px 34px}
.line,.tools,.meta,.tagline,footer .wrap{display:flex;align-items:center;justify-content:space-between;gap:14px}
.edition{font-size:14px;letter-spacing:.09em;color:#ebce9d;font-weight:650}.edition b{font:italic 25px Georgia,serif;margin-right:13px}
header a{font-size:14px;border-bottom:1px solid #92a5a3}h1,h2,h3,p,figure{margin:0}
h1{font-weight:680;letter-spacing:-.055em;font-size:clamp(30px,4vw,53px);margin:22px 0 9px;line-height:1.14}
header p{color:#d0dddc;max-width:870px}nav{background:var(--paper);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:2}
.tools{padding-block:13px;font-size:15px}.links{display:flex;gap:24px;font-weight:650}.links a:hover,.links a:focus{color:var(--green);text-decoration:underline}
.links b{font-size:13px;margin-left:5px;color:var(--green);font-variant-numeric:tabular-nums}
select{min-width:0;max-width:47%}section{padding-top:43px}section h2{font-size:clamp(22px,2.7vw,31px);letter-spacing:-.045em;border-bottom:2px solid var(--ink);padding-bottom:13px}
section h2 span{font-size:.57em;letter-spacing:.03em;color:var(--muted);margin-right:17px}
.try{display:block;color:#0e6355;text-decoration:underline}.sheet .try{display:none}.pair{padding:24px 0 32px;border-bottom:1px solid var(--line);break-inside:avoid}.pair:last-child{border:0}
.pair:target h3{color:var(--green)}.meta{justify-content:flex-start;gap:16px}.badge{font:italic 32px Georgia,serif;color:var(--green);white-space:nowrap}
h3{font-size:clamp(19px,2vw,25px);letter-spacing:-.03em;line-height:1.22}
.sub{font-size:14px;color:var(--muted);margin-left:auto;white-space:nowrap}.caption p{font-size:16px;color:var(--muted);margin:3px 0 14px}
.partial{color:#9c4424;font-weight:700}.partial .badge,.partial .sub{color:#9c4424}
.photos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
figure{min-width:0}.tagline{font-size:14px;letter-spacing:.005em;margin-bottom:7px;font-weight:620;color:#586364}
figure+figure .tagline{color:var(--green)}.tagline i{font-size:12px;font-style:normal;font-weight:500}
.photo{display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;width:100%;aspect-ratio:8/5;background:#eae7df;overflow:hidden;position:relative}
.photo img{display:block;width:100%;height:100%;object-fit:contain}.photo:hover{outline:2px solid var(--green);outline-offset:2px}
.crop6,.crop7{display:block;aspect-ratio:800/450;width:100%;position:relative;overflow:hidden}
.crop6 img,.crop7 img{position:absolute;width:205%;height:auto;max-width:none;top:-118.88889%;left:-2.5%}
.crop7 img{left:-105%}
footer{border-top:1px solid var(--line);margin-top:34px;color:var(--muted);font-size:14px}footer .wrap{padding-block:24px 46px}
.toplink{font-weight:700;color:var(--green);white-space:nowrap}
dialog{width:min(97vw,1770px);max-width:none;max-height:97dvh;background:var(--paper);border:0;border-radius:7px;color:inherit;padding:22px}
dialog::backdrop{background:#102c33c9}dialog .meta{margin-bottom:15px}dialog .stage{display:grid;place-items:center;max-width:100%;margin:auto}
.stage img{display:block;max-width:100%;max-height:72dvh}.stage .photo{width:min(100%,106dvh)}.stage .crop6 img,.stage .crop7 img{max-width:none;max-height:none}
dialog .line{margin-top:13px;flex-wrap:wrap}dialog .line div{display:flex;gap:7px}dialog button[aria-pressed=true]{background:var(--ink);color:white}
@media(max-width:750px){.photos{grid-template-columns:1fr;gap:14px}.tools{gap:8px;font-size:14px}.links{gap:12px}.links b{display:none}
select{font-size:13px;padding:8px;max-width:48%}.meta{gap:10px;flex-wrap:wrap}.badge{font-size:26px}.sub{font-size:13px}.caption p{font-size:15px}
section{padding-top:25px}header .wrap{padding-block:17px 22px}header a,.edition{font-size:12px}.edition b{font-size:20px;margin-right:6px}.pair{padding:20px 0}
dialog{padding:13px}dialog .line,dialog button{font-size:14px}dialog .meta h3{flex:1}dialog .line{gap:8px}dialog button{padding:7px}}
@media print{nav,.toplink,dialog,.tagline i,header a{display:none}section{break-before:page}section:first-of-type{break-before:auto}.pair{padding:15px 0}
.photos{grid-template-columns:1fr 1fr}header{color:var(--ink);background:white}header p,.edition{color:inherit}}
"""

JS = """
const pick=document.getElementById('jump'),popup=document.querySelector('dialog')
const rows=[...document.querySelectorAll('article.pair')]
let current,side
pick.onchange=()=>{ if(pick.value)location.hash=pick.value }
function sync(){pick.value=location.hash.slice(1)}
addEventListener('hashchange',sync);sync()
function show(i,s){
 current=(i+rows.length)%rows.length;side=s
 const row=rows[current],figs=row.querySelectorAll('figure')
 popup.querySelector('h3').textContent=row.dataset.key+'　'+row.querySelector('h3').textContent
 const stage=popup.querySelector('.stage'),photo=figs[s].querySelector('a')
 const view=photo.cloneNode(true)
 view.querySelector('img').loading='eager'
 view.setAttribute('aria-label','원본 파일 열기')
 stage.replaceChildren(view)
 popup.querySelectorAll('[data-side]').forEach((b,k)=>{
  b.textContent=figs[k].querySelector('.tagline b').textContent
  b.setAttribute('aria-pressed',String(k===s))
 })
 popup.querySelector('.full').href=photo.href
 if(!popup.open)popup.showModal()
}
if(popup.showModal){
 rows.forEach((row,i)=>row.querySelectorAll('figure a').forEach((a,s)=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault();show(i,s)
 }))
 popup.querySelectorAll('[data-side]').forEach((b,k)=>b.onclick=()=>show(current,k))
 popup.querySelector('.close').onclick=()=>popup.close()
 popup.querySelector('.back').onclick=()=>show(current-1,side)
 popup.querySelector('.next').onclick=()=>show(current+1,side)
 popup.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(current,1-side)}}
 popup.onclick=e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}}
}
"""

def prepare(pose, refs):
    key = pose['key']
    before, crop = refs.get(key, (PHOTOS / 'a11' / (key+'.jpg'), ''))
    after = PHOTOS / 'a12' / (key+'.jpg')
    is_ref = key.startswith('R')
    level = {'EXT':'바깥', 'B1':'지하 1층','B5':'지하 5층'}.get(pose['level'], pose['level'].replace('F','층'))
    if key in '03c 05 06b 09c 09d 11c 11d 22'.split():
        level = '영화관 상부'
    status = '그림 대조' if is_ref else '일부 차이' if key[:2] in ('03','07','08','26') else '전후 비교'
    title = {'Rc':'마당 라운지와 카운터','R7':'7층 자두빛 노을'}.get(key, pose['title'])
    def figure(path, tag, quadrant=''):
        if not path.is_file():
            raise FileNotFoundError(path)
        url = path.relative_to(HOME).as_posix()
        img = f'<img loading="lazy" decoding="async" src="{url}" alt="{escape(key+" "+tag+" · "+title)}">'
        if quadrant:
            img = f'<span class="{quadrant}">{img}</span>'
        return (f'<figure><figcaption class="tagline"><b>{tag}</b><i>확대 ↗</i></figcaption>'
                f'<a class="photo" target="_blank" rel="noopener" href="{url}">{img}</a></figure>')
    left = '참고 그림' if is_ref else '11차 · 수정 전'
    if crop:
        left += ' · 231 합본 하단 ' + ('왼쪽' if crop=='crop6' else '오른쪽')
    right = '12차 · 구현 화면' if is_ref else '12차 · 수정 후'
    trial = ''
    if is_ref:
        trial=f'<a class="try" href="index.html?level={pose["level"]}&amp;ref={pose["match"]}&amp;sky={pose["sky"]}">모형에서 보기 ↗</a>'
    label = f'{key}　{title}'
    return label, (f'<article class="pair" id="{key}" data-key="{key}"><div class="caption">'
                   f'<div class="meta{" partial" if key=="26" else ""}"><span class="badge">{key}</span>'
                   f'<h3>{escape(title)}</h3><span class="sub">{level}　·　{status}</span></div>'
                   f'<p>{escape(FOCUS[key])} {trial}</p></div><div class="photos">'
                   f'{figure(before,left,crop)}{figure(after,right)}</div></article>')

def build(source):
    poses = json.loads((HOME / 'checks/poses12.json').read_text(encoding='utf-8-sig'))
    refs = stage_refs(source)
    items = {pose['key']:prepare(pose,refs) for pose in poses}
    order = [k for _,keys in CHAPTERS for k in keys.split()]
    if len(order)!=49 or len(poses)!=49 or set(order)!=set(items) or len(items)!=49:
        raise ValueError('시점 목록과 비교판의 번호가 다릅니다.')
    selections, sections = [], []
    for page,(name,keys) in enumerate(CHAPTERS,1):
        selections.append(f'<optgroup label="{name}">')
        section_id = {1:'before',10:'reference',11:'cafes'}.get(page, f'chapter-{page}')
        sections.append(f'<section id="{section_id}" data-title="{name}"><h2><span>{page:02d} / 11</span>{name}</h2>')
        for k in keys.split():
            label,row=items[k]
            selections.append(f'<option value="{k}">{escape(label)}</option>')
            sections.append(row)
        selections.append('</optgroup>')
        sections.append('</section>')
    page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>영화관과 옥상 정원 · 12차 비교 사진</title><style>{CSS}</style></head><body>
<header id="top"><div class="wrap"><div class="line"><div class="edition"><b>12</b> 백화점 디오라마　/　영화관</div>
<a href="index.html">디오라마 열기 ↗</a></div><h1>영화관의 변화와 지붕 정원</h1>
<a href="03_Floors.html" style="color:#f0cf9c">8~17층 단면 사진 10장 보기　→</a>
<p>수정 항목 26개를 41개 시점에서 비교했습니다. 이어지는 8개 장면에서는 옥상과 카페의 참고 그림을 12차 화면과 대조할 수 있습니다. 사진을 누르면 확대됩니다.</p></div></header>
<nav aria-label="장면 선택"><div class="wrap tools"><div class="links"><a href="#before">전후 비교<b>41</b></a>
<a href="#reference">지붕 마당<b>4</b></a><a href="#cafes">카페<b>4</b></a></div>
<select id="jump" aria-label="항목 번호로 이동"><option value="">번호로 이동</option>{''.join(selections)}</select></div></nav>
<main>{''.join(sections)}</main>
<footer><div class="wrap"><span>숫자는 수정 목록의 번호입니다. 같은 항목의 다른 시점에는 알파벳이 붙습니다. R은 참고 그림과 대조한 장면입니다.</span>
<a class="toplink" href="#top">처음으로 ↑</a></div></footer>
<dialog aria-label="사진 확대"><div class="meta"><h3></h3><button class="close">닫기 ×</button></div>
<div class="stage"></div><div class="line"><div><button data-side="0"></button><button data-side="1"></button></div>
<a class="full" target="_blank" rel="noopener">원본 파일 ↗</a><div><button class="back">← 이전 장면</button><button class="next">다음 장면 →</button></div></div></dialog>
<script>{JS}</script></body></html>'''
    (HOME/'01_Compare.html').write_text(page, encoding='utf8')
    print('01_Compare.html - 41 pairs, 8 references, 11 boards')

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--source',type=Path,default=HOME.parents[2]/'w12/in')
    build(cli.parse_args().source)
