xargs -P ${2:-4} -L1 sh -c 'f="r/$0_$1_$2_$3.json"; [ -s "$f" ] || { timeout 400 node t.js $0 $1 $2 $3 > "$f.t" 2> "$f.e" && mv "$f.t" "$f"; }' < $1
