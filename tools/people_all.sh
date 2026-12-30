# 여러 층 사람 시험을 한 번에(깃허브 보기용): people_all.sh 층 "<층…>" | 몸 "<층…>" <초> <시작값…>
# bash 로 부름
# 층: 10분 × 시작값 3, 자료가 낡았으면 새로 만든 자료(--make)를 out/ 에. 몸: body_check --빨리 를 시작값마다
export O=out; mkdir -p $O
if [ "$1" = 층 ]; then
 one(){ node tools/people_floor.cjs $1 --minutes 10 --seeds ${SEEDS:-3} --from ${FROM:-0} --ci > $O/층_$1.txt 2>&1; rg -q '지금 자료와 다름' $O/층_$1.txt && { node tools/people_floor.cjs $1 --minutes 10 --seeds 3 --make > $O/만듦_$1.txt 2>&1; cp lab/gpt/a26/packs/people-$1.js lab/people/floors/$1.json $O/; }; true; }
 rg(){ shift; grep -qE "$@"; }; export -f one rg
 echo $2 | tr ' ' '\n' | xargs -P 4 -I{} bash -c 'one {}'
 for F in $2; do echo "== $F"; grep -hE '시작값 [0-9]:|다리에 닿음|갇힘 \{|가림|!!|^불합격|^합격|^썼음' $O/층_$F.txt $O/만듦_$F.txt 2>/dev/null | cut -c1-420; done
else
 S="$3"; L="$2"; shift 3
 for s in "$@"; do for F in $L; do echo "$F $s"; done; done | xargs -P 2 -L1 sh -c 'python3 tools/body_check.py out/$0_$1 $0 .3 '$S' --빨리 $([ $1 = 0 ] || echo --seed=$1) > out/몸_$0_$1.txt 2>&1'
 grep -hE '^   [0-9B]+F? |^\[|떨림|큰 물건|화면 오류|Error' out/몸_*.txt | cut -c1-600
fi
