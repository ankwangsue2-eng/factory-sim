# 여는 시간표를 한 번에: sh tools/open_time.sh <이름> [층 …]  (깃허브처럼 주는 서버를 켜고 재고 끔)
P=${PORT:-8993}; node tools/pages_like.cjs lab/gpt $P & S=$!; sleep 2
PORT=$P python3 -B tools/open_time.py "$@" 2>&1 | tee out/open_$1.log; kill $S
