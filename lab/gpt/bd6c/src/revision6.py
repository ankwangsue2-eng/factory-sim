al=tests('alley6')
links6='';read6=''
tm=max(v[0] for v in al['alleyVisit'].values())
r6=f'''<section id="streets"><small>1992　/　사진 대조</small><h2>지나갈 수 있는 골목 176곳</h2>
<p>도면 골목 184개 중 차도와 경계선 12개를 빼고, 대조 결과에 맞춰 4곳을 반영했습니다. 한 주민이 표에 지정한 구간을 끝에서 끝까지 연속해서 걸어야 통과입니다. 방향은 자유입니다. 168곳은 한 연결선, 8곳은 여러 연결선으로 확인했습니다. 골목 연장 전체를 걸었다는 뜻은 아닙니다.</p>
<div class="duo"><figure>{shot('lanes/oldN.webp')}<figcaption>5차-D　/　북서쪽 주택가</figcaption></figure><figure>{shot('lanes/newN.webp')}<figcaption>6차-A　/　담을 덜어 낸 통로</figcaption></figure></div>
<p>6차-A의 60분 기본 난수에서 {int(tm//60)}분 {tm%60:.2f}초까지 176곳을 모두 통행했고 314채의 주택을 방문했습니다. 본채나 대문을 옮기지 않고 담 28곳을 줄였으며 P252 계단 한 곳과 나무 두 그루를 옮겼습니다. 시장 뒤쪽은 건물과 겹치지 않는 틈을 따라 중심선을 잡았습니다.</p>
<nav><a href="lanes/index.html">10곳 전후 비교와 도면 보기 ↗</a><a href="moved6.csv">변경 명세</a><a href="alleys.csv">확정 목록</a><a href="passes6.csv">6차-A 최초 통과</a></nav></section>'''
with open(R/'passes6.csv','w',encoding='utf-8-sig',newline='') as fo:
 ww=csv.writer(fo);ww.writerow(['골목','6차-A 최초 통행 초','주민 번호']);ww.writerows([[k,*v[:2]]for k,v in sorted(al['alleyVisit'].items())])
read6=f'6차-A 기본 난수에서 {tm:.2f}초 만에 [176곳의 지정 구간](report/passes6.csv)을 모두 통행했습니다. 담 28곳과 바깥계단 1곳, 나무 두 그루의 [상세 변경표](report/moved6.csv)를 첨부했습니다.'
if idx:
 from long6_report import long6_report
 l=tests('ledger6');z=tests('long6')
 links6+='<a href="#long6">3시간 운행</a>'
 read6+='\n\n[통행 시험 14건](report/long6.csv)　[주민별 여정](report/long6_people.csv)　[골목별 최초 통행](report/long6_alleys.csv)　[녹화 시험](report/tests/ledger6.json)\n\nⓘ → 12초 움직임 녹화 → 녹화 다시 보기. 카메라를 바꿔도 같은 사건을 볼 수 있습니다. 녹화는 메모리에만 남습니다.'
 r6=long6_report(tests)+f'''<section><small>관찰　/　녹화와 재생</small><h2>같은 갈림길을 다른 각도에서</h2><p>ⓘ에서 12초 움직임 녹화를 누르고 다시 보기를 선택하세요. 재생하는 동안 주민과 차량의 판단은 쉬고, 녹화가 끝난 시점에서 이어 갑니다. 화면을 돌려 보아도 길 선택은 바뀌지 않습니다.</p>
 <p>기록한 {l["frames"]}개 시점 중 4프레임마다 한 번씩 {l["seen"]:,}건을 대조했습니다. 최대 좌표·각도 오차 {l["max"]:.6f}, 원래 동네 상태 변경 {l["bad"]}건입니다. 진입 순서와 시간차를 바꾼 차량 맞대면 시험 144건의 최장 통과 시간은 18.75초입니다.</p>
 <p>가장 긴 주민 대기는 66번 난수에서 정류장에 68초 머문 뒤 약 13초를 더 양보한 경우였습니다. 최장 차량 정지 시간은 {z["carMax"]}초입니다. 영구 정지와 일시적인 대기 시간을 구분했습니다.</p><nav><a href="tests/ledger6.json">여정과 재생 기록</a><a href="tests/opposition.json">갈림길 시험</a></nav></section>'''+r6
read6+='\n\n6차-A의 tests/alley6.json에서 pass는 6차-B 전용 엔진까지 갖춰야 통과하는 종합 값입니다. 6차-A는 엔진 분리 전이라 이 값이 false입니다. 골목 통행 판정은 alleyHits, missing, alleyVisit를 사용합니다. 6차-B 이후의 장기 시험은 tests/long6.json에 수록했습니다.'
if idx==2:exec((src/'reviewC6.py').read_text())
data['extra']=r6+data['extra']
