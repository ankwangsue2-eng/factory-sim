# 고치기 앞·뒤 여는 시간을 광수 PC 창 크기로 한 표에: BASE=<앞 커밋> sh tools/open_cmp.sh <이름> 층…   (앞 · 지금 · 지금&gpu47=1 차례로 셋)
n=$1;shift;export GPU=fake PROF=0 REST=2500 SIZE=${SIZE:-1577x1266} DPR=${DPR:-1.5};python3 -B tools/open_same.py --pre x
r(){ P=8994;node tools/pages_like.cjs $1 $P & S=$!;sleep 2;shift;PORT=$P python3 -B tools/open_time.py "$@";kill $S; }
r /tmp/open_pre ${n}_pre "$@";r lab/gpt ${n}_now "$@";REST1=45000 Q='&gpu47=1' r lab/gpt ${n}_g47 "$@"
python3 tools/open_table.py out/여는시간_${n}_pre.json out/여는시간_${n}_now.json out/여는시간_${n}_g47.json
