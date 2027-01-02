case $2 in cap3) exit 0;; esac
v=$1; f=$2; for x in "small 101" "small 555" "small 829309" "big 11" "big 202" "big 505"; do set -- $x; o=r/${v}_${f}_$1_$2.json; [ -s $o ] || echo "$v $1 $2 $f $o"; done | xargs -P 2 -L 1 sh -c 'node h.js $0 $1 $2 $3 > $4.t 2>$4.err && mv $4.t $4 && rm -f $4.err'
