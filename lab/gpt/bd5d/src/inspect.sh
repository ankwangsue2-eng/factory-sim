set -e
node audit.cjs
python verify.py
python edgecheck.py
cd inspect
g++ -shared -fPIC -O3 tri.cpp -o tri.so
node collect.cjs
rm -f occ-final.pkl
python clearance.py &
P=$!
python check3.py
wait $P
