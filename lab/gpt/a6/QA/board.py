"""Build 01_Compare.html from local JPEGs. Does not write to views/.
Usage: python QA/board.py
Re-import raw reference captures with --import-originals PATH (requires Pillow).
"""
from __future__ import annotations

from argparse import ArgumentParser
from html import escape
import json
from math import pi
from pathlib import Path
import shutil

BASE = Path(__file__).resolve().parents[1]
REFERENCE = BASE / "reference"
VIEWS = BASE / "views"
OUT = BASE / "01_Compare.html"
POSES = BASE / "QA" / "reference_pose.json"

# Each height is relative to the B5 floor; the other 12 are world coordinates.
B5 = {
    "b5": (283.4, 1.85, -24.1, -.82, .51, 10.3),
    "floor": (263.96, 2.8, -85.9, -pi / 2, .39, 7.5),
    "zone": (299.1, 2.27, -58.9, -.45, .39, 5.2),
}
GROUPS = [
    ("yard", "주차장과 램프", [
        ("westdeck", "서쪽 덮개 주차장", "콘크리트 덮개 위에 손님용 주차칸이 한 줄에 40칸씩 두 줄로 늘어서 있습니다. 가운데 차로의 화살표와 환기구 네 곳이 기준점입니다."),
        ("in", "손님 진입 램프", "북서쪽에서 35 m에 걸쳐 3.9 m 내려갑니다. 진입부의 ‘들어가는 곳 IN’과 층별 빈자리 안내판이 기준점입니다."),
        ("out", "손님 출차 램프", "‘나가는 곳 OUT’ 아래의 황색 점선과 33 m 경사로를 비교하세요. 출구가 닿는 남쪽 길은 6차에서 왕복 8차로로 넓혔습니다."),
        ("staff", "직원 전용 램프", "‘직원 전용 STAFF ONLY’가 걸린 남동쪽 입구입니다. 동쪽 마당에서 서쪽으로 24.8 m 이동하며 2.75 m 내려갑니다."),
        ("gate", "직원 주차장 차단기", "직원용 128칸으로 이어지는 카드 차단기와 보행 통로입니다. 횡단보도 흰 줄은 차가 다니는 방향으로 길게 놓입니다."),
    ]),
    ("facade", "외벽과 출입문", [
        ("southeast", "남동쪽 주차장과 광고판", "손님용 40칸과 전기차 충전 구역 너머로 곡면 광고판이 보입니다. 보도와 차로가 만나는 자리를 함께 살펴보세요."),
        ("poster", "남동쪽 향수 광고", "31.5 × 23.9 m 화면에 게임의 ONYVÈRE 향수 사진과 문구 여섯 줄을 넣었습니다. 테두리에는 금속 틀과 투광등이 있습니다."),
        ("front", "정문 양옆의 유리문", "중앙 통로 양옆의 손님 출입문은 각각 폭 4.8 m입니다. 서쪽 문 앞의 나무와 문 위로 보이는 로고가 기준점입니다."),
        ("frontclear", "정문에서 중정까지", "시선을 조금 높여 폭 10 m, 높이 6 m 통로 안을 봅니다. 게임에서 보이는 잔디가 석재 보도와 만나는 곳입니다."),
        ("west", "서쪽 손님 출입문", "폭 3.6 m 유리문이 서쪽 벽의 X 264 m, Z −19.5 m에 있습니다. 출입문 양옆의 외벽과 진열창이 서로 다릅니다."),
        ("east", "동쪽 손님 출입문", "동쪽 문은 X 336 m, Z −19.5 m에 있습니다. 서쪽 문과 폭은 같고 양옆에 쇼윈도가 이어집니다."),
        ("north", "북쪽 외벽과 아치", "아치 아래로 굽어지는 외벽과 통유리 띠를 비교하세요. 1층 북쪽 벽에는 별도 뒷문이 없습니다."),
    ]),
    ("basement", "지하 5층", [
        ("b5", "주차칸 유도등", "장애인 빈칸은 파란색, 일반 빈칸은 초록색입니다. 차가 들어와 서면 해당 칸의 등이 빨간색으로 바뀝니다."),
        ("floor", "층별 빈자리 안내", "게임 원본 화면은 265칸이 모두 비어 있습니다. 6차 화면은 177대가 주차한 시점이라 빈자리 88칸을 표시합니다."),
        ("zone", "N 구역의 빈자리", "같은 N 구역에서 게임 원본은 57칸이 모두 비어 있고, 6차는 40대가 주차해 17칸이 남았습니다."),
    ]),
]


