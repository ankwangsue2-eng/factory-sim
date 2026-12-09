# 차량 겹침 감사 상태 (2026-12-09)
Audit tool: /home/claude/vaudit/mon_va.js (run: cd /home/claude/vaudit && python3 mk.py && MON=/home/claude/vaudit/mon_va.js python3 run.py 3 ; report: python3 rep.py OUT)
Results: base.txt (before), after1/after2.txt. Orig file backups: /home/claude/vaudit/*.orig, commute.orig.js. Mirror of the original code: factory/_vaorig/ (symlinks; can delete)

## Fixed, with seconds over 3 days, before → after (after2)
- Commuter car in the south stall stuck into the factory SW corner wall: 2537 → 0 (commute.js: per-stall shorter back-in st.bk, drop-off point moved too)
- Bus driving through commuter cars at 06:05–06:12: 96.5 → 2.4 (roadx.js busHold + ROADX.ahead/waitCar; commute.js: no fresh car placed at bus spawn x≥52)
- Parking barrier arm dropping on cars: 25 → 0 (commute.js barTick checks the whole car body)
- Bikes: old leave-generator kept running next morning (bikes stuck/fighting at gate and x -105, workers stuck in 'arr' for hours) → bikeAway clears gen; bikes stop for pedestrians; pushed bike moves to the free side (fence/rack hits 43 → 19); bikes are solid in crowd.js (owner exempt via userData.crOwn, no grid stamp)
- Collect trucks and kitchen food truck now stop for vehicles ahead/behind (ROADX.waitCar; only gives up on a mutual head-on after 40 s)
- Collect truck crew door/rear points moved outside the real model box (fitHL, doorX)
- crowd.js boarding exemption now only applies while walking (standing inside a parked truck no longer exempt)
- Spawn guard: cars/bikes don't appear on top of another vehicle (commute.js carIn wait, SPN reservation). Car×car spawn overlap 30 s seen in after2, before this guard; not yet re-verified.
- commute.js exports CM.BARS (for the audit)

## Not done / not mine
- Forklift: parked into east wall [29.9,-12.9..12.3] at FK_PARK (~500–1100 s/day); forklift vs truck bed at dock ~25 s/day; forklift vs dock edge and racks → forklift agent
- fire.js: fire trucks park on the guard spot / food truck spot; fire crews stand inside their truck boxes (pvB 100–500 s when a fire happens)
- Not re-verified yet: last audit (after3) and crowdtest.py after-run were interrupted. mktest+qt.py → ERR [] OK
- Screenshots: vaudit/shots/after_*.png (taken at 06:09, not yet reviewed)
