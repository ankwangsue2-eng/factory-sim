# cue.sh <wt> <out> <jobs.json...> : 줄 선 순서대로 사진 찍기(새치기 없음, 동시에 2개까지). safe.sh 대신 이것만 쓸 것.
# P=0 부장, P=1 올리기 직전 급한 것만. 나머지는 모두 들어온 차례대로(12/25 21:0x: 앞지르기로 F3이 한 시간 넘게 못 찍음). 여러 json은 한 번 브라우저로 이어서 찍음.
W=$1;O=$2;shift 2;mkdir -p $O /tmp/mg/q;case ${P:-5} in 0|1) ;; *) P=5;; esac;T=/tmp/mg/q/${P:-5}-$(date +%s%N)-$$;echo "$W $*" > $T
trap 'rm -f $T' EXIT
J=/tmp/mg/q_$$.json;cd /tmp/mg;python3 - $J "$@" <<'P'
import json,sys
json.dump([x for f in sys.argv[2:] for x in json.load(open(f))],open(sys.argv[1],'w'),ensure_ascii=False)
P
while :;do
 for t in /tmp/mg/q/*;do p=${t##*-};kill -0 $p 2>/dev/null||rm -f $t;done
 [ "$(ls /tmp/mg/q|head -1)" = "$(basename $T)" ]&&{ m=$(free -m|awk '/Mem/{print $7}')
  exec 9>/tmp/mg/br.lock;flock -w 2 9&&[ $m -gt 2200 ]&&break;exec 9>&-
  exec 9>/tmp/mg/br2.lock;flock -w 2 9&&[ $m -gt 3300 ]&&break;exec 9>&-; }
 sleep 2;done
rm -f $T
for t in 1 2;do env ROOT=/tmp/$W/lab/gpt OUT=$O VER=a26 timeout ${LIM:-420} python3 shotq.py q $J > /tmp/mg/cue_$$.log 2>&1;grep -aq 'crashed\|TargetClosed' /tmp/mg/cue_$$.log||break;done
exec 9>&-;grep -aE '!!|들어감|js→' /tmp/mg/cue_$$.log|cut -c1-300;rm -f $J