def import_originals(work: Path):
    from PIL import Image
    REFERENCE.mkdir(exist_ok=True)
    pose_path = work / "reference_pose.json"
    poses = json.loads(pose_path.read_text(encoding="utf-8"))
    if pose_path.resolve() != POSES.resolve():
        shutil.copyfile(pose_path, POSES)
    for key in poses:
        # Format conversion only. Preserve the entire canvas at source resolution.
        with Image.open(work / "refonly" / f"{key}.png") as im:
            if im.size != (1280, 800):
                raise ValueError((key, im.size))
            im.convert("RGB").save(REFERENCE / f"{key}.jpg", quality=94,
                                   optimize=True, subsampling=0)
    for key in B5:
        shutil.copyfile(work / f"base-{key}.jpg", REFERENCE / f"{key}.jpg")


def jpg_size(path: Path):
    data = path.read_bytes()
    if not data.startswith(b"\xff\xd8") or b"\xff\xd9" not in data[-64:]:
        raise ValueError(f"Not a complete JPEG: {path}")
    i = 2
    while i + 9 < len(data):
        if data[i] != 255:
            break
        marker = data[i + 1]
        if marker in (192, 193, 194, 195):
            return (int.from_bytes(data[i + 7:i + 9], "big"),
                    int.from_bytes(data[i + 5:i + 7], "big"))
        i += 2 + int.from_bytes(data[i + 2:i + 4], "big")
    raise ValueError(f"Missing JPEG dimensions: {path}")


def pair_html(key, name, note, number, pose):
    width, height = jpg_size(REFERENCE / f"{key}.jpg")
    view = VIEWS / f"{key}.jpg"
    vw, vh = jpg_size(view)
    if (width, height) != (vw, vh):
        raise ValueError(f"{key} resolution: {(width,height)} vs {(vw,vh)}")
    shot = f"{number:02}"
    h = "B5 바닥 기준" if key in B5 else "지상 기준"
    info = (f'중심 ({pose["x"]:g}, {pose["y"]:g}, {pose["z"]:g}) m'
            f' · {h} · 방위각 {pose["az"]:.3f} rad · 고도각 {pose["el"]:.3f} rad'
            f' · 화면 높이 {pose["size"]:g} m')
    cells = []
    for idx, (folder, label) in enumerate([("reference", "게임 원본 코드"), ("views", "6차 모형")]):
        source = f"{folder}/{key}.jpg"
        load = "eager" if number == 1 else "lazy"
        cells.append(f"""<a class="photo" href="{source}" data-layer="{idx}" aria-label="{name} · {label} 크게 보기">
          <span class="caption"><i></i>{label}{ICONS['expand']}</span>
          <img alt="{name} · {label}" width="{width}" height="{height}" loading="{load}" src="{source}"></a>""")
    return f"""<article id="{key}" class="pair" data-shot="{shot}" data-name="{name}" data-camera="{info}">
      <div class="lead">
        <div class="lead-name"><span class="num">{shot}</span><h3>{name}</h3></div>
        <button class="swipe">{ICONS['split']}겹쳐 보기</button>
      </div>
      <p class="note">{note}</p>
      <div class="photos">{''.join(cells)}</div>
      <div class="again"><button class="rebuild">이 자리 다시 그리기</button>
      <a href="QA/Original.html?shot={key}" target="_blank" rel="noopener">게임 코드</a>
      <a href="index.html?debug&amp;shot={key}" target="_blank" rel="noopener">6차 열기</a>
      <span class="render-note" role="status"></span></div>
    </article>"""


def live_html(path, number):
    w, h = jpg_size(path)
    src = escape(path.relative_to(BASE).as_posix())
    label = {"live-overview":"사옥과 부지 전경","live-west":"서쪽 덮개 주차장","live-out":"남서쪽 손님 출차 램프"}[path.stem]
    return f"""<a class="photo" href="{src}" data-layer="0" data-name="{label}">
    <span class="caption">{label}{ICONS['expand']}</span>
    <img loading="lazy" width="{w}" height="{h}" src="{src}" alt="{label}"></a>"""


