// R13. Measured footprints in local cinema coordinates (x=X−260, y=18−Z, north up).
// R13/화장실/좌표_B1_17F.md (B1, 1–11); each upper level §5, 명세_7_보완 §2.
// Rectangles [west,south,east,north]. Urinal [x,y,facing,child], cubicle [rect...,exit].
// R18 adds one independent WC at 12F and keeps the 1–10 and 13–16 stall counts.
// 12/25 광수 "화장실 구조가": 영화관 북쪽(1·3번) 남자 칸의 소변기 13개가 칸 가운데 낮은 벽 세 줄에 앞뒤로 붙어 통로에 드러나 있던 것을 서쪽 벽 한 줄 8개로. 여자 14 = 남자 6 + 소변기 8.
const wc13Rooms = {
'B1':[
  {"num":"A","sex":"M","bounds":[11.8,65.6,15.2,72.6],"entrance":[13.45,65.6,1.4],"stalls":[[11.8,67.9,13.4,68.9,"E"],[11.8,68.9,13.4,69.9,"E"],[11.8,69.9,13.4,70.9,"E"],[11.8,70.9,13.4,71.9,"E"]],"urinals":[[14.95,68.35,"W",1],[14.95,69.25,"W",0],[14.95,70.15,"W",0],[14.95,71.05,"W",0],[14.95,71.95,"W",0]],"islands":[],"privacy":[12.8,66.52,15.1,66.68],"counter":[12.8,66.68,15.1,67.2],"basins":[[13.183,66.94],[13.95,66.94],[14.717,66.94]],"clean":[11.8,71.9,13.4,72.6]},
  {"num":"A","sex":"F","bounds":[9,65.6,11.8,72.6],"entrance":[10.7,65.6,1.4],"stalls":[[9.0,67.9,10.6,68.9,"E"],[9.0,68.9,10.6,69.9,"E"],[9.0,69.9,10.6,70.9,"E"],[9.0,70.9,10.6,71.9,"E"]],"urinals":[],"islands":[],"privacy":[10.0,66.52,11.7,66.68],"counter":[10.0,66.68,11.7,67.2],"basins":[[10.425,66.94],[11.275,66.94]],"clean":[9.0,71.9,10.6,72.6]},
  {"num":"B","sex":"M","bounds":[64.8,65.6,68.2,72.6],"entrance":[66.55,65.6,1.4],"stalls":[[66.6,67.9,68.2,68.9,"W"],[66.6,68.9,68.2,69.9,"W"],[66.6,69.9,68.2,70.9,"W"],[66.6,70.9,68.2,71.9,"W"]],"urinals":[[65.05,68.35,"E",1],[65.05,69.25,"E",0],[65.05,70.15,"E",0],[65.05,71.05,"E",0],[65.05,71.95,"E",0]],"islands":[],"privacy":[64.9,66.52,67.2,66.68],"counter":[64.9,66.68,67.2,67.2],"basins":[[65.283,66.94],[66.05,66.94],[66.817,66.94]],"clean":[66.6,71.9,68.2,72.6]},
  {"num":"B","sex":"F","bounds":[68.2,65.6,71,72.6],"entrance":[69.3,65.6,1.4],"stalls":[[69.4,67.9,71.0,68.9,"W"],[69.4,68.9,71.0,69.9,"W"],[69.4,69.9,71.0,70.9,"W"],[69.4,70.9,71.0,71.9,"W"]],"urinals":[],"islands":[],"privacy":[68.3,66.52,70.0,66.68],"counter":[68.3,66.68,70.0,67.2],"basins":[[68.725,66.94],[69.575,66.94]],"clean":[69.4,71.9,71.0,72.6]},
  {"num":"추가","sex":"F","bounds":[65.5,54,72,58.67],"entrance":[65.5,56.1,1.4],"stalls":[[67.3,54,68.33,55.6,"N"],[68.33,54,69.37,55.6,"N"],[69.37,54,70.4,55.6,"N"],[70.4,55.6,72,56.6,"W"],[70.4,56.6,72,57.6,"W"]],"urinals":[],"islands":[],"privacy":[66.42,55.3,66.58,57.25],"counter":[66.58,55.3,67.1,57.25],"basins":[[66.84,55.787],[66.84,56.763]],"clean":[70.4,57.6,72,58.19]},
  {"num":"서","sex":"M","bounds":[4,35,8,40.4],"entrance":[4,39.5,1.4],"stalls":[[4.0,35.0,5.2,36.6,"N"],[5.2,35.0,6.4,36.6,"N"]],"urinals":[[7.75,37.35,"W",0],[7.75,36.45,"W",0],[7.75,35.55,"W",0]],"islands":[],"privacy":[4.92,37.8,5.08,40.3],"counter":[5.08,37.8,5.6,40.3],"basins":[[5.34,38.217],[5.34,39.05],[5.34,39.883]],"clean":[6.4,37.8,8.0,40.4]},
  {"num":"서","sex":"F","bounds":[4,40.4,8,46],"entrance":[4,45.1,1.4],"stalls":[[6.4,42.4,8.0,43.4,"W"],[6.4,41.4,8.0,42.4,"W"],[6.4,40.4,8.0,41.4,"W"],[4.0,40.4,5.2,42.0,"N"],[5.2,40.4,6.4,42.0,"N"]],"urinals":[],"islands":[],"privacy":[4.92,43.4,5.08,45.9],"counter":[5.08,43.4,5.6,45.9],"basins":[[5.34,43.817],[5.34,44.65],[5.34,45.483]],"clean":[6.4,43.4,8.0,46.0]},
  {"num":"동","sex":"M","bounds":[76,0.3,86,6],"entrance":[76,1.1,1.4],"stalls":[[78.6,0.3,79.6,1.9,"N"],[79.6,0.3,80.6,1.9,"N"],[80.6,0.3,81.6,1.9,"N"],[81.6,0.3,82.6,1.9,"N"],[82.6,0.3,83.6,1.9,"N"],[83.6,0.3,84.6,1.9,"N"]],"urinals":[[78.98,5.55,"W",0],[78.98,4.65,"W",0],[78.98,3.75,"W",0],[79.5,5.55,"E",0],[79.5,4.65,"E",0],[79.5,3.75,"E",0],[81.17,5.55,"W",0],[81.17,4.65,"W",0],[81.17,3.75,"W",0],[81.69,5.55,"E",0],[81.69,4.65,"E",0],[81.69,3.75,"E",0],[83.36,5.55,"W",0],[83.36,4.65,"W",0],[83.36,3.75,"W",0],[83.88,5.55,"E",0],[83.88,4.65,"E",0],[83.88,3.75,"E",0],[85.76,5.55,"W",0],[85.76,4.65,"W",0],[85.76,3.75,"W",0]],"islands":[[79.16,3.2,79.32,6],[81.35,3.2,81.51,6],[83.54,3.2,83.7,6]],"privacy":[76.92,0.4,77.08,4.8],"counter":[77.08,0.4,77.6,4.8],"basins":[[77.34,0.84],[77.34,1.72],[77.34,2.6],[77.34,3.48],[77.34,4.36]],"clean":[84.6,0.3,86.0,1.9]},
  {"num":"동","sex":"F","bounds":[76,-6,86,0.3],"entrance":[76,-3,1.4],"stalls":[[78.6,-1.3,79.66,0.3,"S"],[79.66,-1.3,80.71,0.3,"S"],[80.71,-1.3,81.77,0.3,"S"],[81.77,-1.3,82.83,0.3,"S"],[82.83,-1.3,83.89,0.3,"S"],[83.89,-1.3,84.94,0.3,"S"],[84.94,-1.3,86.0,0.3,"S"],[78.6,-6.0,79.6,-4.4,"N"],[79.6,-6.0,80.6,-4.4,"N"],[80.6,-6.0,81.6,-4.4,"N"],[81.6,-6.0,82.6,-4.4,"N"],[82.6,-6.0,83.6,-4.4,"N"],[83.6,-6.0,84.6,-4.4,"N"]],"urinals":[],"islands":[],"privacy":[76.92,-4.7,77.08,0.2],"counter":[77.08,-4.7,77.6,0.2],"basins":[[77.34,-4.292],[77.34,-3.475],[77.34,-2.658],[77.34,-1.842],[77.34,-1.025],[77.34,-0.208]],"clean":[84.6,-6.0,86.0,-4.4]}
],
'11F':[
  {"num":"서","sex":"M","bounds":[4.05,30,7.62,34],"entrance":[4.95,34,1.4],"stalls":[[6.45,30.0,7.62,31.6,"N"]],"urinals":[[4.3,31.4,"E",1],[4.3,30.5,"E",0]],"islands":[],"privacy":[4.15,32.92,6.45,33.08],"counter":[4.15,32.4,6.45,32.92],"basins":[[4.533,32.66],[5.3,32.66],[6.067,32.66]]},
  {"num":"서","sex":"F","bounds":[7.62,32.4,10.5,36.4],"entrance":[8.52,36.4,1.4],"stalls":[[8.5,32.4,9.5,34.0,"N"],[9.5,32.4,10.5,34.0,"N"]],"urinals":[],"islands":[],"privacy":[7.72,35.32,9.5,35.48],"counter":[7.72,34.8,9.5,35.32],"basins":[[8.112,35.06],[9.087,35.06]],"clean":[7.62,32.4,8.5,34.0]},
  {"num":"동","sex":"M","bounds":[72.38,30,75.95,34],"entrance":[75.05,34,1.4],"stalls":[[72.38,30.0,73.55,31.6,"N"]],"urinals":[[75.7,31.4,"W",1],[75.7,30.5,"W",0]],"islands":[],"privacy":[73.55,32.92,75.85,33.08],"counter":[73.55,32.4,75.85,32.92],"basins":[[73.933,32.66],[74.7,32.66],[75.467,32.66]]},
  {"num":"동","sex":"F","bounds":[69.5,32.4,72.38,36.4],"entrance":[71.48,36.4,1.4],"stalls":[[70.5,32.4,71.5,34.0,"N"],[69.5,32.4,70.5,34.0,"N"]],"urinals":[],"islands":[],"privacy":[70.5,35.32,72.28,35.48],"counter":[70.5,34.8,72.28,35.32],"basins":[[70.912,35.06],[71.888,35.06]],"clean":[71.5,32.4,72.38,34.0]}
],
'standard':[
  {"num":"A","sex":"M","bounds":[9.0,65.6,12.4,72.6],"entrance":[10.4,65.6,1.4],"stalls":[[10.8,67.9,12.4,68.9,"W"],[10.8,68.9,12.4,69.9,"W"],[10.8,69.9,12.4,70.9,"W"],[10.8,70.9,12.4,71.9,"W"]],"urinals":[[9.25,68.35,"E",1],[9.25,69.25,"E",0],[9.25,70.15,"E",0],[9.25,71.05,"E",0],[9.25,71.95,"E",0]],"islands":[],"privacy":[9.1,66.52,11.4,66.68],"counter":[9.1,66.68,11.4,67.2],"basins":[[9.483,66.94],[10.25,66.94],[11.017,66.94]],"clean":[10.8,71.9,12.4,73.3],"polygon":[[10.8,71.9],[12.4,71.9],[12.4,73.3],[11.8,73.3],[11.8,72.6],[10.8,72.6]]},
  {"num":"A","sex":"F","bounds":[12.4,65.0,15.2,73.3],"entrance":[13.5,65.0,1.4],"stalls":[[13.6,67.3,15.2,68.3,"W"],[13.6,68.3,15.2,69.3,"W"],[13.6,69.3,15.2,70.3,"W"],[13.6,70.3,15.2,71.3,"W"],[13.6,71.3,15.2,72.3,"W"],[13.6,72.3,15.2,73.3,"W"]],"urinals":[],"islands":[],"privacy":[12.5,65.92,14.2,66.08],"counter":[12.5,66.08,14.2,66.6],"basins":[[12.925,66.34],[13.775,66.34]]},
  {"num":"B","sex":"M","bounds":[67.6,65.6,71.0,72.6],"entrance":[69.6,65.6,1.4],"stalls":[[67.6,67.9,69.2,68.9,"E"],[67.6,68.9,69.2,69.9,"E"],[67.6,69.9,69.2,70.9,"E"],[67.6,70.9,69.2,71.9,"E"]],"urinals":[[70.75,68.35,"W",1],[70.75,69.25,"W",0],[70.75,70.15,"W",0],[70.75,71.05,"W",0],[70.75,71.95,"W",0]],"islands":[],"privacy":[68.6,66.52,70.9,66.68],"counter":[68.6,66.68,70.9,67.2],"basins":[[68.983,66.94],[69.75,66.94],[70.517,66.94]],"clean":[67.6,71.9,69.2,73.3],"polygon":[[69.2,71.9],[67.6,71.9],[67.6,73.3],[68.2,73.3],[68.2,72.6],[69.2,72.6]]},
  {"num":"B","sex":"F","bounds":[64.8,65.0,67.6,73.3],"entrance":[66.5,65.0,1.4],"stalls":[[64.8,67.3,66.4,68.3,"E"],[64.8,68.3,66.4,69.3,"E"],[64.8,69.3,66.4,70.3,"E"],[64.8,70.3,66.4,71.3,"E"],[64.8,71.3,66.4,72.3,"E"],[64.8,72.3,66.4,73.3,"E"]],"urinals":[],"islands":[],"privacy":[65.8,65.92,67.5,66.08],"counter":[65.8,66.08,67.5,66.6],"basins":[[66.225,66.34],[67.075,66.34]]}
],
'17F':[
  {"num":"B","sex":"M","bounds":[68.2,65.6,72.2,72.6],"entrance":[69.6,65.6,1.4],"stalls":[[70.6,67.8,72.2,68.8,"W"],[70.6,68.8,72.2,69.8,"W"],[70.6,69.8,72.2,70.8,"W"],[70.6,70.8,72.2,71.8,"W"]],"urinals":[[68.45,68.35,"E",1],[68.45,69.25,"E",0],[68.45,70.15,"E",0],[68.45,71.05,"E",0],[68.45,71.95,"E",0]],"islands":[],"privacy":[68.3,66.52,70.0,66.68],"counter":[68.3,66.68,70.0,67.2],"basins":[[68.725,66.94],[69.575,66.94]],"clean":[70.6,71.8,72.05,72.6],"polygon":[[70.6,71.8],[72.05,71.8],[71.42,72.4],[71.16,72.6],[70.6,72.6]]},
  {"num":"B","sex":"F","bounds":[64.8,65.0,68.2,73.3],"entrance":[66.5,65.0,1.4],"stalls":[[64.8,67.3,66.4,68.3,"E"],[64.8,68.3,66.4,69.3,"E"],[64.8,69.3,66.4,70.3,"E"],[64.8,70.3,66.4,71.3,"E"],[64.8,71.3,66.4,72.3,"E"],[64.8,72.3,66.4,73.3,"E"]],"urinals":[],"islands":[],"privacy":[65.8,65.92,68.1,66.08],"counter":[65.8,66.08,68.1,66.6],"basins":[[66.183,66.34],[66.95,66.34],[67.717,66.34]]}
],
'cinema':[
  {"num":1,"sex":"M","bounds":[55,48,60,57.5],"entrance":[55.8,48,1.4],"stalls":[[58.4,50.3,60.0,51.3,"W"],[58.4,51.3,60.0,52.3,"W"],[58.4,52.3,60.0,53.3,"W"],[58.4,53.3,60.0,54.3,"W"],[58.4,54.3,60.0,55.3,"W"],[58.4,55.3,60.0,56.3,"W"]],"pitch1910":0.86,"urinals":[[55.27,50.95,"E",1],[55.27,51.81,"E",0],[55.27,52.67,"E",0],[55.27,53.53,"E",0],[55.27,54.39,"E",0],[55.27,55.25,"E",0],[55.27,56.11,"E",0],[55.27,56.97,"E",0]],"islands":[],"privacy":[55.1,48.92,59.0,49.08],"counter":[55.1,49.08,59.0,49.6],"basins":[[55.49,49.34],[56.27,49.34],[57.05,49.34],[57.83,49.34],[58.61,49.34]],"clean":[58.4,56.3,60.0,57.5]},
  {"num":1,"sex":"F","bounds":[50.5,48,55,57.5],"entrance":[51.3,48,1.4],"stalls":[[50.5,50.3,52.0,51.33,"E"],[53.5,50.3,55.0,51.33,"W"],[50.5,51.33,52.0,52.36,"E"],[53.5,51.33,55.0,52.36,"W"],[50.5,52.36,52.0,53.39,"E"],[53.5,52.36,55.0,53.39,"W"],[50.5,53.39,52.0,54.41,"E"],[53.5,53.39,55.0,54.41,"W"],[50.5,54.41,52.0,55.44,"E"],[53.5,54.41,55.0,55.44,"W"],[50.5,55.44,52.0,56.47,"E"],[53.5,55.44,55.0,56.47,"W"],[50.5,56.47,52.0,57.5,"E"],[53.5,56.47,55.0,57.5,"W"]],"urinals":[],"islands":[],"privacy":[50.6,48.92,54.0,49.08],"counter":[50.6,49.08,54.0,49.6],"basins":[[51.025,49.34],[51.875,49.34],[52.725,49.34],[53.575,49.34]]},
  {"num":3,"sex":"M","bounds":[55,48,60,57.5],"entrance":[55.8,48,1.4],"stalls":[[58.4,50.3,60.0,51.3,"W"],[58.4,51.3,60.0,52.3,"W"],[58.4,52.3,60.0,53.3,"W"],[58.4,53.3,60.0,54.3,"W"],[58.4,54.3,60.0,55.3,"W"],[58.4,55.3,60.0,56.3,"W"]],"pitch1910":0.86,"urinals":[[55.27,50.95,"E",1],[55.27,51.81,"E",0],[55.27,52.67,"E",0],[55.27,53.53,"E",0],[55.27,54.39,"E",0],[55.27,55.25,"E",0],[55.27,56.11,"E",0],[55.27,56.97,"E",0]],"islands":[],"privacy":[55.1,48.92,59.0,49.08],"counter":[55.1,49.08,59.0,49.6],"basins":[[55.49,49.34],[56.27,49.34],[57.05,49.34],[57.83,49.34],[58.61,49.34]],"clean":[58.4,56.3,60.0,57.5]},
  {"num":3,"sex":"F","bounds":[50.5,48,55,57.5],"entrance":[51.3,48,1.4],"stalls":[[50.5,50.3,52.0,51.33,"E"],[53.5,50.3,55.0,51.33,"W"],[50.5,51.33,52.0,52.36,"E"],[53.5,51.33,55.0,52.36,"W"],[50.5,52.36,52.0,53.39,"E"],[53.5,52.36,55.0,53.39,"W"],[50.5,53.39,52.0,54.41,"E"],[53.5,53.39,55.0,54.41,"W"],[50.5,54.41,52.0,55.44,"E"],[53.5,54.41,55.0,55.44,"W"],[50.5,55.44,52.0,56.47,"E"],[53.5,55.44,55.0,56.47,"W"],[50.5,56.47,52.0,57.5,"E"],[53.5,56.47,55.0,57.5,"W"]],"urinals":[],"islands":[],"privacy":[50.6,48.92,54.0,49.08],"counter":[50.6,49.08,54.0,49.6],"basins":[[51.025,49.34],[51.875,49.34],[52.725,49.34],[53.575,49.34]]},
  {"num":2,"sex":"M","bounds":[54,24.8,60,31],"entrance":[54,25.6,1.4],"stalls":[[56.0,29.0,57.0,31.0,"S"],[57.0,29.0,58.0,31.0,"S"],[58.0,29.0,59.0,31.0,"S"]],"urinals":[[57.3,25.3,"W",0],[57.3,26.2,"W",0],[57.3,27.1,"W",0],[57.9,25.3,"E",0],[57.9,26.2,"E",0],[57.9,27.1,"E",0],[59.83,25.3,"W",0],[59.83,26.2,"W",0],[59.83,27.1,"W",1]],"islands":[[57.52,24.8,57.68,27.6]],"privacy":[54.92,24.9,55.08,26.8],"counter":[55.08,24.9,55.6,26.8],"basins":[[55.34,25.375],[55.34,26.325]],"clean":[59.0,29.0,60.0,31.0]},
  {"num":2,"sex":"F","bounds":[54,19,60,24.8],"entrance":[54,23.6,1.4],"stalls":[[56.4,23.2,57.6,24.8,"S"],[57.6,23.2,58.8,24.8,"S"],[58.8,23.2,60.0,24.8,"S"],[54.0,19.0,55.0,20.6,"N"],[55.0,19.0,56.0,20.6,"N"],[56.0,19.0,57.0,20.6,"N"],[57.0,19.0,58.0,20.6,"N"],[58.0,19.0,59.0,20.6,"N"],[59.0,19.0,60.0,20.6,"N"]],"urinals":[],"islands":[],"privacy":[54.92,22.4,55.08,24.7],"counter":[55.08,22.4,55.6,24.7],"basins":[[55.34,22.783],[55.34,23.55],[55.34,24.317]]},
  {"num":4,"sex":"M","bounds":[36.5,38.5,42,42],"entrance":[37.3,38.5,1.4],"stalls":[[39.1,38.5,40.07,40.0,"N"],[40.07,38.5,41.03,40.0,"N"],[41.03,38.5,42.0,40.0,"N"]],"urinals":[[38.65,41.75,"S",1],[39.55,41.75,"S",0],[40.45,41.75,"S",0],[41.35,41.75,"S",0]],"islands":[],"privacy":[36.6,39.42,38.1,39.58],"counter":[36.6,39.58,38.1,40.1],"basins":[[36.975,39.84],[37.725,39.84]],"clean":[36.5,40.8,38.0,42.0]},
  {"num":4,"sex":"F","bounds":[29,38.5,36.5,42],"entrance":[35.7,38.5,1.4],"stalls":[[34.0,40.5,35.0,42.0,"S"],[33.0,40.5,34.0,42.0,"S"],[32.0,40.5,33.0,42.0,"S"],[31.0,40.5,32.0,42.0,"S"],[30.0,40.5,31.0,42.0,"S"],[29.0,40.5,30.0,42.0,"S"]],"urinals":[],"islands":[],"privacy":[35.0,39.42,36.4,39.58],"counter":[35.0,39.58,36.4,40.1],"basins":[[35.35,39.84],[36.05,39.84]],"clean":[35.0,40.7,36.5,42.0]}
],
'terrace4':[
  {"num":"4F","sex":"M","bounds":[25.6,40.2,29.5,52],"entrance":[26.5,52,1.4],"stalls":[[27.9,48.7,29.5,49.7,"W"],[27.9,47.7,29.5,48.7,"W"],[27.9,46.7,29.5,47.7,"W"],[27.9,45.7,29.5,46.7,"W"],[27.9,44.7,29.5,45.7,"W"],[27.9,43.7,29.5,44.7,"W"],[27.9,42.7,29.5,43.7,"W"]],"urinals":[[25.85,49.25,"E",1],[25.85,48.35,"E",0],[25.85,47.45,"E",0],[25.85,46.55,"E",0],[25.85,45.65,"E",0],[25.85,44.75,"E",0]],"islands":[],"privacy":[25.7,50.92,28.5,51.08],"counter":[25.7,50.4,28.5,50.92],"basins":[[26.167,50.66],[27.1,50.66],[28.033,50.66]],"clean":[27.9,40.2,29.5,42.7]},
  {"num":"4F","sex":"F","bounds":[22.5,40.2,25.6,52],"entrance":[24.8,52,1.4],"stalls":[[22.5,48.7,24.1,49.7,"E"],[22.5,47.7,24.1,48.7,"E"],[22.5,46.7,24.1,47.7,"E"],[22.5,45.7,24.1,46.7,"E"],[22.5,44.7,24.1,45.7,"E"],[22.5,43.7,24.1,44.7,"E"],[22.5,42.7,24.1,43.7,"E"],[22.5,41.7,24.1,42.7,"E"]],"urinals":[],"islands":[],"privacy":[23.5,50.92,25.5,51.08],"counter":[23.5,50.4,25.5,50.92],"basins":[[24.0,50.66],[25.0,50.66]],"clean":[22.5,40.2,24.1,41.7]}
],
'terrace6':[
  {"num":"6F","sex":"M","bounds":[22.6,40.1,25.75,52.4],"entrance":[24.9,52.4,1.4],"stalls":[[22.6,45.5,24.2,46.5,"E"],[22.6,44.5,24.2,45.5,"E"],[22.6,43.5,24.2,44.5,"E"],[22.6,42.5,24.2,43.5,"E"],[22.6,41.5,24.2,42.5,"E"]],"urinals":[[25.3,49.0,"W",1],[25.3,48.1,"W",0],[25.3,47.2,"W",0]],"islands":[],"privacy":[22.6,50.47,24.85,50.63],"counter":[22.6,50.63,24.85,51.07],"basins":[[23.2,50.85],[24.3,50.85]],"clean":[22.6,40.1,24.2,41.5]},
  {"num":"6F","sex":"F","bounds":[25.85,40.1,29.45,52.4],"entrance":[27.1,52.4,1.4],"stalls":[[27.85,48.9,29.45,49.9,"W"],[27.85,47.9,29.45,48.9,"W"],[27.85,46.9,29.45,47.9,"W"],[27.85,45.9,29.45,46.9,"W"],[27.85,44.9,29.45,45.9,"W"],[27.85,43.9,29.45,44.9,"W"],[27.85,42.9,29.45,43.9,"W"],[27.85,41.9,29.45,42.9,"W"]],"urinals":[],"islands":[],"privacy":[25.85,50.47,28.55,50.63],"counter":[25.85,50.63,28.55,51.07],"basins":[[26.4,50.85],[27.6,50.85]],"clean":[27.85,40.1,29.45,41.9]}
],

}

