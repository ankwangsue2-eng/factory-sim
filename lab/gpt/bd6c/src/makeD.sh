set -e
g++ -shared -fPIC -O3 grid.cpp -o /tmp/grid.so
python accessplan.py
cp plan.json gates.json
python paths3.py
python weave.py
python avenues.py
python fill.py
python finishing.py