def motion_html(frames):
    # The small swatches magnify the corresponding ceiling light in the
    # unaltered 1280 x 800 photograph. Colors and numbers come from the run.
    rows = []
    for title, keys, base, x, y in (
        ("일반 주차칸", ("std0", "std1", "std2"), "green", 709, 210),
        ("장애인 주차칸", ("b5", "parked", "depart"), "blue", 690, 226)
    ):
        tiles = []
        for i, key in enumerate(keys):
            f = frames[key]
            counts = f["counts"]
            src = f"views/{key}.jpg"
            if jpg_size(BASE / src) != (1280, 800):
                raise ValueError(src)
            occupied = i == 1
            color = "빨간색" if occupied else ("초록색" if base == "green" else "파란색")
            phase = ("주차 전", "주차 완료", "출차 후")[i]
            if not (f["pose"] == frames[keys[0]]["pose"] and not f["checks"] and not f["gl"]
                    and counts[base] == frames[keys[0]]["counts"][base] - occupied
                    and counts["red"] == 176 + occupied and f["free"] == 89 - occupied
                    and sum(counts.values()) == 265):
                raise ValueError(f"Unexpected guidance result at {key}")
            detail = f'{title} · {phase} · {color}'
            zoom = f'background-image:url({src});background-position:calc(50% - {2*(x-640)}px) calc(50% + {2*(400-y)}px)'
            tiles.append(f"""<a class="state" data-name="{detail}" data-t="{f['t']:.2f}" href="{src}">
            <img src="{src}" loading="lazy" width="1280" height="800" alt="{detail}">
            <span class="status"><span class="magnified" style="{zoom}" aria-hidden="true"></span>
            <span><strong>{phase} · {color}</strong><small>B5 빈자리 {f['free']}칸</small></span></span>
            </a>""")
        rows.append(f'<h3>{title}</h3><div class="states">{"".join(tiles)}</div>')
    return f"""<section id="sequence">
        <h2>주차부터 출차까지</h2>
        <p class="record">6차에서 차 한 대가 주차한 뒤 빠져나가는 과정을 같은 각도에서 세 번씩 찍었습니다.
        각 사진 아래에 해당 칸의 유도등을 확대했습니다. 빈자리 수는 지하 5층 전체 기준입니다.</p>
        {"".join(rows)}</section>"""


def icons():
    paths = {
        "expand": "M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5",
        "split": "M12 2v20M8 5H3v14h5m8-14h5v14h-5",
        "back": "m15 5-7 7 7 7", "next": "m9 5 7 7-7 7",
        "external": "M6 18 18 6M7 6h11v11",
        "close": "M5 5l14 14M5 19 19 5",
        "up": "M5 12l7-7 7 7M12 5v14",
        "drag": "M8 8 4 12l4 4m8-8 4 4-4 4",
    }
    return {key: f'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>'
            for key, path in paths.items()}


