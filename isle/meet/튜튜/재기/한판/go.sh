# sh go.sh <판> <고침> → 여섯 판(없는 것만), 둘씩
case $2 in gap1|cap2) exit 0;; esac
v=$1; f=$2; for x in "small 11" "small 222" "small 3333" "big 101" "big 303" "big 404"; do set -- $x; o=r/${v}_${f}_$1_$2.json; [ -s $o ] || echo "$v $1 $2 $f $o"; done | xargs -P 2 -L 1 sh -c 'node h.js $0 $1 $2 $3 > $4.t 2>$4.err && mv $4.t $4 && rm -f $4.err'
