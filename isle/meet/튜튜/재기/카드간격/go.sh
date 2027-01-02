xargs -P 4 -L1 sh -c 'f="r/$0_$1_$2_$3.json"; [ -s "$f" ] || { END=$2 ACT=$3 timeout 400 node die.js $0 $1 > "$f.t" 2> "$f.e" && mv "$f.t" "$f"; }' < ${1:-k.txt}