ICONS = icons()
def build():
    poses = json.loads(POSES.read_text(encoding="utf-8"))
    poses.update({k: dict(zip(("x", "y", "z", "az", "el", "size"), p)) for k,p in B5.items()})
    keys = [s[0] for _,_,g in GROUPS for s in g]
    if set(poses) != set(keys) or len(keys) != len(poses):
        raise ValueError("Reference keys changed")
    live = [REFERENCE / f"live-{key}.jpg" for key in ("overview", "west", "out")]
    nav, options, groups = [], [], []
    number = 0
    for gid, label, members in GROUPS:
        nav.append(f'<a href="#{gid}">{label}<small>{len(members)}</small></a>')
        opts, pairs = [], []
        for key, name, note in members:
            number += 1
            opts.append(f'<option value="{key}">{number:02}　{name}</option>')
            pairs.append(pair_html(key, name, note, number, poses[key]))
        options.append(f'<optgroup label="{label}">{"".join(opts)}</optgroup>')
        groups.append(f'<section id="{gid}"><h2>{label}</h2>{"".join(pairs)}</section>')
    inspection = json.loads((BASE / "QA" / "inspection.json").read_text(encoding="utf-8"))
    frames = inspection["frames"]
    for key, pose in poses.items():
        original = [pose[k] for k in ("x","y","z","az","el","size")]
        trial = frames[key]["pose"]
        if any(abs(a-b)>1e-6 for a,b in zip(original,trial,strict=True)):
            raise ValueError(f"Camera mismatch {key}: {original} != {trial}")
    motion = motion_html(frames)
    nav.append('<a href="#sequence">유도등 변화</a>')
    nav.append(f'<a href="#live">공개 게임 촬영<small>{len(live)}</small></a>')
    public = "".join(live_html(p, n) for n,p in enumerate(live, 1))
    result = f"""<!doctype html>
<html lang="ko">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>AN’S 백화점 · 게임과 6차 화면 대조</title>
<style>{CSS}</style></head>
<body id="top"><header class="frame">
<div class="brand"><strong>AN’S</strong><b>백화점</b><span>6차 화면 대조</span></div>
<a class="link" href="index.html">6차 모형 열기{ICONS['external']}</a>
</header>
<div class="intro frame">
<h1>같은 자리에서 본 백화점</h1>
<p>지상 12곳과 지하 3곳에서 카메라의 중심, 각도, 화면 높이를 맞췄습니다.
왼쪽은 원본 게임 모듈, 오른쪽은 6차의 같은 구도입니다. 기본 비교 사진은 이전 PC 촬영본입니다. 이번 변경은 휴대폰 해상도와 조작에 집중했습니다.
<a href="#live">공개 게임의 앱 내 브라우저 촬영본 3장</a>도 별도로 볼 수 있습니다.</p>
<p>‘이 자리 다시 그리기’를 누르면 이 ZIP의 게임 원본과 최신 6차를 한 번씩 실행해 두 사진을 교체합니다. 15개 구도에서 원본과 최신 모형의 카메라 수치가 일치하는지 확인했습니다. WebGL 2를 지원하는 브라우저에서 ZIP을 모두 푼 상태로 열어 주세요. 새로고침하면 보관 사진으로 돌아갑니다.</p>
</div>
<nav aria-label="비교 위치"><div class="frame">
<div class="groups">{''.join(nav)}</div>
<select id="jump" aria-label="시점 바로가기"><option value="">시점 바로가기</option>
{''.join(options)}<option value="sequence">유도등 변화</option><option value="live">공개 게임 촬영</option></select>
<a href="#top" class="totop" title="맨 위로" aria-label="맨 위로">{ICONS['up']}</a>
</div></nav>
<main class="frame">
{''.join(groups)}
{motion}
<section id="live">
<h2>공개 게임에서 직접 촬영한 화면</h2>
<p class="record">촬영 환경에서 공개 게임의 외벽과 노면 일부가 검게 보였습니다.
아래 사진은 이 상태로 기록한 화면입니다. 위의 비교 사진은 위치와 표지까지 확인할 수 있도록
공개 게임의 사옥과 대지, 지하 5층 코드를 수정 없이 따로 실행해 얻었습니다.</p>
<a class="link" target="_blank" rel="noopener noreferrer" href="https://ankwangsue2-eng.github.io/factory-sim/">공개 게임 열기{ICONS["external"]}</a>
<div class="livegrid">{public}</div>
</section>
</main>
<footer class="frame"><span>AN’S 백화점 · 6차 · 외부 명세 v2</span><a class="link" href="#top">맨 위로{ICONS['up']}</a></footer>
<dialog id="viewer" aria-labelledby="title">
 <div class="stage">
 <div class="tools">
  <div class="which"><button id="prev" aria-label="이전 시점">{ICONS["back"]}</button>
  <button id="next" aria-label="다음 시점">{ICONS["next"]}</button>
  <h2 id="title"></h2></div>
  <div class="modes" role="group" aria-label="비교 방식">
   <button data-mode="0">게임 원본</button><button data-mode="2">{ICONS["split"]}겹쳐 보기</button><button data-mode="1">6차</button>
  </div>
  <div class="right"><button id="zoom" aria-pressed="false" aria-label="사진 원본 크기">1:1</button>
   <button id="dismiss" aria-label="닫기">{ICONS['close']}</button></div>
 </div>
 <div id="port">
  <div id="canvas">
   <img id="first" draggable="false" alt="">
   <img id="second" draggable="false" alt="">
   <div id="line"><b>{ICONS['drag']}</b></div>
   <input type="range" id="sweep" min="0" max="100" step=".1" value="50" aria-label="게임 원본이 보이는 비율">
  </div>
 </div>
 <div class="under"><p id="tip"></p><small id="where"></small></div>
 </div>
</dialog>
<script>{JS}</script><script>{(BASE/'QA'/'replay.js').read_text(encoding='utf8')}</script></body></html>
"""
    OUT.write_text(result, encoding="utf-8")
    print(f"{OUT.name} / {number} pairs / live gallery {len(live)} / {OUT.stat().st_size:,} bytes")