// A single builder in kit11. The circulation shell of retail levels is in
// section12 / the food hall. The cinema & terrace shells belong to this module.
// R19.3. One interaction layer per mounted floor. All points are in kit11 plan metres.
function controls193(C){
 if(C.autoWC193)return
 const T=C.THREE
 C.autoWC193=[]
 const active=new Set()
 C.startWC193=(d,open,now=performance.now())=>{
  d.phase193={open,from:d.open,start:now,duration:Math.max(80,(open?740:820)*Math.abs(open-d.open))}
  active.add(d);C.wakeWC193?.()
 }
 C.tickWC193=(now=performance.now())=>{
  if(!active.size)return
  for(const d of active){
   const a=d.phase193
   if(!a)continue
   // Do not close through a pedestrian who is still crossing the sill.
   if(!a.open&&C.nav?.actors.some(q=>Math.abs((q.h||0)-d.h)<1.4&&Math.hypot(q.x-d.x,q.y-d.y)<.91)){
    C.startWC193(d,1,now);continue
   }
   const k=Math.min(1,Math.max(0,(now-a.start)/a.duration))
   d.setOpen(a.from+(a.open-a.from)*k*k*(3-2*k))
   if(k===1){
    if(a.open&&now>=a.start+a.duration+5200)C.startWC193(d,0,now)
    if(!a.open){active.delete(d);d.phase193=null}
   }
  }
  if(active.size)C.wakeWC193?.()
 }
 C.bindWC193=(canvas,getCamera,wake)=>{
  C.unbindWC193?.()
  C.wakeWC193=wake
  let down=null
  function pointer(e){
   if(e.type==='pointercancel'||e.isPrimary===false||!C.scene.visible||C.photoExterior||
      (globalThis.PARKING&&globalThis.PARKING.floor?.C!==C)){down=null;return}
   if(e.type==='pointerdown'){
    down=e.button===0?[e.pointerId,e.clientX,e.clientY,e.timeStamp]:null
    return
   }
   if(!down||down[0]!==e.pointerId)return
   if(Math.hypot(down[1]-e.clientX,down[2]-e.clientY)>7||e.timeStamp-down[3]>560){down=null;return}
   if(e.type!=='pointerup')return
   down=null
   const camera=getCamera(),r=canvas.getBoundingClientRect()
   if(!camera||!r.width||!r.height)return
   const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld)
   const pixels=r.height*camera.zoom/(camera.top-camera.bottom)
   if(pixels<15)return
   const test=new T.Vector3()
   let best=Math.max(22,Math.min(64,pixels*.145)),found=null
   for(const d of C.autoWC193){
    if(!C.groups[d.zone]?.visible)continue
    for(const [x,y,h] of d.buttons){
     test.set(x,h,-y).applyMatrix4(vp)
     if(Math.abs(test.z)>1)continue
     const distance=Math.hypot(r.left+(1+test.x)*r.width/2-e.clientX,r.top+(1-test.y)*r.height/2-e.clientY)
     if(distance<=best){best=distance;found=d}
    }
   }
   if(found){e.wc193=true;found.press()}
  }
  const types=['pointerdown','pointermove','pointerup','pointercancel']
  for(const name of types)canvas.addEventListener(name,pointer,true)
  C.unbindWC193=()=>{
   for(const name of types)canvas.removeEventListener(name,pointer,true)
   C.wakeWC193=null;down=null;active.clear()
  }
 }
}
// Keep the compact cinema closet hardware, moulds, basins and accessible
// buttons. Use a separate immutable footprint schedule on ground level.
function cinemaWC199(){
 const result=[]
 for(const base of wc13Rooms.cinema.filter(a=>a.num===1)){
  const moved=JSON.parse(JSON.stringify(base)),walk=(a,b=false)=>{
   if(typeof a[0]==='number'){a[1]+=.5;if(b)a[3]+=.5}
   else for(const p of a)walk(p,b)
  }
  for(const k of ['entrance','urinals','basins'])walk(moved[k])
  for(const k of ['bounds','islands','privacy','counter','stalls','clean'])if(moved[k])walk(moved[k],true)
   // Existing rooms and numbers of fixtures remain intact. The screen
   // face starts 1.58 m inside the opening, and the turn around its end
   // is wider than the avatar grid radius (0.31 m) on both sides.
   for(const key of ['counter','privacy']){
    const b=moved[key]
    b[1]+=.66;b[3]+=.66;b[2]-=.20
   }
   for(let j=0;j<moved.basins.length;j++){
    const b=moved.basins[j],q=moved.privacy
    b[0]=q[0]+(j+.5)*(q[2]-q[0])/moved.basins.length;b[1]+=.66
   }
   const project=y=>51.66+(y-50.8)*(58-51.66)/(58-50.8)
   for(const r of [...moved.stalls,...moved.islands,...(moved.clean?[moved.clean]:[])]){
    r[1]=project(r[1]);r[3]=project(r[3])
   }
   moved.urinals.forEach((q,i)=>q[1]=51.82+.8*i)
   if(moved.urinals.length)moved.pitch1910=.8
  if(moved.sex==='F')moved.bounds[0]=50.35
  if(moved.sex==='M'){
    for(const b of moved.stalls)b[2]=Math.min(b[2],59.842)
    if(moved.clean)moved.clean[2]=59.842
   }
   result.push(moved)
 }
 result.push(
 {num:2,sex:'F',bounds:[55,11.7,60,18],entrance:[55,15.1,1.8],
  stalls:Array.from({length:5},(_,i)=>[58.34,12.8+i*1.03,59.842,13.83+i*1.03,'W']),
  urinals:[],islands:[],privacy:[56.11,13.96,56.27,16.27],counter:[56.27,13.96,56.81,16.27],basins:[[56.54,14.36],[56.54,15.12],[56.54,15.88]]},
 {num:2,sex:'M',bounds:[55,18,60,23],entrance:[55,20.9,1.8],
  stalls:[[58.33,20.74,59.842,21.82,'W'],[58.33,21.82,59.842,22.92,'W']],
  urinals:[[58.42,18.25,'N',0],[59.39,18.25,'N',1]],islands:[],
  privacy:[56.1,19.89,56.26,21.91],counter:[56.26,19.89,56.8,21.91],basins:[[56.53,20.38],[56.53,21.35]]}
 )
 for(const bank of result.filter(o=>o.num===2)){
  // Public 1F cinema bank 2. Compact rear basin deck keeps the full
  // door swing and at least 1.53 m in front of every cubicle.
  bank.privacy[0]=56.32;bank.privacy[2]=bank.counter[0]=56.48
  bank.counter[2]=56.794;bank.compact1910=true
  for(const b of bank.basins)b[0]=56.637
 }
 return result
}
// R19.10 | north service banks. The entrance and the back of the last
// compartment are fixed. Keep a continuous rear counter on the privacy screen.
function alignPrivacy1910(banks,key){
 // The four 11F rooms are only four metres deep. Keep a short privacy
 // screen on the entry axis but move the washstand to the side wall.
 if(key==='11F'&&banks)return banks.map(source=>{
  const r=JSON.parse(JSON.stringify(source)),east=r.num==='동',male=r.sex==='M'
  const mirror=x=>east?80-x:x, fix=v=>Math.round(v*1e5)/1e5
  const rect=(a,b,c,d)=>[mirror(east?c:a),b,mirror(east?a:c),d].map(fix)
  const Y=r.entrance[1],outer=male?7.555:10.432,inner=outer-.16
  const start=Y-(male?1.706:1.488),end=Y-.07
  r.screen1910=rect(male?4.264:7.688,Y-1.585,male?5.87:9.152,Y-1.532)
  r.privacy=rect(inner,start,outer,end)
  r.counter=rect(inner-.314,start,inner,end)
  r.basins=r.basins.map((_,i)=>[fix(mirror(inner-.157)),fix(start+(i+.5)*(end-start)/r.basins.length)])
  r.compact1910=true
  return r
 })
 if(!banks||!(banks===wc13Rooms.standard||key==='17F'))return banks
 const m=n=>Math.round(n*1e5)/1e5
 return banks.map(source=>{
  const r=JSON.parse(JSON.stringify(source))
  const [x,,X]=r.privacy,Y=m(r.entrance[1]+1.532)
  r.privacy=[x,Y,X,m(Y+.16)]
  r.counter=[x,m(Y+.16),X,m(Y+.474)]
  r.basins=r.basins.map(([u])=>[u,m(Y+.317)])
  r.compact1910=true
  const n=r.stalls.length,top=r.stalls[n-1][3]
  r.stalls=r.stalls.map(([a,,b,,face],i)=>[a,m(top-(n-i)*.9),b,m(top-(n-1-i)*.9),face])
  if(r.urinals.length){
   const end=r.urinals[r.urinals.length-1][1]
   r.pitch1910=.8
   r.urinals=r.urinals.map(([a,,face,child],i)=>[a,m(end-(r.urinals.length-i-1)*r.pitch1910),face,child])
  }
  return r
 })
}
function wc13(C,key,hOverride){
 const movieBanks=key==='cinema'&&C.ground199
 const current=window.sectionFloors12?.[parseInt(key)-1]
 const revised=key.endsWith('F')&&(current?.a20||current?.wc20)
 const sourceRooms=revised?wc13Rooms.standard:movieBanks?cinemaWC199():key==='12F'?[]:wc13Rooms[key]||(/^(?:[1-9]|10|1[3-6])F$/.test(key)?wc13Rooms.standard:null)
 const rooms=alignPrivacy1910(sourceRooms,revised?'2F':key)
 if(revised)for(const r of rooms){
  r.bounds[1]=65.6;r.bounds[3]=r.sex==='F'?74.7:73.85
  r.entrance[1]=65.6
  for(const a of [r.privacy,r.counter]){let d=67.132-r.privacy[1];if(a===r.counter)d=67.292-a[1];a[1]+=d;a[3]+=d}
  r.basins.forEach(p=>p[1]=67.449)
  if(r.sex==='F'){r.stalls.forEach(p=>{p[1]+=.72;p[3]+=.72})}
  if(r.clean){r.clean[1]=r.stalls.at(-1)[3];r.clean[3]=r.clean[1]+.7}
 }
 if(!rooms)return []
 const results=C.wc13||(C.wc13=[])
 if(results.some(r=>r.key===key))return results.filter(r=>r.key===key)
 const T=C.THREE,retail=key!=='cinema'&&!key.startsWith('terrace'),under=key==='B1'
 const {layer,box,cyl,plane,bar,glow,ao,light,wall,obstacle,tally}=C
 const bronze='#8C6A43',navy='#1F2A44',chrome='#C9CCCF',porcelain='#F4F2EE',metal='#B89B6A'
 const lamp=glow('#FFE5B9',1.07),lightEdge=glow('#FFF4DB',.93)
 const bowlCache=new Map(),axis={N:[0,1],E:[1,0],S:[0,-1],W:[-1,0]},other={S:'N',W:'E',N:'S',E:'W'}
 const round=v=>Math.round(v*1e4)/1e4,centre=([x,y,X,Y])=>[(x+X)/2,(y+Y)/2]
 const union=rects=>[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...rects.map(v=>v[i])))
 const levelHeight=hOverride??(under?-5:retail?window.JYP_DATA.levels[parseInt(key,10)-1]:key==='terrace4'?17:key==='terrace6'?26:0)
 const annex={1:[[50.5,46,60,57.5]],3:[[50.5,46,60,57.5]],2:[[54,19,60,31]],4:[[29,38.5,42,42],[44,38.5,46,42]],'4F':[[22.5,40.2,29.5,52],[52,56.2,54.2,58.4]],
   '6F':[[22.6,40.1,29.45,52.4],[50.55,45.7,52.85,47.9],[53,45.7,55.3,47.9]]}
 // The normal points out of the fixture, u to the observer's right.
 const south197=retail&&!under&&window.sectionFloors12?.[parseInt(key)-1]?.plan197?.accessible.find(e=>e.name.endsWith('(남측)'))
 const east197=retail&&!under&&window.sectionFloors12?.[parseInt(key)-1]?.plan197?.accessible.find(e=>e.name.endsWith('(동측)'))
 const groups197=!revised&&key==='12F'?['A']:[...new Set(rooms.map(r=>r.num))]
 if(movieBanks){annex[1]=[[50.35,48.5,60,58]];annex[2]=[[55,11.7,59.40,18],[59.40,14,60,18],[55,18,60,23]];annex[4]=[[43.6,38.5,46,41.6]];groups197.push(4)}
 if(south197)groups197.push('S197')
 if(east197)groups197.push('E197')
 for(const num of groups197){
  const banks=rooms.filter(r=>r.num===num),zone=retail?(under?'gate':'slice'):key!=='cinema'?'roof':num===3?'high':num===4?'main':'low'
  const H=num===3?7:levelHeight,roof=zone==='roof',up=roof||num===3
  const h=H+(roof?.043:.018),cap=retail?2.82:3
  const tile199=key==='1F',floor=tile199||movieBanks?'#CFC8BC':retail?'#CFC6B6':up?'#4E4A47':'#8E8A84',grout=tile199||movieBanks?'#BDB5A9':retail?'#B8AE9C':up?'#3E3B38':'#7A7670',
        stone=tile199?'#D9D1C3':retail?'#E4DCCD':up?'#E9E4DA':'#CFC6B8',seam=retail?'#B8AE9C':up?'#D6D0C4':'#BDB3A4',
        doorColor=tile199?'#5B4636':retail?'#E4DCCD':up?'#4A4F57':navy,marble=up?'#EDEAE3':'#EDE6DA'
  const footprints=num==='E197'?[east197.room]:num==='S197'?[south197.room]:!revised&&key==='12F'?[[15.55,36.94,18.09,39.48]]:retail?banks.map(r=>r.bounds):annex[num]
  const a17=[71,65.6,73.2,67.8]
  const data={key,num,level:H,bounds:union(!revised&&key==='17F'?[...footprints,a17,[73.2,62.6,75.99,67.8]]:footprints),rooms:banks,
    female:0,male:0,urinal:0,dryer:0,childUrinal:0,washM:0,washF:0,washChild:0,cleaning:0,accessible:0,change:0,
    screens:[],doors:[],basins:[],family:[],warnings:[]}
  if(num===4)data.warnings.push('남 3칸 폭 0.965~0.970 m, 청소칸은 줄과 분리')
  if(roof){
   data.footprints=footprints
   data.bounds=footprints[0] // detached annexes have their own bounds
   data.familyRooms=0
  }
  results.push(data);tally('restrooms')
  function count(k){data[k]++;tally('wc'+num+'_'+k)}
  const seen=new Set()
  layer(zone)
  function along(x,y,f){
   const [a,b]=axis[f],p=(u=0,v=0,z=0)=>[x-b*u+a*v,y+a*u+b*v,h+z],theta=Math.atan2(a,-b)
   return {p,a,b,f,theta,
    B:(u,v,z,w,d,H,c)=>box(...p(u,v,z),a?d:w,a?w:d,H,c),
    V:(u,v,z,w,H,c)=>plane(...p(u,v,z),w,H,f,C.mtl(c)),
    A:(u,v,z,w,d,o)=>{let [X,Y,Z]=p(u,v,z);return ao(X,Y,Z,a?d:w,a?w:d,o)},
    L:(u,v,z,w,d,o)=>{let [X,Y,Z]=p(u,v,z);return light(X,Y,Z,a?d:w,a?w:d,'#FFE5B9',o)}
   }
  }
  function block([x,y,X,Y]){if(zone==='low'||zone==='main')obstacle((x+X)/2,(y+Y)/2,X-x,Y-y)}
  function flat([x,y,X,Y],z,c){if(X>x&&Y>y)plane((x+X)/2,(y+Y)/2,h+z,X-x,Y-y,'U',C.mtl(c))}
  function slab([x,y,X,Y],z,H,c){return box((x+X)/2,(y+Y)/2,h+z,X-x,Y-y,H,c)}
  function paving(r){
   const [x,y,X,Y]=r,dx=retail||up?.6:1.2
   slab(r,-.04,.04,floor)
   for(let i=x+dx;i<X-.03;i+=dx)flat([i-.0015,y,i+.0015,Y],.002,grout)
   for(let i=y+.6;i<Y-.03;i+=.6)flat([x,i-.0015,X,i+.0015],.0021,grout)
  }
  // Distinct, softly rounded inner and outer ceramic profiles share indexed
  // geometry. Vertex occlusion keeps the inner lip legible from directly above.
  function turnedCeramic(type,far){
   const id=type+(far?'-far':'')
   let g=bowlCache.get(id)
   if(!g){
    let P=[],K=[],I=[],n=far?8:14
    const rings=far?[[.64,-.97,.59],[1,0,1],[.68,.022,.89],[.001,type==='sink'?.012:-.39,.34]]
     :type==='sink'?[[.7,-.35,.65],[1,-.04,.87],[.99,.1,1],[.84,.12,.96],[.73,.013,.56],[.2,.011,.7],[.001,.012,.27]]
      :[[.52,-.99,.49],[.87,-.59,.79],[1,-.12,.91],[.98,.01,1],[.72,.035,.98],[.64,-.15,.72],[.35,-.47,.35],[.001,-.48,.29]]
    for(let j=0;j<rings.length;j++){
     let [radius,z0,k]=rings[j]
     for(let i=0;i<n;i++){
      const t=i/n*Math.PI*2,index=j*n+i,next=j*n+(i+1)%n
      P.push(Math.cos(t)*radius,z0,Math.sin(t)*radius)
      K.push(k,k,k)
      if(j)I.push(index-n,index,next,next,next-n,index-n)
     }
    }
    g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
    g.setIndex(I);g.computeVertexNormals();bowlCache.set(id,g)
   }
   return g
  }
  // 벽걸이 소변기 몸통. 가로 x(±0.18), 앞으로 z(0~0.32), 높이 0 = 앞턱.
  function urinalForm(){
   let g=bowlCache.get('urinal')
   if(g)return g
   const P=[],K=[],I=[],n=8,put=(x,y,z,k)=>{P.push(x,y,z);K.push(k,k,k);return P.length/3-1}
   const ring=(w,d,y,k,z0=0)=>{const r=[];for(let i=0;i<=n;i++){const t=Math.PI*i/n;r.push(put(w*Math.cos(t),y,z0+d*Math.sin(t),k))}return r}
   const skin=(a,b)=>{for(let i=0;i<n;i++)I.push(a[i],b[i],b[i+1],a[i],b[i+1],a[i+1])}
   const L=[ring(.07,.10,-.23,.62),ring(.145,.235,-.15,.80),ring(.176,.31,-.05,.95),ring(.18,.32,0,1),ring(.148,.262,.004,1,.03),ring(.125,.20,-.05,.70,.035)]
   for(let i=1;i<L.length;i++)skin(L[i-1],L[i])
   for(let i=1;i<n;i++)I.push(L[5][0],L[5][i],L[5][i+1]) // 안쪽 바닥
   const block=(x,X,z,Z,y,Y,Zt,k)=>{ // 앞면이 위로 갈수록 벽 쪽으로 눕는 덩이
    const v=[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[x,Y,z],[X,Y,z],[X,Y,Zt],[x,Y,Zt]]
    for(const [q,m]of [[[4,7,6,5],1.04],[[3,2,6,7],k],[[0,3,7,4],k*.92],[[2,1,5,6],k*.92]]){const e=q.map(i=>put(...v[i],m));I.push(e[0],e[1],e[2],e[0],e[2],e[3])}
   }
   block(-.17,.17,0,.066,-.02,.70,.066,.95)
   for(const e of [-1,1])block(e<0?-.18:.142,e<0?-.142:.18,0,.24,-.01,.70,.10,.97)
   block(-.18,.18,0,.10,.70,.735,.09,1)
   g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3))
   g.setIndex(I);g.computeVertexNormals();bowlCache.set('urinal',g)
   return g
  }
  function basin(frame,u,v,z,rx,ry,dh,type){
   const m=new T.Mesh(turnedCeramic(type,false),C.mtl(porcelain))
   m.userData.farGeo=turnedCeramic(type,true)
   const [xx,yy,zz]=frame.p(u,v,z)
   m.scale.set(rx,dh,ry);m.position.set(xx,zz,-yy)
   m.rotation.y=frame.theta
   C.add(m)
  }
  function toilet(frame,v,accessible=false){
   const {B,V,A,p}=frame
   A(0,v,.002,.85,1.06,.59)
   B(0,v-.283,.135,.355,.17,.587,porcelain)
   V(0,v-.195,.635,.14,.063,chrome)
   B(0,v-.034,.06,.237,.298,.135,porcelain)
   basin(frame,0,v,accessible?.46:.425,accessible?.22:.197,.287,.32,'wc')
   B(0,v-.242,.721,.358,.143,.014,porcelain)
   cyl(...p(0,v-.249,.736),.033,.005,chrome,8)
  }
  function icon(x,y,z,f,types,hang=false,thickness=.035){
   const {p,B}=along(x,y,f),w=.308*types.length
   B(0,0,z-.146,w,thickness,.292,bronze)
   if(hang)for(let k of [-1,1])B(k*w*.35,0,z+.145,.015,.018,cap-z-.145,bronze)
   C.label('wc13.'+types,...p(0,thickness*.5+.002,z),w-.017,.272,f,(g,W,H)=>{
    g.fillStyle=navy;g.fillRect(0,0,W,H);g.scale(W/(types.length*100),H/100);g.strokeStyle=g.fillStyle='#F4F2EE';g.lineCap='round';g.lineWidth=7
    for(let i=0;i<types.length;i++){
     const type=types[i]
     g.save();g.translate(i*100,0)
     function line(...pairs){g.beginPath();pairs.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
     g.beginPath();g.arc(50,19,8,0,Math.PI*2);g.fill()
     if(type==='A'){
      line([47,33],[49,54],[71,54],[79,71]);line([49,42],[65,42]);g.beginPath();g.arc(44,61,21,.2,4.3);g.stroke()
     }else{
      const female=type==='F'
      line([31,54],[39,33],[61,33],[69,54])
      if(female){g.beginPath();g.moveTo(50,22);g.lineTo(66,66);g.lineTo(34,66);g.fill()}else g.fillRect(39,32,22,28)
      for(const dx of [-6,6])line([50+dx,52],[50+dx,83])
     }
     g.restore()
    }
   })
  }
  function wcWall(m){m.userData.wall18=true;return m}
  function edgeWall(x,y,X,Y,t=.108,H0=cap){
   // True metre extents. Terminal faces meet at an edge, not a double panel.
   wall(x,y,X,Y,h,H0,stone,t)
   const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),a=Math.atan2(dy,dx)
   wcWall(box((X+x)/2,(Y+y)/2,h+.006,len,t+.013,.082,seam,a))
   wcWall(box((X+x)/2,(Y+y)/2,h+H0-.021,len,t+.002,.021,stone,a))
   if(roof)for(let z=.3;z<H0-.01;z+=.3)wcWall(box((x+X)/2,(y+Y)/2,h+z,len,t+.001,.003,seam,a))
   for(let s=.6;s<len-.01;s+=.6)wcWall(box(x+dx*s/len,y+dy*s/len,h+.09,.003,t+.0015,H0-.1,seam,a))
  }
  function run(vertical,k,a,b,holes=[]){
   const segment=(x,X)=>{if(X-x>.005)vertical?edgeWall(k,x,k,X):edgeWall(x,k,X,k)}
   for(const [mid,width] of holes){
    let l=mid-width/2,r=mid+width/2
    segment(a,l);a=r
    box(vertical?k:mid,vertical?mid:k,h+2.35,vertical?.105:width,vertical?width:.105,cap-2.35,stone)
   }
   segment(a,b)
  }
  function ceiling(areas){
   layer(zone+'Lid')
   for(let [a,b,c,d] of areas){
    box((a+c)/2,(b+d)/2,H+3,c-a,d-b,.08,'#F3EEE4')
    for(let x=a+1.1;x<c-.32;x+=2.74)for(let y=b+1.47;y<d-.34;y+=2.69){
     cyl(x,y,H+2.976,.103,.024,chrome,8);cyl(x,y,H+2.974,.093,.003,lamp,8)
    }
    if(!movieBanks&&typeof fireKit12==='function'){
     const F=fireKit12(C)
     F.head(a,b,c,d,H+3)
     if(roof){
      // Detector and lamp locations in the west WC belong to its lower soffit.
      const main=a<30
      if(main&&num==='4F'){F.alarm(26,42.26,H+3);F.em(24.4,41.11,H+3)}
      else if(main){F.alarm(24.15,43,H+3);F.alarm(27.75,49.5,H+3);F.em(24.4,41.11,H+3)}
      else{F.alarm((a+c)/2,(b+d)/2,H+3);F.em(a+.43,b+.44,H+3)}
     }else{F.alarm((a+c)/2+.22,(b+d)/2+.23,H+3);F.em(a+.49,b+.44,H+3);F.em(c-.49,d-.44,H+3)}
    }
   }
   layer(zone)
  }


  // R19.3: two translating leaves, with telescopic pockets at the three 17F openings.
  function slider193(rect,x,y,face,w,id,opt={}){
   controls193(C)
   const role=opt.role||'A',family=role==='family',F=role==='F',M=role==='M'
   const pocket=F?1:M||family?-1:0
   if(family){
    // D21 cut is 1.20. A 20 cm return leaves a 1.00 m passage and two
    // 0.50 m panels within the surveyed 0.55 m pocket west of the opening.
    x-=.10;w=1
    wcWall(box(x+.603,y,h,.194,.108,2.35,stone))
   }
   const {p,B,a,b}=along(x,y,face),half=w*.5,leaves=[],buttons=[]
   const pad=F?[72.2,63.65]:M?[72.2,64.72]:family?[72.01,64.72]:[x+a*.95,y+b*.95]
   // The cinema return walls project into the outer track at x=59 and 45.
   const inner=M||key==='cinema'&&face==='S'
   const compact=key==='cinema'&&face==='S'
   const dark='#2E5A47',ring='#1E5AA8',ivory='#F7F4E8'
   function glyph(type){
    return (g,W,H)=>{
     g.scale(W/100,H/100)
     g.strokeStyle=g.fillStyle=ivory;g.lineCap='round';g.lineJoin='round'
     const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
     function line(w,...v){g.beginPath();g.lineWidth=w;for(let i=0;i<v.length;i+=2)i?g.lineTo(v[i],v[i+1]):g.moveTo(v[i],v[i+1]);g.stroke()}
     function person(x,y,k,skirt){
      g.save();g.translate(x,y);g.scale(k,k)
      dot(0,10,8);line(7,-19,49,-12,26,12,26,19,49)
      if(skirt){g.beginPath();g.moveTo(0,18);g.lineTo(18,59);g.lineTo(-18,59);g.fill()}
      else g.fillRect(-10,24,20,34)
      for(let s of [-6,6])line(7,s,54,s,78)
      g.restore()
     }
     if(type==='family'||type==='family198'){person(25,11,.90,false);person(76,11,.90,true);person(50,43,.51,false);return}
     if(type==='F'||type==='M'){person(22,8,1,type==='F');g.translate(39,12);g.scale(.67,.82)}
     dot(42,16,9)
     line(8,41,32,46,55,72,55,83,75);line(7,43,39,63,39)
     g.beginPath();g.lineWidth=8;g.arc(39,62,23,.16,4.31);g.stroke()
    }
   }
   for(const k of [-1,1]){
    B(k*(half+.015),0,0,.03,.124,2.264,bronze)
    // Hall 4 has a 0.43 m return, and the east aisle has a fixed light. Pairs of
    // 225 mm nested leaves park inside the existing side walls.
    for(const row of compact?[0,1]:[0]){
     const span=compact?half*.5:half,u=k*span*(.5+row),parts=[]
     const distance=compact?k*(half+span*.5+.006)-u:pocket?pocket*(half*1.5+(F?.003:.012))-u:k*(half+.002)
     const front=!pocket||k===-pocket
     const v=(inner?-1:1)*(front&&pocket||row?.139:.088)
     function piece(m,u,v){m.userData.wc193=true;parts.push({m,u,v})}
     function part(U,V,z,W,D,Z,c){piece(B(U,V,z,W,D,Z,c),U,V)}
     part(u,v,.019,span,.036,2.24,dark)
     part(u-k*(span*.5-.009),v,.021,.016,.040,2.234,'#B49866')
     part(u,v+.020,.034,span-.021,.004,.091,'#B4B9B7')
     part(u,v-.020,.034,span-.021,.004,.091,'#B4B9B7')
     if(!row&&!(key==='15F'&&role==='A')&&(pocket?M?!front:front:k>0)){
      const t=compact?.182:role==='A'?.225:.33
      piece(C.label('wc193.door.'+role,...p(u,v+.022,1.415),t,role==='A'?t:.27,face,glyph(role)),u,v+.022)
     }
     leaves.push({k,parts,width:span,distance})
    }
   }
   // Header, short upper cover and warning beacon. Nothing crosses the sill.
   const rail=pocket||compact?1.5*w+.068:Math.min(2*w+.04,a?rect[3]-rect[1]:rect[2]-rect[0])
   const track=(inner?-1:1)*(pocket||compact?.112:.087)
   B(pocket*w*.25,track,2.269,rail,pocket||compact?.12:.084,.078,bronze)
   B(0,0,2.268,w+.046,.115,.082,stone)
   B(0,.109,2.285,.098,.118,.032,bronze)
   B(0,.18,2.286,.162,.035,.038,navy)
   B(0,.204,2.291,.074,.02,.028,glow('#F2A237',1.1))
   if(pocket){
    const n=family?10:9
    for(let i=0;i<n;i++)for(let j=0;j<3;j++)
     cyl(...p((i-(n-1)/2)*.089,.312+j*.068,-.012),.021,.008,'#F2C200',8,.018)
   }
   for(const outer of [true,false]){
    // Pushplates and leaves use different depths, even at 100% opening.
    const u=outer?(F?-.63:M?-.5:half+.152):(F?-.59:M?-.68:half+.152)
    const v=outer?(F?.12:M?.20:family?.12:inner?.107:.165):M||compact?-.229:inner?-.165:-.107
    const r=outer&&M?.046:outer&&F?.067:.081,s=outer?1:-1
    const suspended=outer?!inner&&!pocket:inner
    if(suspended){
     const far=v-s*.041
     B(u,far,1.014,.032,.021,1.271,bronze)
     B(u,far-s*.024,2.272,.058,.072,.026,bronze)
    }else{
     const back=Math.abs(v)-.035
     B(u,s*(back+.05)/2,.855,r*.85,back-.05,.09,chrome)
    }
    B(u,v-s*.033,.786,2*r+.005,.021,.232,navy)
    bar(...p(u,v-s*.023,.90),...p(u,v-s*.011,.90),r,chrome,16)
    bar(...p(u,v-s*.011,.90),...p(u,v-s*.003,.90),r*.91,ring,20)
    C.label('wc193.push.'+(family?'family':'A'),...p(u,v,.90),r*1.36,r*1.36,outer?face:other[face],glyph(family?'family':'A'))
    buttons.push(p(u,v,.90))
   }
   if(!family&&!roof&&!(role==='A'&&(key==='14F'||key==='17F'))){const extra=(retail&&!under&&key!=='17F'&&role==='A')?.484:0;icon(...p(-extra,.089,0).slice(0,2),2.515,face,role==='A'?'A':role+'A')}
   const d={id,key,num,zone,x,y,h,w,face,kind:'auto',role,privateWC:true,occupied:false,open:0,buttons,pad,leaves,
    press(){if(!this.occupied)C.startWC193(this,this.phase193?1-this.phase193.open:this.open>.5?0:1)},
    setOpen(v){
     const t=Math.max(0,Math.min(1,Number(v)||0))
     if(this.open===t)return
     this.open=t
     for(const {distance,parts} of leaves)for(const part of parts){
      const q=p(part.u+t*distance,part.v)
      part.m.position.x=q[0];part.m.position.z=-q[1]
      part.m.updateMatrix();part.m.userData.rewrite?.()
     }
     C.wakeWC193?.(true)
    }
   }
   C.doors.push(d);C.autoWC193.push(d)
   return d
  }
  function accessible(rect,x,y,face,w=.90,family198=false){
   const [l,s,r,n]=rect,entry=along(x,y,face),{p,B}=entry
   const width=entry.a?n-s:r-l,depth=entry.a?r-l:n-s
   const id='WC-'+key+'-'+num+'-A'+(data.accessible+1),occupied=false
   const opening193=slider193(rect,x,y,face,w,id,key==='17F'?{role:'family'}:family198?{role:'family198'}:{})
   count(family198?'familyRooms':'accessible');count('change')
   if(roof){
    const title=family198?'가족 화장실':'장애인 화장실'
    C.text(title,...p(0,.07,2.535),.94,.205,face,'#F4F2EE',navy)
   }
   // A compact wall-hung pan and basin share the rear service wall. One
   // grab rail is folded up. No wall, pan or rim projects into the turn.
   // Fixtures follow the room, not the door: an off-centre door used to push the pan or basin into the side wall.
   const mid=entry.a?((s+n)/2-y)*entry.a:(x-(l+r)/2)*entry.b
   const seat=mid+width/2-.455,sink=mid-width/2+.43,back=-depth+.067
   B(seat,back+.037,.209,.38,.073,.68,stone)
   B(seat,back+.14,.218,.289,.23,.207,porcelain)
   basin(entry,seat,back+.319,.452,.196,.242,.268,'wc')
   B(seat,back+.079,.711,.151,.018,.077,chrome)
   B(seat+.319,back+.312,.695,.038,.583,.04,chrome)
   B(seat+.319,back+.045,.595,.065,.075,.23,metal)
   B(seat-.319,back+.073,.698,.042,.039,.648,chrome)
   B(seat-.319,back+.038,.642,.077,.075,.116,metal)
   B(seat+.301,back+.035,1.002,.149,.052,.152,navy)
   B(seat+.301,back+.071,1.021,.106,.026,.11,'#D93A3A')
   B(seat+.301,back+.091,.185,.011,.012,.83,'#D93A3A')
   B(seat+.301,back+.091,.161,.06,.025,.04,'#D93A3A')
   B(sink,back+.179,.734,.601,.351,.064,marble)
   basin(entry,sink,back+.197,.803,.201,.138,.13,'sink')
   B(sink,back+.039,.80,.038,.044,.162,chrome)
   B(sink,back+.098,.942,.043,.155,.027,chrome)
   B(sink,back+.023,1.035,.566,.022,.793,chrome)
   const changer=along(...p(0,back,0).slice(0,2),face)
   // The folded changing table is above the rails, adjacent to the mirror.
   const table=mid+width*.5-.601
   changer.B(table,.054,1.414,.721,.102,.418,porcelain)
   changer.V(table,.108,1.623,.674,.37,marble)
   changer.V(table,.111,1.751,.226,.025,bronze)
   const turn=p(mid+(depth>2.28?0:-width/2+.827),-(depth>2.28?1.044:.823))
   data.family.push({id,...(roof?{type:family198?'family':'accessible'}:{}),bounds:rect,entry:[opening193.x,y,face,opening193.w],turn:[...turn.slice(0,2).map(round),1.5],
    toilet:[...p(seat,back+.319).slice(0,2).map(round),face],sink:p(sink,back+.197).slice(0,2).map(round),
    door:'opaque-automatic',occupied,alarm:true,rails:2})
   entry.L(mid,-depth/2,.003,width-.07,depth-.07,.20)
  }
  function familyShell18(){
   // Branch off solid slabs only. At 12F the upper void begins beyond
   // the W2 lift lobby. No partition enters the double-height space.
   const F=parseInt(key),survey=num==='E197'?[...east197.room,'N']:num==='S197'?[...south197.room,'N']:F>=8&&F<=10?[9.115,61.84,11.79,63.65,'E']:key==='B1'||F<=10?[9.115,62.72,11.79,64.53,'E']:
    F===11?[4.365,35.74,6.265,38.43,'S']:F===12?[15.55,36.94,18.09,39.48,'N']:
    [18.57,63.02,21.09,65.44,'S']
   const [l,s,r,n,f]=survey,x=f==='E'?r:(l+r)/2,y=f==='E'?(s+n)/2:f==='S'?s:n
   const rect=survey.slice(0,4),w=f==='E'?.90:F===11?.90:1.04
   paving(rect)
   run(true,l,s,n)
   run(true,r,s,n,f==='E'?[[y,w]]:[])
   run(false,s,l+.054,r-.054,f==='S'?[[x,w]]:[])
   run(false,n,l+.054,r-.054,f==='N'?[[x,w]]:[])
   accessible(rect,x,y,f,w)
   if(!under&&key!=='17F'&&key!=='14F'){
    const {p}=along(x,y,f)
    const placard='장애인 · 가족 화장실'
    const P=p(.172,.115,2.515)
    C.label('wc197.family',...P,.906,.276,f,(g,W,H)=>{
     g.fillStyle=navy;g.fillRect(0,0,W,H);g.fillStyle='#FFF8EB';g.textAlign='center';g.textBaseline='middle'
     g.font='600 '+Math.floor(W/10.9)+'px Pretendard, sans-serif'
     g.fillText(placard,W*.5,H*.5,W*.96)
    })
   }
   data.bounds=union([data.bounds,rect])
  }
  function cinemaShell(){
   const X=(y,x,X,t)=>run(false,y,x,X,t),Y=(x,y,Z,t)=>run(true,x,y,Z,t)
   for(const r of footprints)paving(r)
   if(movieBanks){
    if(num===1){
     X(48.5,50.35,59.946,[[51.3,1.4],[55.8,1.4]])
     Y(50.35,48.554,51.946);Y(55,48.554,57.934)
     icon(51.3,48.42,2.56,'S','F');icon(55.8,48.42,2.56,'S','M')
    }else if(num===2){
     Y(55,11.7,22.95,[[15.1,1.8],[20.9,1.8]])
     X(18,55.054,59.934);X(23,55.054,59.934)
     icon(54.93,15.1,2.56,'W','F');icon(54.93,20.9,2.56,'W','M')
     // The eastern glazing itself closes the south-east wedge. Finish it
     // right up to the EV return without drawing over the lift opening.
     const wedge=[[57,11.7],[57,PLAN.arc(57)]]
     for(let i=1;i<=24;i++){const x=57+3*Math.sin(i*Math.PI/48);wedge.push([x,PLAN.arc(x)])}
     wedge.push([59.4,14],[59.4,11.7])
     shape11(C,wedge,[],h,.04,floor)
    }else if(num===4){
     X(38.5,43.6,46,[[44.8,1.04]]);X(41.6,43.6,46)
     Y(43.6,38.554,41.546);Y(46,38.554,41.546)
     accessible([43.6,38.5,46,41.6],44.8,38.5,'S',1.04)
    }
    ceiling(footprints);return
   }
   if(num===1||num===3){
    X(46,50.5,60,[[53.2,2.4],[59,.9]]);X(57.5,50.5,60)
    Y(60,46,57.5);Y(50.5,46,57.5)
    X(48,50.5,60,[[51.3,1.4],[55.8,1.4]])
    Y(55,48,57.5);Y(56,46,48,[[47,.9]]);Y(58,46,48)
    accessible([56,46,58,48],56,47,'W')
    accessible([58,46,60,48],59,46,'S')
    icon(53.2,45.77,2.71,'S','FMA',true)
   }else if(num===2){
    X(19,54,60);X(31,54,60);Y(60,19,31)
    Y(54,19,31,[[23.6,1.4],[25.6,1.4],[30,.9]])
    X(24.8,54,60);X(29,54,56);Y(56,29,31)
    accessible([54,29,56,31],54,30,'W')
    icon(53.725,24.77,2.71,'W','FMA',true)
   }else if(num===4){
    X(38.5,29,42,[[35.7,1.4],[37.3,1.4]])
    X(42,29,42);Y(29,38.5,42);Y(36.5,38.5,42);Y(41.946,38.5,42)
    X(38.5,44,46,[[45,.9]]);X(42,44,46);Y(44.054,38.5,42);Y(45.946,38.5,42)
    accessible([44,38.5,46,42],45,38.5,'S')
    icon(36.5,38.23,2.71,'S','FMA',true)
   }else if(roof){
    // Both banks open north. The 6F divider occupies the surveyed 100 mm
    // between them. Flush jambs keep the west bridge's full 3 m approach.
    const [l,s,r,n]=footprints[0],middle=num==='6F'?25.8:25.6
    const entrances=banks.map(b=>[b.entrance[0],b.entrance[2]]).sort((a,b)=>a[0]-b[0])
    X(s+.054,l,r);X(n,l,r,entrances)
    Y(l+.054,s+.108,n-.054);Y(r-.054,s+.108,n-.054)
    edgeWall(middle,s+.108,middle,n-.054,num==='6F'?.10:.108)
    for(const b of banks)icon(b.entrance[0],n+.076,2.64,'N',b.sex)
    // The 4F accessible entrance faces the east bridge. On 6F, two distinct
    // north-facing entrances serve the accessible and family rooms.
    for(const [i,rect] of footprints.slice(1).entries()){
     const [u,v,U,V]=rect,x=(u+U)*.5,north=num==='6F',gap=[[x,1]]
     X(v,u+.054,U-.054,north?[]:gap);X(V,u+.054,U-.054,north?gap:[])
     Y(u,v-.054,V+.054);Y(U,v-.054,V+.054)
     accessible(rect,x,north?V:v,north?'N':'S',1,i===1)
    }
   }
   ceiling(footprints)
  }
  // R19.3 • 17F option 2. Metres on the 17F drawing, x = X-260, y = 18-Z.
  function twin193(){
   data.family[0].role='family'
   const curves=[
    [[75.99,62.6],[75.94,63.58],[75.841957,64.4]],
    [[75.841957,64.4],[75.83,64.5],[75.67,65.41],[75.42,66.3],[75.11,67.17],[74.850588,67.8]],
    [[74.850588,67.8],[74.76,68.02],[74.34,68.85],[73.86,69.64],[72.73,71.1],[72.2,71.66]]]
   const grab='#2B3A4A',alarm='#D7263D',service='#76766F',wash='#B1C5C6'
   const strip=glow('#FFBA79',.91)
   // The shelf encloses a wall outlet. No cut, pipe or riser runs below 17F.
   const rail=(p,q,d,c)=>bar(...p,...q,d,c,9)
   for(const [i,curve] of curves.entries()){
    const x=i===2?72.2:73.2,lo=curve[0][1],hi=curve[curve.length-1][1]
    const top=[[x,lo],...curve];if(i<2)top.push([x,hi])
    shape11(C,top,[],h,.027,i===2?service:floor)
    if(i===2)continue
    const depth=i?.20:.35
    function cutAt(y){
     const j=curve.findIndex(q=>q[1]>=y)
     if(j<=0)return curve[0][0]
     const [u,v]=curve[j-1],[U,V]=curve[j]
     return u+(U-u)*(y-v)/(V-v)
    }
    for(let j=1;j<9;j++){
     const xx=x+j*.6,yy=lo+j*.6
     if(yy<hi-.02)flat([x,yy-.0015,cutAt(yy)-depth,yy+.0015],.002,grout)
     if(xx>curve[0][0]-depth)continue
     let end=hi
     for(let n=1;n<curve.length;n++){
      const [u,v]=curve[n-1],[U,V]=curve[n]
      if(xx<=u-depth&&xx>=U-depth)end=v+(V-v)*(u-depth-xx)/(u-U)
     }
     flat([xx-.0015,lo,xx+.0015,end],.0021,grout)
    }
    // Mitered shelf follows the surveyed glass (no stepped box ends).
    const band=(d,D)=>[...curve.map(([x,y])=>[x-d,y]),...curve.map(([x,y])=>[x-D,y]).reverse()]
    shape11(C,band(depth,.152),[],h+.851,.852,stone)
    shape11(C,band(depth+.009,.145),[],h+.88,.029,marble)
    shape11(C,band(depth+.003,depth-.009),[],h+.076,.076,seam)
    shape11(C,band(.185,.153),[],h+.884,.004,strip)
    for(let j=1;j<curve.length;j++){
     const [u,v]=curve[j-1],[U,V]=curve[j]
     rail([u-(i?.168:.22),v,h+.23],[U-(i?.168:.22),V,h+.23],i?.027:.049,service)
    }
   }
   // Female pan backs onto curved service lining. Men's outlet into north PS.
   function pan(x,y,face){
    const frame=along(x,y,face),{B,p}=frame
    toilet(frame,.37,true)
    rail(p(0,.015,.24),p(0,.29,.24),.054,chrome)
    rail(p(-.402,.143,.714),p(-.402,.904,.714),.019,grab)
    for(const v of [.143,.904])rail(p(-.451,v,.714),p(-.40,v,.714),.019,grab)
    rail(p(-.402,.82,.71),p(-.402,.82,1.22),.019,grab)
    rail(p(-.451,.82,1.22),p(-.402,.82,1.22),.019,grab)
    B(.349,.039,.584,.088,.079,.19,chrome)
    for(let v of [.074,.159])rail(p(.349,v,.686),p(.349,v,1.341),.018,grab)
    rail(p(.349,.074,1.34),p(.349,.159,1.34),.018,grab)
    B(.349,.098,.685,.049,.157,.083,grab)
    for(const z of [.75,.20]){
     B(-.433,.505,z-.073,.035,.145,.146,porcelain)
     B(-.408,.505,z-.052,.018,.104,.104,alarm)
     B(-.398,.505,z-.024,.006,.012,.048,porcelain)
    }
   }
   function sink(x,y,face){
    const frame=along(x,y,face),{B,p,V}=frame
    // Knee space under the wall-hung vanity, with flush wall drain.
    B(0,.207,.746,.55,.412,.048,marble)
    basin(frame,0,.232,.795,.212,.149,.098,'sink')
    B(0,.055,.796,.029,.038,.132,chrome);B(0,.129,.917,.029,.177,.026,chrome)
    B(0,.205,.784,.034,.024,.047,chrome)
    B(0,.016,.983,.514,.031,.739,bronze)
    V(0,.034,1.352,.488,.713,wash)
    for(const u of [-.235,.235])B(u,.04,1.016,.012,.011,.676,lightEdge)
    return p(0,.232).slice(0,2)
   }
   const ladyPanX=75.94-.11*(63.90-63.58)/.92-.35
   pan(ladyPanX,63.9,'W');pan(73.7,67.75,'S')
   const fs=sink(73.25,62.925,'E'),ms=sink(75.166,64.45,'N')
   for(const [role,rect,entry,turn,seat,bowl] of [
    ['F',[73.25,62.6,75.6,64.35],63.70,[74.05,63.48,1.50],[round(ladyPanX-.37),63.9,'W'],fs],
    ['M',[73.25,64.45,75.6,67.75],65.00,[74.20,65.80,1.50],[73.7,67.38,'S'],ms]
   ]){
    const id='WC-17F-B-'+(role==='F'?'W':'M')
    slider193(rect,73.2,entry,'W',.9,id,{role})
    count('accessible')
    data.family.push({id,role,bounds:rect,entry:[73.2,entry,'W',.9],turn,toilet:seat,sink:bowl.map(round),
      door:'opaque-automatic',occupied:false,alarm:true,alarmHeights:[.75,.20],rails:2})
    light(turn[0],turn[1],h+.003,1.62,1.69,'#FFE5B9',.14)
   }
   // PS turns the two drains behind a sealed wall. Service side only.
   for(const [x,y,r]of [[72.58,68.19,.117],[72.964,68.19,.071],[73.7,68.19,.086],[72.48,69.37,.059]]){
    cyl(x,y,h,r,3.17,service,10)
    for(const z of [.08,.74,2.34,2.96])cyl(x,y,h+z,r+.012,.047,chrome,10)
   }
   rail([73.7,67.728,h+.24],[73.7,68.19,h+.24],.053,chrome)
   rail([74.68,67.8,h+.23],[74.48,68.19,h+.23],.046,service)
   rail([74.48,68.19,h+.23],[72.58,68.19,h+.23],.046,service)
   data.ps193={west:72.25,south:67.85,north:71.4,guestAccess:false,slabOpenings:0}
  }
  function retailShell(){
   // The gender partition terminates at the washroom footprint even when an independent room extends beyond it.
   const [a,b,c,d]=union(footprints)
   function customerFloor([x,y,X,Y]){
    if(y!==65)return paving([x,y,X,Y])
    paving([x,65.6,X,Y])
    paving([num==='A'?x:65.5,65,num==='A'?14.5:X,65.6])
   }
   // The B1 freight passage and 17F washrooms follow the diagonal outer wall.
   if(under&&num==='추가')shape11(C,[[65.5,54],[72,54],[72,58.67],[65.5,57.11]],[],h,.028,floor)
   else if(key==='17F'){
    customerFloor(banks[1].bounds);paving(a17)
    paving([68.2,65.6,71,67.8]);paving([68.2,67.8,70.6,72.6])
    shape11(C,[[70.6,67.8],[72.2,67.8],[72.2,71.7],[72.05,71.8],[71.42,72.4],[71.16,72.6],[70.6,72.6]],[],h,.028,floor)
    accessible(a17,72.1,65.6,'S',1.2)
    twin193()
   }else for(const r of footprints)customerFloor(r)
   if(under&&(num==='동'||num==='서')){
    const y=num==='동'?.3:40.4
    edgeWall(a,y,c,y)
   }else if(banks.length===2){
    const x=Math.min(...banks.map(v=>v.bounds[2]))
    if(!under&&parseInt(key,10)<=11){
     // Meet the faces of the two return walls, not their centre lines.
     // The through-wall continues only in the uncut view.
     const y0=b===65?65.644:30.255,y1=d-.044,limit=1.8-(h-H)
     edgeWall(x,y0,x,y1,.10,limit-.021)
     wcWall(box(x,(y0+y1)/2,H+1.779,.102,y1-y0,.021,'#3A2F25'))
     layer('sliceLid')
     wcWall(box(x,(y0+y1)/2,H+1.8,.10,y1-y0,cap-limit,stone))
     layer(zone)
    }else edgeWall(x,b===65?65.6:b,x,d,.10)
    if(wc13Rooms.standard===rooms){
     paving([num==='A'?11.8:67.6,72.6,num==='A'?12.4:68.2,73.3])
    }
   }
   if(num!=='동'&&num!=='서'&&num!=='추가'){
    const x=(banks[0].entrance[0]+banks[1].entrance[0])/2
    icon(x,b-.24,2.53,'S',key==='17F'?'FMA':'FM',true)
   }else if(key==='11F')for(const r of banks)icon(r.entrance[0],r.entrance[1]+.083,2.53,'N',r.sex,true)
  }
  function inlay(frame,u,v,z,w,H){
   const {p,f}=frame
   C.label('wc13.mirror',...p(u,v,z),w,H,f,(g,b,d)=>{
    let grad=g.createLinearGradient(0,d,b,0)
    for(let [r,c] of [[0,'#B8ACA0'],[.31,'#B4B6B6'],[.38,'#D8D7D0'],[.48,'#C9CCCF'],[.71,'#A3A6A9'],[1,'#CCC7C1']])grad.addColorStop(r,c)
    g.fillStyle=grad;g.fillRect(0,0,b,d)
    g.fillStyle='#FFF9E750';g.fillRect(0,0,b,d*.019)
    g.fillStyle='#FFF9E730'
    for(let i=0;i<4;i++)g.fillRect((.06+i*.27)*b,0,.017*b,d)
   })
  }
  function vanity(r){
   const {basins,sex,entrance}=r
   // 11-1. Only exposed terminal edges are scribed to the limestone.
   // The original basin and faucet centres remain in their plan positions.
   const scribe=([x,y,X,Y])=>key==='11F'?[Math.max(4.26,x),y,Math.min(75.74,X),Y]:[x,y,X,Y]
   const privacy=scribe(r.privacy),counter=scribe(r.counter),[x,y,X,Y]=privacy,[x0,y0,x1,y1]=counter
   const [mx,my]=centre(privacy),[cx,cy]=centre(counter)
   const f=X-x>Y-y?(cy>my?'N':'S'):(cx>mx?'E':'W'),out=other[f]
   const rear=along(mx,my,f),entry=along(mx,my,out),{B,V,A,L,p,a,b}=rear
   const w=Math.max(X-x,Y-y),d=Math.min(x1-x0,y1-y0),u=w/basins.length
   const entryMid=entrance[0],entryY=entrance[1]
   wcWall(slab(privacy,0,2.07,stone));wcWall(B(0,0,2.07,w,.164,.03,bronze))
   wcWall(B(0,0,.001,w,.175,.092,seam))
   // One continuous rear splash, mirror and stone counter per room.
   B(0,.095,.8,w-.006,.031,.198,marble)
   B(0,.099,1.019,w-.049,.028,.951,bronze)
   inlay(rear,0,.1145,1.502,w-.084,.885)
   B(0,.128,1.984,w-.08,.046,.035,lamp)
   V(0,.126,1.02,w-.09,.022,lamp)
   for(let i=1;i<basins.length;i++)V(-w/2+i*u,.116,1.505,.011,.9,metal)
   // §5 adds one 650 mm child station to the upper men's counter.
   const lowered=!under&&retail&&parseInt(key,10)>=13&&r.sex==='M'
   const kidAtFirst=Math.abs(basins[0][0]-entryMid)<Math.abs(basins.at(-1)[0]-entryMid)
   const kidSign=((kidAtFirst?basins[0]:basins.at(-1))[0]-cx)*(-b)>0?1:-1
   const kad=lowered?u:0
   function top(U,W,z){
    B(U,.08+d*.5,z-.075,W,d,.075,marble)
    B(U,.08+d-.009,z-.075,W,.017,.014,bronze)
    B(U,.08+d*.5,z-.087,W-.058,d-.05,.014,lamp)
    B(U,.08+d*.38,.165,W-.02,d*.77,z-.252,stone)
    B(U,.08+d*.32,.022,W-.036,d*.62,.143,seam)
    B(U,.08+d-.009,z-.011,W,.021,.01,porcelain)
   }
   top(-kidSign*kad/2,w-kad,.8)
   if(lowered)top(kidSign*(w-u)/2,u,.65)
   for(let [i,[X0,Y0]] of basins.entries()){
    let t=(X0-mx)*(-b)+(Y0-my)*a,kid=lowered&&i===(kidAtFirst?0:basins.length-1),z=kid?.65:.8,s=kid?.75:1,
        q=(X0-mx)*a+(Y0-my)*b
    count('wash'+sex);if(kid)count('washChild')
    data.basins.push({pos:[X0,Y0,h+z],kid,face:f})
    basin(rear,t,q,z+.006,.226*s,(r.compact1910?.115:.154)*s,.17,'sink')
    cyl(...p(t,q,z+.009),.017,.004,chrome,8)
    B(t,.153,z,.045,.04,.165*s,chrome);B(t,.219,z+.15*s,.04,.157,.029,chrome)
    B(t,.288,z+.132*s,.036,.031,.024,chrome)
    if(i>0){
     const left=t-u*.5*Math.sign(a||-b)
     B(left,.175,.801,.071,.067,.105,porcelain)
     B(left,.195,.918,.019,.071,.02,bronze)
    }
   }
   A(0,.28,.001,w+.75,1.28,.37);L(0,.805,.001,w+.54,1.2,.245)
   if(!r.screen1910&&X-x>Y-y&&/^[EW]$/.test(r.stalls[0]?.[4])){
    const E=r.stalls[0][4]==='W',dry=along(E?r.bounds[0]+.054:r.bounds[2]-.054,cy>my?y1+.21:y0-.21,E?'E':'W')
    dry.B(0,.085,1.02,.27,.17,.36,'#D9DCDD');dry.B(0,.095,.985,.21,.12,.035,'#3A3F46');dry.B(0,.172,1.24,.07,.006,.03,glow('#7FD6FF',.7))
    count('dryer')
   }
   if(r.screen1910){
    const [l,b,h,t]=r.screen1910,mid=(l+h)*.5,Y=(b+t)*.5,span=h-l
    const front=along(mid,Y,'N')
    wcWall(slab(r.screen1910,0,2.07,stone))
    wcWall(front.B(0,0,2.07,span,.055,.03,bronze))
    wcWall(front.B(0,0,.001,span,.059,.092,seam))
    if(!(revised&&/^(14|15|16|17)F$/.test(key)))icon(mid,t+.006,1.51,'N',sex,false,.012)
    for(const k of [-1,1]){
     front.B(k*(span/2-.048),.03,.096,.026,.006,1.974,bronze)
     front.V(k*(span/2-.067),.034,1.07,.011,1.9,lamp)
    }
    data.screens.push({entrance:[entryMid,entryY],width:entrance[2],x:mid,y:Y,length:span,front:span,height:2.1,counterDepth:round(d),washstand:'side'})
    block(r.screen1910);block(union([privacy,counter]))
    return
   }
   // A flush 12 mm wall plaque leaves the full entrance depth clear.
   if(!(revised&&/^(14|15|16|17)F$/.test(key)))icon(mx+entry.a*.086,my+entry.b*.086,1.51,out,sex,false,.012)
   for(let k of [-1,1]){
    entry.B(k*(w/2-.048),.083,.096,.026,.009,1.974,bronze)
    entry.V(k*(w/2-.067),.09,1.07,.011,1.9,lamp)
   }
   data.screens.push({entrance:[entryMid,entryY],width:entrance[2],x:mx,y:my,length:w,front:w,height:2.1,counterDepth:round(d)})
   block(union([privacy,counter]))
  }


  function cubicle(rect,clean=false,polygon=null){
   const [x,y,X,Y,face]=rect,[a,b]=axis[face],wide=a?Y-y:X-x,depth=a?X-x:Y-y
   const [cx,cy]=centre(rect),frame=along(cx,cy,face),{p,B,V}=frame
   const seat=depth>=1.85?.65:.577
   // The finished south face of the recessed 11F exterior wall is 250 mm in.
   const front=depth*.5-.024,back=-depth*.5+(key==='11F'?.254:0)
   const cut=key==='17F'&&Math.abs(Y-71.8)<.01&&X>72
   const half=wide*.5
   // Panel centre lines share a single mesh between adjacent stalls.
   function partition(P,Q){
    const [a,b]=P,[c,d]=Q
    const id=[P.slice(0,2).map(round).join(','),Q.slice(0,2).map(round).join(',')].sort().join('|')
    if(seen.has(id))return
    seen.add(id)
    const span=Math.hypot(c-a,d-b)
    if(span<.005)return
    const theta=Math.atan2(d-b,c-a)
    wcWall(box((a+c)/2,(b+d)/2,h+.004,span,.035,2.004,doorColor,theta))
    wcWall(box((a+c)/2,(b+d)/2,h+2.008,span,.036,.019,retail?seam:doorColor,theta))
   }
   if(polygon){
    const n=polygon.length
    for(let i=0;i<n;i++){
     const [u,v]=polygon[i],[U,V]=polygon[(i+1)%n]
     if(face==='W'&&u===x&&U===x||face==='E'&&u===X&&U===X)continue
     partition([u,v],[U,V])
    }
   }else{
    for(let side of [-1,1]){
     // Clip the tip of stall 4 to the 17F service bay boundary, as drawn.
     const k=cut&&side===-1?.15:0
     partition(p(side*half,back+k),p(side*half,front+.024))
    }
    if(cut)partition([72.05,71.8],[72.2,71.7])
    if(!clean){
     const frameBack=back+.056
     B(0,frameBack,.1,wide-.104,.017,1.12,stone)
     B(0,frameBack+.004,.068,wide-.103,.019,.045,seam)
    }
   }
   // Each 1 m terrace stall has fixed side panels around a 700 mm leaf.
   // The paired 54 mm jambs bound its 808 mm frame, independent of bay width.
   const span=roof?.808:wide,d=span-.108
   const jamb=(wide-d)/2
   B(0,front,2.0,wide,.054,.05,bronze)
   for(let side of [-1,1]){
    B(side*(half-jamb*.5),front,.004,jamb,.037,1.996,doorColor)
    B(side*d/2,front,.006,.009,.04,1.984,bronze)
   }
   const vacant=!clean&&((data.doors.length+Math.floor(cx*1.1))%5!==2)
   const swing=0 // same closed pose for occupied and vacant stalls
   function position(t,z=0){return p(-d/2+t*Math.cos(swing),front-t*Math.sin(swing),z)}
   const [A,B0]=position(0),[A1,B1]=position(d),theta=Math.atan2(B1-B0,A1-A)
   box(...position(d*.5,.004),d,.036,1.989,doorColor,theta)
   for(const k of [-1,1]){
    B(d/2-.077,front+k*.064,.855,.032,.03,.246,bronze)
    for(const z of [.868,1.069])B(d/2-.077,front+k*.036,z,.03,.042,.021,metal)
   }
   if(clean){
    count('cleaning')
    ;(data.cupboards||=[]).push({face,door:p(0,front).slice(0,2).map(round),width:d})
    // Utility cupboards keep their own handles, rack, cart and mop.
    const size=Math.min(.37,(wide-.08)*.7),rack=back+(key==='17F'?.696:0)
    B(0,rack+.304,.131,size,.324,.53,seam)
    B(0,rack+.304,.655,size+.035,.352,.031,bronze)
    for(let k of [-1,1]){
     B(k*size*.39,rack+.31,.06,.055,.208,.077,chrome)
     B(k*size*.39,rack+.12,.724,.029,.036,.799,chrome)
    }
    B(0,rack+.12,1.49,size,.031,.067,bronze)
   }else{
    const lampColor=glow(vacant?'#2FBF5A':'#D93A3A',.8)
    B(0,front,2.05,.163,.067,.068,navy)
    B(0,front+.036,2.063,.12,.009,.04,lampColor)
    B(0,front,2.118,.12,.04,.004,lampColor)
    data.doors.push({x:round(A),y:round(B0),width:round(d),span:round(span),post:.054,inward:true,vacant,angle:swing,face,centre:[round(cx),round(cy)]})
    toilet(frame,back+seat)
    B(half-.055,back+.79,.627,.064,.158,.126,chrome)
    B(half-.071,back+.789,.601,.076,.154,.079,porcelain)
    frame.L(0,0,.003,wide*.96,depth*.9,.107)
   }
   block(rect)
  }
  function urinal(r,[x,y,face,kid]){
   count('urinal');if(kid)count('childUrinal')
   const frame=along(x,y,face),{B,V,p,A,a,b}=frame
   const lip=kid?.35:.55,sz=kid?.75:1,half=(r.pitch1910||.9)*.5
   // Use the source centre, even where back-to-back banks differ by 5 mm.
   const backing=[r.bounds,...r.islands].map(([u,v,U,V])=>{
    if(a&&v<=y&&V>=y)return a>0?x-(u<x&&U>x?u+.054:U):((U>x&&u<x?U-.054:u)-x)
    if(b&&u<=x&&U>=x)return b>0?y-(v<y&&V>y?v+.054:V):((V>y&&v<y?V-.054:v)-y)
    return Infinity
   }).filter(t=>t>0).sort((x,y)=>x-y)[0]
   const reveal=key==='11F'&&a?Math.min(x-4.255,75.745-x):Infinity
   const back=roof&&Number.isFinite(backing)?backing:Math.min(.22,backing,reveal)
   // 12/25: 물통+둥근 그릇이라 위에서 보면 문 없는 앉는 변기로 보이던 모양 → 벽걸이 소변기(위는 얇고 아래로 앞이 트인 통, 감지기, 배수구). 전 층 공통.
   const w0=-back+.004
   A(0,w0+.22,.002,.60,.52,.42)
   const body=new T.Mesh(urinalForm(),C.mtl(porcelain)),[wx,wy,wz]=p(0,w0,lip)
   body.scale.setScalar(sz);body.position.set(wx,wz,-wy);body.rotation.y=frame.theta;C.add(body)
   V(0,w0+.069,lip+.05*sz,.244*sz,.50*sz,'#DADFE0')
   B(0,w0+.17*sz,lip-.012,.20*sz,.15*sz,.004,'#AEB9BE')
   B(0,w0+.17*sz,lip-.007,.05*sz,.05*sz,.004,chrome)
   B(0,w0+.018,lip+.76*sz,.10,.036,.085,'#3A3F46')
   for(const k of [-1,1]){
    const [a0,b0]=p(k*half,-back+.225)
    if(key==='11F'&&b0<30.28)continue
    if(a0<r.bounds[0]+.001||a0>r.bounds[2]-.001||b0<r.bounds[1]+.001||b0>r.bounds[3]-.001)continue
    const id=round(a0)+'/'+round(b0)+'/'+face
    if(seen.has(id))continue
    seen.add(id)
    B(k*half,-back+.205,.50,.026,.41,.78,'#D8CFBF')
    B(k*half,-back+.205,1.28,.03,.414,.014,bronze)
    for(let v of [.58,1.16])B(k*half,-back+.026,v,.05,.05,.05,bronze)
   }
   const [u,v]=p(0,-back+.225)
   block([u-(a?.225:half-.017),v-(a?half-.017:.225),u+(a?.225:half-.017),v+(a?half-.017:.225)])
  }
  if(num==='S197'||num==='E197'){familyShell18();continue}
  if(!revised&&retail&&key!=='1F'&&(num==='A'||key==='11F'&&num==='서'))familyShell18()
  if(!revised&&key==='12F')continue
  if(revised){
   for(const r of banks){const [u,v,w]=r.entrance;icon(u,v-.08,2.49,'S',r.sex,false)}
   // E24(광수 22:06): 12층 앞 화장실은 바닥판 밖이라 없앰(북쪽 코어 화장실만) — 11층만 남김
   if(num==='A'&&key==='11F')for(const side of [-1,1]){
    const X=d=>side<0?12-d:68+d,DY=0
    const bay=(lo,hi,b,t)=>[Math.min(X(lo),X(hi)),b,Math.max(X(lo),X(hi)),t]
    slab(bay(.22,4.24,34.35+DY,34.45+DY),0,2.53,stone)
    for(const j of [0,1]){
     let y=32.55+DY+1.92*j
     for(let i=0;i<2;i++){
      cubicle([...bay(2.42,3.94,y+.87*i,y+.87*(i+1)),side<0?'E':'W'])
      count(j?'female':'male')
     }
     const z=y+(j?1.54:.19)
     slab(bay(.65,1.82,z-.188,z+.188),.71,.14,marble)
     for(const d of [.955,1.506]){cyl(X(d),z,h+.84,.154,.061,porcelain,10);count(j?'washF':'washM')}
    }
   }
   if(num==='A')for(const [role,name,p]of current.zones)if(role==='wc'&&/가족|장애/.test(name)){
    const xx=p[0].map(q=>q[0]),yy=p[0].map(q=>q[1]),r=[Math.min(...xx),Math.min(...yy),Math.max(...xx),Math.max(...yy)]
    const d=current.doors.find(d=>d[5]===current.zoneIDs[current.zones.findIndex(q=>q[2]===p)])
    if(!d)continue
    const x=d[0]-260,y=18-d[1],i=[x-r[0],y-r[1],r[2]-x,r[3]-y].map(Math.abs.bind(Math))
    const dir=['W','S','E','N'][i.indexOf(Math.min(...i))]
    accessible(r,x,y,dir,d[3])
   }
  }else if(retail)retailShell();else cinemaShell()
  for(let r of banks){
   vanity(r)
   for(let rect of r.islands){
    slab(rect,0,1.475,'#CFC6B8').userData.wall18=true;slab(rect,1.475,.025,bronze).userData.wall18=true;block(rect)
    const [u,v,U,V]=rect
    if(U-u>V-v)for(let i=u+.6;i<U;i+=.6)box(i,(V+v)/2,h,.004,.163,1.47,seam)
    else for(let i=v+.6;i<V;i+=.6)box((U+u)/2,i,h,.163,.004,1.47,seam)
    tally('urinalIslands')
   }
   for(let unit of r.urinals)urinal(r,unit)
   for(let panel of r.stalls){count(r.sex==='M'?'male':'female');cubicle(panel)}
   if(r.clean){
    const [x,y,X,Y]=r.clean
    let f=r.stalls[0][4],rect=[x,y,X,Y]
    if(under&&num==='서')f='W'
    if(under&&num==='동')f='N'
    if(num===4)f=r.sex==='M'?'E':'W'
    if(num==='추가')f='W'
    if(!revised&&sourceRooms===wc13Rooms.standard)rect[3]=72.6
    cubicle([...rect,f],true,r.polygon)
   }
  }
 }
 layer(key==='cinema'?'main':key==='B1'?'gate':retail?'slice':'roof')
 return results.filter(r=>r.key===key)
}