CSS = """
@font-face{font-family:Pretendard;src:url('B5/src/P.woff2') format('woff2');font-style:normal;font-weight:100 900;font-display:swap}
:root{--paper:#f8f7f3;--ink:#1e2928;--muted:#53615e;--line:#d9dcd5;--green:#0c6355;--nav:58px}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;letter-spacing:-.012em;word-break:keep-all;line-height:1.5}
button,a,select{font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button,select{background:none;border:0;padding:0}
a{text-decoration:none}
button,a.link,.totop{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-weight:620}
svg{width:18px;height:18px;flex-shrink:0}
:focus-visible{outline:3px solid #e68d32;outline-offset:3px}
.frame{width:92%;max-width:1700px;margin-inline:auto}
header,footer,nav>.frame,.lead,.lead-name,.tools,.which,.right,.under,.brand,.groups,.modes{display:flex;align-items:center}
header,footer,.lead,.under,.tools{justify-content:space-between;gap:16px}
header{height:72px;border-bottom:1px solid var(--line)}
.brand strong{font:700 29px Georgia,"Times New Roman",serif;letter-spacing:-.063em}
.brand b{font-size:17px;margin-left:10px}
.brand span{border-left:1px solid #bbbfb8;padding-left:16px;margin-left:16px;font-size:14px;font-weight:550;color:var(--muted)}
.link{color:var(--green);font-size:15px}
.link:hover{text-decoration:underline;text-underline-offset:4px}
h1,h2,h3,p{margin:0}
.intro{display:grid;grid-template-columns:1fr 1.14fr;align-items:center;gap:36px;padding-block:clamp(32px,4vw,66px)}
h1{font-size:clamp(32px,3.5vw,59px);font-weight:745;line-height:1.18;letter-spacing:-.055em}
.intro p,.record{font-size:clamp(15px,1.14vw,18px);color:var(--muted);line-height:1.75;max-width:760px}
.intro a{text-decoration:underline;text-underline-offset:4px;color:var(--green);font-weight:600}
nav{position:sticky;z-index:2;top:0;background:var(--paper);border-block:1px solid var(--line)}
nav>.frame{height:var(--nav);gap:18px}
.groups{gap:clamp(22px,3vw,50px);height:100%}
.groups a{display:flex;align-items:center;gap:7px;height:100%;font-size:15px;font-weight:620;box-shadow:inset 0 -3px transparent}
.groups a:hover,.groups a[aria-current]{color:var(--green);box-shadow:inset 0 -3px}
.groups small{font-size:12px;opacity:.77;letter-spacing:0;font-variant-numeric:tabular-nums}
#jump{margin-left:auto;height:36px;padding-inline:11px;border:1px solid #c5ccc5;border-radius:5px;font-size:14px;max-width:200px;font-weight:540}
.totop{width:32px;height:36px;color:var(--green)}
section,article{scroll-margin-top:calc(var(--nav) + 16px)}
section{padding-top:34px}
section h2{color:var(--green);font-size:15px;font-weight:690;letter-spacing:-.01em}
article{padding-block:37px 48px;border-bottom:1px solid #cfd3cc}
article:first-of-type{padding-top:11px}
.lead-name{gap:15px}
.num{font:italic 30px Georgia,serif;color:#8f7349;letter-spacing:-.03em}
h3{font-size:clamp(24px,2.1vw,36px);font-weight:700;letter-spacing:-.04em;line-height:1.25}
.swipe{min-height:39px;padding:0 16px;border:1px solid #afbab4;color:#124f46;border-radius:30px;font-size:14px;white-space:nowrap}
.swipe:hover,.swipe:focus-visible{background:#e2ede7;border-color:#82a59a}
.again{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px;font-size:13px;margin-top:16px;color:#40554b}
.again a{color:#245247;text-decoration:underline;text-underline-offset:4px}
.rebuild{background:#174e43;color:white;font-size:13px;font-weight:600;padding:10px 15px;border-radius:30px;cursor:pointer}
.rebuild:disabled{opacity:.56}
@media print{.again{display:none}}
.note{font-size:clamp(15px,1.13vw,18px);color:var(--muted);margin-block:8px 21px;line-height:1.65}
.photos,.livegrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,1.25vw,22px)}
.photo{display:flex;flex-direction:column;min-width:0;background:#e1e5e1;cursor:zoom-in}
.caption{display:flex;align-items:center;gap:8px;background:#e8eae5;color:#394440;font-size:14px;font-weight:670;padding:9px 15px}
.caption i{width:7px;height:7px;background:currentColor;border-radius:100%}
.photo[data-layer="1"] .caption{background:#19594f;color:#fff}
.caption svg{margin-left:auto}
.photo:hover .caption svg{transform:scale(1.16)}
.photo img{width:100%;height:auto;display:block;object-fit:contain;margin:auto}
#live,#sequence{padding-block:45px}
#live h2,#sequence h2{font-size:clamp(24px,2.2vw,35px);margin-bottom:12px;color:var(--ink);letter-spacing:-.038em}
#sequence{border-bottom:1px solid var(--line)}
#sequence h3{margin:24px 0 11px;color:var(--green);font-size:19px}
.states{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.state{display:block;cursor:zoom-in;background:#e8eae5}
.state img{width:100%;height:auto;display:block}
.status{display:flex;gap:13px;align-items:center;padding:11px}
.status strong{font-size:16px}
.status small{display:block;font-size:14px;color:var(--muted)}
.magnified{flex:none;width:80px;height:48px;background-size:2560px 1600px;border-radius:4px}
.record{max-width:950px;margin-bottom:10px}
.livegrid{margin-top:24px;row-gap:24px}
.livegrid .photo{background:#111918}
.livegrid .caption{color:#f4f7f3;background:#2d3837}
footer{height:80px;font-size:14px;border-top:1px solid var(--line);color:var(--muted)}
body:has(dialog[open]){overflow:hidden}
dialog{border:0;margin:auto;padding:0;background:#101817;color:#fff;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none}
dialog::backdrop{background:#101817}
.stage{height:100%;display:flex;flex-direction:column}
.tools{padding:13px 20px;min-height:66px}
.which,.right{gap:5px;flex:1;min-width:0}
.right{justify-content:flex-end}
.tools h2{font-size:17px;margin-left:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:620}
.tools button{font-size:15px;height:38px;min-width:38px;border-radius:6px}
.tools button:hover{background:#314341}
.modes{background:#293533;padding:3px;border-radius:8px}
.modes button{padding:0 17px}
.tools button[aria-pressed=true]{background:#f4f5ef;color:#123c36}
#zoom{width:45px;font-weight:600;letter-spacing:.02em}
#dismiss svg{width:23px;height:23px}
#port{flex:1;min-height:0;overflow:auto;display:flex;overscroll-behavior:contain}
#canvas{position:relative;flex:none;margin:auto;background:#222b29;--ratio:50%;width:1px;height:1px}
#canvas img{display:block;width:100%;height:100%;position:absolute;inset:0;user-select:none}
#second{clip-path:inset(0 0 0 var(--ratio))}
#sweep{position:absolute;left:0;top:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
#line{position:absolute;top:0;bottom:0;left:var(--ratio);width:2px;background:#fff;box-shadow:0 0 8px #15211bbb;transform:translateX(-50%)}
#line b{display:grid;place-items:center;position:absolute;left:50%;top:50%;width:42px;height:42px;transform:translate(-50%,-50%);border-radius:50%;color:#123d35;background:#fff;box-shadow:0 3px 14px #0004}
#line svg{width:24px;height:24px}
#canvas:has(input:focus-visible) #line b{outline:3px solid #e68d32}
#canvas[data-zoom="true"] #sweep{top:calc(50% - 25px);height:50px}
[hidden],#canvas img[hidden]{display:none!important}
.under{padding:12px 22px;min-height:56px;color:#e5eee9;font-size:14px}
.under small{font-size:13px;font-variant-numeric:tabular-nums;color:#b1c0bb}
@media(max-width:1130px){
 .intro{grid-template-columns:1fr;gap:16px;padding-block:28px}
 .intro p{max-width:830px}
 .groups{gap:20px}
 .groups small{display:none}
 .tools{flex-wrap:wrap;gap:8px;min-height:0}
 .which{flex:1}
 .right{flex:none}
 .modes{order:3;flex:0 0 100%}
 .modes button{flex:1}
 .under{flex-direction:column;align-items:center;gap:5px;text-align:center}
}
@media(max-width:840px){
 :root{--nav:52px}
 .frame{width:calc(100% - 36px)}
 .brand strong{font-size:24px}
 .brand b{font-size:15px;margin-left:7px}
 .brand span{font-size:12px;margin-left:9px;padding-left:9px}
 .link{font-size:13px}
 header{height:58px;gap:4px}
 .groups{display:none}
 #jump{margin:0;flex:1;max-width:none;font-size:16px}
 .intro{padding-block:23px;gap:12px}
 h1{font-size:clamp(27px,7.6vw,36px)}
 .intro p,.record,.note{font-size:14px;line-height:1.65}
 section{padding-top:25px}
 article{padding-block:27px 32px}
 .lead{gap:8px}
 .lead-name{gap:9px}
 .num{font-size:22px}
 h3{font-size:21px}
 .swipe{font-size:13px;min-height:36px;gap:5px;padding:0 10px}
 .note{margin-block:9px 16px}
 .photos,.livegrid,.states{grid-template-columns:1fr;gap:13px}
 .caption{padding:7px 11px;font-size:13px}
 #live{padding-block:31px}
 .tools{padding:8px}
 .tools h2{margin-left:4px;font-size:14px}
 .tools button{min-width:34px;font-size:14px}
 .which,.right{gap:1px}
 .modes button{height:34px;padding:0 4px}
 .under{padding:10px 12px 17px;gap:8px;font-size:13px}
 .under small{font-size:11px}
 footer{font-size:12px}
}
@media(max-width:380px){.brand span{display:none}.lead{flex-wrap:wrap}.lead-name{gap:7px}h3{font-size:19px}}
@media(max-height:540px) and (orientation:landscape){
 .tools{padding:4px 6px;flex-wrap:nowrap}
 .tools h2{font-size:13px}
 .modes{order:0;flex:none}
 .modes button{padding:0 10px;font-size:13px;white-space:nowrap;flex:none}
 .under{min-height:25px;font-size:12px;padding:3px}
 .under small{display:none}
}
@media print{
 @page{size:A4 landscape;margin:13mm}
 body{background:white}
 .frame{width:100%;max-width:none}
 header,nav,.intro,footer,button.swipe,.caption svg,dialog,.link,section:not(#live)>h2{display:none!important}
 section,article,article:first-of-type{padding:0;border:0}
 article{break-after:page;break-inside:avoid}
 .photos,.livegrid{grid-template-columns:1fr 1fr;gap:4mm}
 .livegrid .photo{break-inside:avoid;background:none}
 .caption,.photo[data-layer="1"] .caption,.livegrid .caption{color:black;background:none;padding-left:0}
 #live,#sequence{padding:0}
 #sequence{break-after:page}
 .states{grid-template-columns:repeat(3,1fr)}
 .magnified{print-color-adjust:exact}
 .photo{background:none}
}
"""
JS = """
'use strict';
const el=id=>document.getElementById(id), all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const viewer=el('viewer'), first=el('first'), second=el('second'), frame=el('canvas'), port=el('port');
const sweep=el('sweep'), sliderLine=el('line'), zoom=el('zoom'), jump=el('jump');
const pairs=all('.pair'), live=all('#live .photo'), states=all('.state'), modes=all('.modes button');
let gallery=pairs, pos=0, mode=2, enlarged=false, currentPhoto=null;
const urlFor=(entry,idx=0)=>gallery!==pairs?entry.href:all('a.photo',entry)[idx].href;
const dim=()=>[+currentPhoto.getAttribute('width'),+currentPhoto.getAttribute('height')];
function size(reset=false){
 if(!viewer.open||!currentPhoto)return;
 const [w,h]=dim(), fit=Math.min(port.clientWidth/w,port.clientHeight/h);
 const scale=enlarged?1:fit;
 frame.style.width=Math.floor(w*scale)+'px';
 frame.style.height=Math.floor(h*scale)+'px';
 if(reset){
   port.scrollLeft=(port.scrollWidth-port.clientWidth)*.5;
   port.scrollTop=(port.scrollHeight-port.clientHeight)*.5;
 }
}
function showRatio(){
 const v=Math.max(0,Math.min(100,Number(sweep.value)));
 frame.style.setProperty('--ratio',v+'%');
 sweep.setAttribute('aria-valuetext','게임 원본 '+Math.round(v)+'%, 6차 '+Math.round(100-v)+'%');
}
function paint(){
 const entry=gallery[pos],single=gallery!==pairs,name=entry.dataset.name;
 if(single)mode=0;
 const title=(single?'':entry.dataset.shot+' · ')+name;
 el('title').textContent=title;
 document.querySelector('.modes').hidden=single;
 const src=urlFor(entry),src2=single?null:urlFor(entry,1);
 if(first.src!==src)first.src=src;
 if(src2&&second.src!==src2)second.src=src2;
 first.alt=single?name:name+' · 게임 원본 코드';
 second.alt=name+' · 6차 모형';
 first.hidden=mode===1;second.hidden=mode===0;
 sweep.hidden=sliderLine.hidden=mode!==2;
 if(mode===2)showRatio();else frame.style.setProperty('--ratio','0%');
 modes.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===mode));
 frame.dataset.zoom=String(enlarged);
 zoom.setAttribute('aria-pressed',String(enlarged));
 zoom.textContent=enlarged?'맞춤':'1:1';
 zoom.setAttribute('aria-label',enlarged?'화면에 맞추기':'사진 원본 크기');
 currentPhoto=entry.querySelector('img');
 el('tip').textContent=single?(gallery===states?'6차 모형 · '+entry.dataset.t+'초':'공개 게임 직접 촬영'):mode===2?'왼쪽은 게임 원본, 오른쪽은 6차입니다. 손잡이를 좌우로 옮겨 보세요.':mode===1?'6차 모형':'게임 원본 코드 별도 실행';
 el('where').textContent=single?dim().join(' × '):entry.dataset.camera;
 size(true);
}
function show(which,index,layer){
 gallery=which;pos=index;mode=layer;enlarged=false;sweep.value=50;
 if(!viewer.open)viewer.showModal();
 paint();
 el('dismiss').focus({preventScroll:true});
}
function advance(step){pos=(pos+step+gallery.length)%gallery.length;paint()}
pairs.forEach((p,i)=>{
 p.querySelector('.swipe').onclick=()=>show(pairs,i,2);
 all('.photo',p).forEach(a=>a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();show(pairs,i,Number(a.dataset.layer));
 });
});
for(const series of [live,states])series.forEach((a,i)=>a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();show(series,i,0);
});
el('prev').onclick=()=>advance(-1);el('next').onclick=()=>advance(1);
el('dismiss').onclick=()=>viewer.close();
zoom.onclick=()=>{enlarged=!enlarged;paint()};
modes.forEach(b=>b.onclick=()=>{mode=Number(b.dataset.mode);paint()});
sweep.oninput=showRatio;
window.addEventListener('resize',()=>size(true));
viewer.addEventListener('keydown',e=>{
 if(e.target===sweep)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}
 if(gallery===pairs&&['1','2','3'].includes(e.key)){mode=[0,2,1][Number(e.key)-1];paint()}
});
jump.onchange=()=>{if(jump.value)location.hash=jump.value;jump.value=''};
const gLinks=all('.groups a'), groups=gLinks.map(a=>el(a.hash.slice(1)));
let scheduled=false;
function sync(){
 scheduled=false;
 let current=0;
 for(let i=1;i<groups.length;i++)if(groups[i].getBoundingClientRect().top<innerHeight*.35)current=i;
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=groups.length-1;
 gLinks.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}},{passive:true});sync();
"""

if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--import-originals", type=Path, help="Capture folder containing refonly, reference_pose.json and base-*.jpg")
    args = p.parse_args()
    if args.import_originals:
        import_originals(args.import_originals)
    build()

