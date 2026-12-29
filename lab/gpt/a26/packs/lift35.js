/* AN'S ci/20 47a0f62c + merge34. Absolute business minutes, metres.
 * The clock owns the timetable. View creation and floor switches never own a car. */
;(function(G){
'use strict'
const survey={"levels":["B5","B4","B3","B2","B1","1F","2F","3F","4F","5F","6F","7F","8F","9F","10F","11F","12F","13F","14F","15F","16F","17F"],"heights":{"B5":-23.9,"B4":-19.4,"B3":-15.5,"B2":-11,"B1":-5,"1F":0,"2F":6,"3F":12,"4F":17,"5F":21.5,"6F":26,"7F":30.5,"8F":34.7,"9F":38.9,"10F":43.1,"11F":47.3,"12F":51.5,"13F":55.7,"14F":59.9,"15F":64.1,"16F":68.3,"17F":72.5},"items":{"A.비상용 EV":{"id":"A.비상용 EV","role":"emergency","faces":{"B5":[277.2,-53.2,0,1,1.8],"B4":[277.2,-53.2,0,1,1.8],"B3":[277.2,-53.2,0,1,1.8],"B2":[277.2,-53.2,0,1,1.8],"B1":[277.2,-53.2,0,1,1.8],"1F":[277.2,-51.6,0,1,1.8],"2F":[277.2,-51.6,0,1,1.8],"3F":[277.2,-51.6,0,1,1.8],"4F":[277.2,-51.6,0,1,1.8],"5F":[277.2,-51.6,0,1,1.8],"6F":[277.2,-51.6,0,1,1.8],"7F":[277.2,-51.6,0,1,1.8],"8F":[277.2,-51.6,0,1,1.8],"9F":[277.2,-51.6,0,1,1.8],"10F":[277.2,-51.6,0,1,1.8],"11F":[277.2,-51.6,0,1,1.8],"12F":[277.2,-51.6,0,1,1.8],"13F":[277.2,-51.6,0,1,1.8],"14F":[277.2,-51.6,0,1,1.8],"15F":[277.2,-51.6,0,1,1.8],"16F":[277.2,-51.6,0,1,1.8],"17F":[277.2,-51.6,0,1,1.8]},"stops":{}},"A.고객 EV 1":{"id":"A.고객 EV 1","role":"guest","faces":{"B5":[286.3,-49.375,1,0,1.25],"B4":[286.3,-49.375,1,0,1.25],"B3":[286.3,-49.375,1,0,1.25],"B2":[286.3,-49.375,1,0,1.25],"B1":[286.3,-49.375,1,0,1.25],"1F":[286.3,-49.375,1,0,1.25],"2F":[286.3,-49.375,1,0,1.25],"3F":[286.3,-49.375,1,0,1.25],"4F":[286.3,-49.375,1,0,1.25],"5F":[286.3,-49.375,1,0,1.25],"6F":[286.3,-49.375,1,0,1.25],"7F":[286.3,-49.375,1,0,1.25],"8F":[286.3,-49.375,1,0,1.25],"9F":[286.3,-49.375,1,0,1.25],"10F":[286.3,-49.375,1,0,1.25],"11F":[286.3,-49.375,1,0,1.25],"12F":[286.3,-49.375,1,0,1.25],"13F":[286.3,-49.375,1,0,1.25],"16F":[286.3,-49.375,1,0,1.25],"17F":[286.3,-49.375,1,0,1.25]},"stops":{}},"A.고객 EV 2":{"id":"A.고객 EV 2","role":"guest","faces":{"B5":[286.3,-52.925,1,0,1.25],"B4":[286.3,-52.925,1,0,1.25],"B3":[286.3,-52.925,1,0,1.25],"B2":[286.3,-52.925,1,0,1.25],"B1":[286.3,-52.925,1,0,1.25],"1F":[286.3,-52.925,1,0,1.25],"2F":[286.3,-52.925,1,0,1.25],"3F":[286.3,-52.925,1,0,1.25],"4F":[286.3,-52.925,1,0,1.25],"5F":[286.3,-52.925,1,0,1.25],"6F":[286.3,-52.925,1,0,1.25],"7F":[286.3,-52.925,1,0,1.25],"8F":[286.3,-52.925,1,0,1.25],"9F":[286.3,-52.925,1,0,1.25],"10F":[286.3,-52.925,1,0,1.25],"11F":[286.3,-52.925,1,0,1.25],"12F":[286.3,-52.925,1,0,1.25],"13F":[286.3,-52.925,1,0,1.25],"16F":[286.3,-52.925,1,0,1.25],"17F":[286.3,-52.925,1,0,1.25]},"stops":{}},"W1.고객 EV 1":{"id":"W1.고객 EV 1","role":"guest","faces":{"B5":[270.5,-11,1,0,1.1],"B4":[270.5,-11,1,0,1.1],"B3":[270.5,-11,1,0,1.1],"B2":[270.5,-11,1,0,1.1],"B1":[270.5,-11,1,0,1.1],"1F":[270.5,-9.3,1,0,1.1],"2F":[270.5,-9.3,1,0,1.1],"3F":[270.5,-9.3,1,0,1.1],"4F":[270.5,-9.3,1,0,1.1],"5F":[270.5,-9.3,1,0,1.1],"6F":[270.5,-9.3,1,0,1.1],"7F":[270.5,-9.3,1,0,1.1],"8F":[270.5,-9.3,1,0,1.1],"9F":[270.5,-9.3,1,0,1.1],"10F":[270.5,-9.3,1,0,1.1]},"stops":{}},"W1.고객 EV 2":{"id":"W1.고객 EV 2","role":"guest","faces":{"B5":[270.5,-15,1,0,1.1],"B4":[270.5,-15,1,0,1.1],"B3":[270.5,-15,1,0,1.1],"B2":[270.5,-15,1,0,1.1],"B1":[270.5,-15,1,0,1.1],"1F":[270.5,-12.45,1,0,1.1],"2F":[270.5,-12.45,1,0,1.1],"3F":[270.5,-12.45,1,0,1.1],"4F":[270.5,-12.45,1,0,1.1],"5F":[270.5,-12.45,1,0,1.1],"6F":[270.5,-12.45,1,0,1.1],"7F":[270.5,-12.45,1,0,1.1],"8F":[270.5,-12.45,1,0,1.1],"9F":[270.5,-12.45,1,0,1.1],"10F":[270.5,-12.45,1,0,1.1]},"stops":{}},"W2.고객 EV":{"id":"W2.고객 EV","role":"guest","faces":{"B5":[270.5,-25.8,1,0,1.1],"B4":[270.5,-25.8,1,0,1.1],"B3":[270.5,-25.8,1,0,1.1],"B2":[270.5,-25.8,1,0,1.1],"B1":[270.5,-25.8,1,0,1.1],"1F":[270.5,-25.8,1,0,1.1],"2F":[270.5,-25.8,1,0,1.1],"3F":[270.5,-25.8,1,0,1.1],"4F":[270.5,-25.8,1,0,1.1],"5F":[270.5,-25.8,1,0,1.1],"6F":[270.5,-25.8,1,0,1.1],"7F":[270.5,-25.8,1,0,1.1],"8F":[270.5,-25.8,1,0,1.1],"9F":[270.5,-25.8,1,0,1.1],"10F":[270.5,-25.8,1,0,1.1],"11F":[270.5,-25.8,1,0,1.1],"12F":[270.5,-25.8,1,0,1.1]},"stops":{}},"W2.화물 EV":{"id":"W2.화물 EV","role":"freight","faces":{"B5":[266.2,-44,0,1,1.8],"B4":[266.2,-44,0,1,1.8],"B3":[266.2,-44,0,1,1.8],"B2":[266.2,-44,0,1,1.8],"B1":[264.45,-45.98,-1,0,1.8],"1F":[268,-46.1,1,0,1.8],"2F":[268,-46.1,1,0,1.8],"3F":[268,-46.1,1,0,1.8],"4F":[268,-46.1,1,0,1.8],"5F":[268,-46.1,1,0,1.8],"6F":[268,-46.1,1,0,1.8],"7F":[268,-46.1,1,0,1.8],"8F":[268,-46.1,1,0,1.8],"9F":[268,-46.1,1,0,1.8],"10F":[268,-46.1,1,0,1.8],"11F":[268,-46.1,1,0,1.8],"12F":[268,-46.1,1,0,1.8],"13F":[268,-46.1,1,0,1.8],"14F":[268,-46.1,1,0,1.8],"15F":[268,-46.1,1,0,1.8],"16F":[265.25,-47.6,0,-1,1.1]},"stops":{}},"S.고객 EV 1":{"id":"S.고객 EV 1","role":"guest","faces":{"B5":[293.3,18.2,0,-1,1.1],"B4":[293.3,18.2,0,-1,1.1],"B3":[293.3,18.2,0,-1,1.1],"B2":[293.3,18.2,0,-1,1.1],"B1":[293.3,18.2,0,-1,1.1],"1F":[293.3,18.2,0,-1,1.1],"2F":[293.3,18.2,0,-1,1.1],"3F":[293.3,18.2,0,-1,1.1],"4F":[293.3,18.2,0,-1,1.1],"5F":[293.3,18.2,0,-1,1.1],"6F":[293.3,18.2,0,-1,1.1],"7F":[293.3,18.2,0,-1,1.1]},"stops":{}},"B.비상용 EV":{"id":"B.비상용 EV","role":"emergency","faces":{"B5":[322.8,-53.2,0,1,1.8],"B4":[322.8,-53.2,0,1,1.8],"B3":[322.8,-53.2,0,1,1.8],"B2":[322.8,-53.2,0,1,1.8],"B1":[322.8,-53.2,0,1,1.8],"1F":[322.8,-51.6,0,1,1.8],"2F":[322.8,-51.6,0,1,1.8],"3F":[322.8,-51.6,0,1,1.8],"4F":[322.8,-51.6,0,1,1.8],"5F":[322.8,-51.6,0,1,1.8],"6F":[322.8,-51.6,0,1,1.8],"7F":[322.8,-51.6,0,1,1.8],"8F":[322.8,-51.6,0,1,1.8],"9F":[322.8,-51.6,0,1,1.8],"10F":[322.8,-51.6,0,1,1.8],"11F":[322.8,-51.6,0,1,1.8],"12F":[322.8,-51.6,0,1,1.8],"13F":[322.8,-51.6,0,1,1.8],"14F":[322.8,-51.6,0,1,1.8],"15F":[322.8,-51.6,0,1,1.8],"16F":[322.8,-51.6,0,1,1.8],"17F":[322.8,-51.6,0,1,1.8]},"stops":{}},"B.고객 EV 1":{"id":"B.고객 EV 1","role":"guest","faces":{"B5":[313.7,-49.375,-1,0,1.25],"B4":[313.7,-49.375,-1,0,1.25],"B3":[313.7,-49.375,-1,0,1.25],"B2":[313.7,-49.375,-1,0,1.25],"B1":[313.7,-49.375,-1,0,1.25],"1F":[313.7,-49.375,-1,0,1.25],"2F":[313.7,-49.375,-1,0,1.25],"3F":[313.7,-49.375,-1,0,1.25],"4F":[313.7,-49.375,-1,0,1.25],"5F":[313.7,-49.375,-1,0,1.25],"6F":[313.7,-49.375,-1,0,1.25],"7F":[313.7,-49.375,-1,0,1.25],"8F":[313.7,-49.375,-1,0,1.25],"9F":[313.7,-49.375,-1,0,1.25],"10F":[313.7,-49.375,-1,0,1.25],"11F":[313.7,-49.375,-1,0,1.25],"12F":[313.7,-49.375,-1,0,1.25],"13F":[313.7,-49.375,-1,0,1.25],"16F":[313.7,-49.375,-1,0,1.25],"17F":[313.7,-49.375,-1,0,1.25]},"stops":{}},"B.고객 EV 2":{"id":"B.고객 EV 2","role":"guest","faces":{"B5":[313.7,-52.925,-1,0,1.25],"B4":[313.7,-52.925,-1,0,1.25],"B3":[313.7,-52.925,-1,0,1.25],"B2":[313.7,-52.925,-1,0,1.25],"B1":[313.7,-52.925,-1,0,1.25],"1F":[313.7,-52.925,-1,0,1.25],"2F":[313.7,-52.925,-1,0,1.25],"3F":[313.7,-52.925,-1,0,1.25],"4F":[313.7,-52.925,-1,0,1.25],"5F":[313.7,-52.925,-1,0,1.25],"6F":[313.7,-52.925,-1,0,1.25],"7F":[313.7,-52.925,-1,0,1.25],"8F":[313.7,-52.925,-1,0,1.25],"9F":[313.7,-52.925,-1,0,1.25],"10F":[313.7,-52.925,-1,0,1.25],"11F":[313.7,-52.925,-1,0,1.25],"12F":[313.7,-52.925,-1,0,1.25],"13F":[313.7,-52.925,-1,0,1.25],"16F":[313.7,-52.925,-1,0,1.25],"17F":[313.7,-52.925,-1,0,1.25]},"stops":{}},"E1.고객 EV 1":{"id":"E1.고객 EV 1","role":"guest","faces":{"B5":[329.5,-11,-1,0,1.1],"B4":[329.5,-11,-1,0,1.1],"B3":[329.5,-11,-1,0,1.1],"B2":[329.5,-11,-1,0,1.1],"B1":[329.5,-11,-1,0,1.1],"1F":[329.5,-9.3,-1,0,1.1],"2F":[329.5,-9.3,-1,0,1.1],"3F":[329.5,-9.3,-1,0,1.1],"4F":[329.5,-9.3,-1,0,1.1],"5F":[329.5,-9.3,-1,0,1.1],"6F":[329.5,-9.3,-1,0,1.1],"7F":[329.5,-9.3,-1,0,1.1],"8F":[329.5,-9.3,-1,0,1.1],"9F":[329.5,-9.3,-1,0,1.1],"10F":[329.5,-9.3,-1,0,1.1]},"stops":{}},"E1.고객 EV 2":{"id":"E1.고객 EV 2","role":"guest","faces":{"B5":[329.5,-15,-1,0,1.1],"B4":[329.5,-15,-1,0,1.1],"B3":[329.5,-15,-1,0,1.1],"B2":[329.5,-15,-1,0,1.1],"B1":[329.5,-15,-1,0,1.1],"1F":[329.5,-12.45,-1,0,1.1],"2F":[329.5,-12.45,-1,0,1.1],"3F":[329.5,-12.45,-1,0,1.1],"4F":[329.5,-12.45,-1,0,1.1],"5F":[329.5,-12.45,-1,0,1.1],"6F":[329.5,-12.45,-1,0,1.1],"7F":[329.5,-12.45,-1,0,1.1],"8F":[329.5,-12.45,-1,0,1.1],"9F":[329.5,-12.45,-1,0,1.1],"10F":[329.5,-12.45,-1,0,1.1]},"stops":{}},"E2.고객 EV":{"id":"E2.고객 EV","role":"guest","faces":{"B5":[329.5,-25.8,-1,0,1.1],"B4":[329.5,-25.8,-1,0,1.1],"B3":[329.5,-25.8,-1,0,1.1],"B2":[329.5,-25.8,-1,0,1.1],"B1":[329.5,-25.8,-1,0,1.1],"1F":[329.5,-25.8,-1,0,1.1],"2F":[329.5,-25.8,-1,0,1.1],"3F":[329.5,-25.8,-1,0,1.1],"4F":[329.5,-25.8,-1,0,1.1],"5F":[329.5,-25.8,-1,0,1.1],"6F":[329.5,-25.8,-1,0,1.1],"7F":[329.5,-25.8,-1,0,1.1],"8F":[329.5,-25.8,-1,0,1.1],"9F":[329.5,-25.8,-1,0,1.1],"10F":[329.5,-25.8,-1,0,1.1],"11F":[329.5,-25.8,-1,0,1.1],"12F":[329.5,-25.8,-1,0,1.1]},"stops":{}},"S.고객 EV 2":{"id":"S.고객 EV 2","role":"guest","faces":{"B5":[306.7,18.2,0,-1,1.1],"B4":[306.7,18.2,0,-1,1.1],"B3":[306.7,18.2,0,-1,1.1],"B2":[306.7,18.2,0,-1,1.1],"B1":[306.7,18.2,0,-1,1.1],"1F":[306.7,18.2,0,-1,1.1],"2F":[306.7,18.2,0,-1,1.1],"3F":[306.7,18.2,0,-1,1.1],"4F":[306.7,18.2,0,-1,1.1],"5F":[306.7,18.2,0,-1,1.1],"6F":[306.7,18.2,0,-1,1.1],"7F":[306.7,18.2,0,-1,1.1]},"stops":{}},"FRT.화물 EV 2":{"id":"FRT.화물 EV 2","role":"freight","faces":{"B5":[264.1,-50.05,-1,0,1.8],"B4":[264.1,-50.05,-1,0,1.8],"B3":[264.1,-50.05,-1,0,1.8],"B2":[264.1,-50.05,-1,0,1.8]},"stops":{}},"FRT.화물 EV 3":{"id":"FRT.화물 EV 3","role":"freight","faces":{"B5":[264.1,-54.95,-1,0,1.8],"B4":[264.1,-54.95,-1,0,1.8],"B3":[264.1,-54.95,-1,0,1.8],"B2":[264.1,-54.95,-1,0,1.8]},"stops":{}},"E2.화물 EV":{"id":"E2.화물 EV","role":"freight","faces":{"B2":[333.8,-47.6,0,-1,1.8],"B1":[335.55,-45.98,1,0,1.8],"1F":[332,-46.1,-1,0,1.8],"2F":[332,-46.1,-1,0,1.8],"3F":[332,-46.1,-1,0,1.8],"4F":[332,-46.1,-1,0,1.8],"5F":[332,-46.1,-1,0,1.8],"6F":[332,-46.1,-1,0,1.8],"7F":[332,-46.1,-1,0,1.8],"8F":[332,-46.1,-1,0,1.8],"9F":[332,-46.1,-1,0,1.8],"10F":[332,-46.1,-1,0,1.8],"11F":[332,-46.1,-1,0,1.8],"12F":[332,-46.1,-1,0,1.8],"13F":[332,-46.1,-1,0,1.8],"14F":[332,-46.1,-1,0,1.8],"15F":[332,-46.1,-1,0,1.8],"16F":[334.75,-47.6,0,-1,1.1]},"stops":{}},"W3.직원 EV":{"id":"W3.직원 EV","role":"staff","faces":{"B1":[264.05,-40.3,-1,0,1.1],"1F":[267.05,-41.6,0,-1,1.1],"2F":[267.05,-41.6,0,-1,1.1],"3F":[267.05,-41.6,0,-1,1.1],"4F":[267.05,-41.6,0,-1,1.1],"5F":[267.05,-41.6,0,-1,1.1],"6F":[267.05,-41.6,0,-1,1.1],"7F":[267.05,-41.6,0,-1,1.1],"8F":[267.05,-41.6,0,-1,1.1],"9F":[267.05,-41.6,0,-1,1.1],"10F":[267.05,-41.6,0,-1,1.1],"11F":[267.05,-41.6,0,-1,1.1],"12F":[267.05,-41.6,0,-1,1.1],"13F":[267.05,-41.6,0,-1,1.1],"14F":[267.05,-41.6,0,-1,1.1],"15F":[267.05,-41.6,0,-1,1.1]},"stops":{}},"EV-C1":{"id":"EV-C1","role":"cinema","faces":{"B1":[285.6,7.6,1,0,1.1],"1F":[285.6,7.6,1,0,1.1],"2F":[315.1,5.2,0,-1,1.1],"3F":[315.1,5.2,0,-1,1.1],"4F":[315.1,5.2,0,-1,1.1]},"stops":{"B1":-5,"1F":0,"2F":10.75,"3F":10.75,"4F":17}},"E3.직원 EV":{"id":"E3.직원 EV","role":"staff","faces":{"B1":[335.95,-40.3,1,0,1.1],"1F":[332.95,-41.6,0,-1,1.1],"2F":[332.95,-41.6,0,-1,1.1],"3F":[332.95,-41.6,0,-1,1.1],"4F":[332.95,-41.6,0,-1,1.1],"5F":[332.95,-41.6,0,-1,1.1],"6F":[332.95,-41.6,0,-1,1.1],"7F":[332.95,-41.6,0,-1,1.1],"8F":[332.95,-41.6,0,-1,1.1],"9F":[332.95,-41.6,0,-1,1.1],"10F":[332.95,-41.6,0,-1,1.1],"11F":[332.95,-41.6,0,-1,1.1],"12F":[332.95,-41.6,0,-1,1.1],"13F":[332.95,-41.6,0,-1,1.1],"14F":[332.95,-41.6,0,-1,1.1],"15F":[332.95,-41.6,0,-1,1.1]},"stops":{}},"EV-C2":{"id":"EV-C2","role":"cinema","faces":{"B1":[314.4,7.6,-1,0,1.1],"1F":[314.4,7.6,-1,0,1.25],"2F":[317.3,5.2,0,-1,1.1],"3F":[317.3,5.2,0,-1,1.1],"4F":[317.3,5.2,0,-1,1.1]},"stops":{"B1":-5,"1F":0,"2F":10.75,"3F":10.75,"4F":17}},"EV-R1":{"id":"EV-R1","role":"dining","faces":{"1F":[307.6,-35.675,-1,0,0.9],"2F":[307.6,-35.675,-1,0,0.9],"3F":[307.6,-35.675,-1,0,0.9],"4F":[307.6,-35.675,-1,0,0.9],"5F":[307.6,-35.675,-1,0,0.9],"6F":[307.6,-35.675,-1,0,0.9],"7F":[307.6,-35.675,-1,0,0.9]},"stops":{"1F":0,"2F":7,"3F":7,"4F":17,"5F":21.5,"6F":26,"7F":30.5}},"EV-R2":{"id":"EV-R2","role":"dining","faces":{"1F":[307.6,-38.675,-1,0,0.9],"2F":[307.6,-38.675,-1,0,0.9],"3F":[307.6,-38.675,-1,0,0.9],"4F":[307.6,-38.675,-1,0,0.9],"5F":[307.6,-38.675,-1,0,0.9],"6F":[307.6,-38.675,-1,0,0.9],"7F":[307.6,-38.675,-1,0,0.9]},"stops":{"1F":0,"2F":7,"3F":7,"4F":17,"5F":21.5,"6F":26,"7F":30.5}}}}, routes={"10F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[275.28,-36.12],[275,-30.8],[272.2,-12.6],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[275.28,-36.12],[275,-30.8],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[308.32,-45.36],[317,-43.68],[324.56,-35.84],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[308.32,-45.36],[317,-43.68],[324.56,-35.84],[325.12,-30.52],[328.65,-26.58]]},"11F":{"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.36,-39.2],[277.8,-31.08],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[308.32,-45.36],[316.44,-43.4],[320.08,-40.88],[322.32,-30.8],[328.65,-26.58]]},"12F":{"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[277.8,-38.64],[277.24,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[308.04,-46.2],[318.4,-42.56],[322.04,-37.24],[322.6,-30.52],[328.65,-26.58]]},"13F":{"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]]},"14F":{},"15F":{},"16F":{"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]]},"17F":{"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.4,-47.32],[312.85,-48.595]]},"1F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.92,-43.96],[275.28,-33.88],[273.04,-30.8],[272.48,-14],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.92,-43.96],[275.28,-33.88],[271.36,-28.28],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289.56,-46.76],[311.12,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[290.4,-45.64],[320.36,-44.52],[324.84,-33.88],[327.08,-30.52],[327.64,-13.72],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[290.4,-45.64],[320.36,-44.52],[324.84,-33.88],[328.48,-28.28],[328.65,-25.02]]},"2F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[272.76,-22.68],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[312.24,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[327.08,-22.4],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[325.4,-30.24],[328.2,-26.6],[328.65,-26.58]]},"3F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[272.76,-22.68],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[312.24,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[327.08,-22.4],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[325.4,-30.24],[328.2,-26.6],[328.65,-26.58]]},"4F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.64,-40.6],[272.76,-22.4],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.64,-40.6],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[312.24,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[327.08,-22.4],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[320.36,-44.52],[325.4,-30.24],[328.2,-26.6],[328.65,-26.58]]},"5F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[272.76,-22.68],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[312.24,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[314.2,-44.52],[319.52,-42.56],[324.56,-32.76],[327.08,-17.92],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[292.36,-45.36],[314.2,-44.52],[319.52,-42.56],[324.56,-32.76],[325.4,-30.24],[328.2,-26.6],[328.65,-26.58]]},"6F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[272.76,-22.12],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[278.92,-40.88],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.68,-47.32],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[317.84,-43.68],[324.56,-36.4],[327.36,-13.16],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[317.84,-43.68],[324.56,-36.4],[325.12,-30.52],[328.65,-26.58]]},"7F":{"W1.고객 EV 1":[[287.09,-50.155],[286.48,-47.04],[278.36,-40.32],[272.76,-22.4],[272.48,-12.88],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.48,-47.04],[278.36,-40.32],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[292.92,-47.6],[308.88,-48.16],[311.4,-49.28],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[298.52,-45.08],[314.76,-44.24],[318.96,-42.84],[324.56,-35],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[298.52,-45.08],[314.76,-44.24],[318.96,-42.84],[324.56,-35],[325.12,-30.52],[328.65,-26.58]]},"8F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[282.56,-44.24],[275.28,-32.76],[272.2,-12.6],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[282.56,-44.24],[275.28,-32.76],[274.72,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[319.24,-42.56],[327.08,-23.8],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[319.24,-42.56],[325.68,-29.96],[328.65,-26.58]]},"9F":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[275.28,-36.12],[275,-30.8],[272.2,-12.6],[271.35,-10.08]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[275.28,-36.12],[275,-30.8],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289,-46.76],[311.12,-47.04],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[289,-46.76],[317,-43.68],[324.56,-35.84],[327.64,-12.88],[328.65,-8.52]],"E2.고객 EV":[[287.09,-50.155],[289,-46.76],[317,-43.68],[324.56,-35.84],[325.12,-30.52],[328.65,-26.58]]},"B1":{"W1.고객 EV 1":[[287.09,-50.155],[286.76,-47.04],[279.2,-44.24],[277.24,-30.52],[273.32,-26.88],[272.76,-15.68],[271.35,-11.78]],"W2.고객 EV":[[287.09,-50.155],[286.76,-47.04],[279.2,-44.24],[277.24,-30.52],[271.35,-26.58]],"B.고객 EV 1":[[287.09,-50.155],[289.28,-46.76],[311.12,-47.04],[312.85,-48.595]],"E1.고객 EV 1":[[287.09,-50.155],[290.12,-45.64],[320.36,-44.52],[322.88,-30.52],[326.8,-26.6],[327.08,-15.96],[328.65,-10.22]],"E2.고객 EV":[[287.09,-50.155],[290.12,-45.64],[320.36,-44.52],[322.88,-30.52],[328.65,-25.02]]},"B2":{}}
const through=new Set(Object.values(routes).flatMap(r=>Object.keys(r)))
const {levels,heights:H,items}=survey
const {abs,min,max,hypot,sign}=Math, clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),eps=1e-7
const A1='A.고객 EV 1',A2='A.고객 EV 2',E2='E2.화물 EV',O=.53, exit=1.29, board=1.29, doorGap=.13
const dir=(a,b)=>sign(H[b]-H[a]),minute=x=>x<240?x+1440:x
const travel=(a,b,role)=>a===b?0:.29+abs(H[b]-H[a])*(role==='freight'?.045:.039)
const closest=h=>levels.reduce((a,k)=>abs(H[a]-h)<=abs(H[k]-h)?a:k)
const pos=(list,m)=>{let i=0,j=list.length;while(i<j){let n=i+j>>1;if(list[n].b<m-eps)i=n+1;else j=n}return i}
const height=(c,k)=>c.stops[k]??H[k]
const serves=(c,k)=>Object.hasOwn(c.faces,k)
function allowed(c,r,m){
 if(!serves(c,r.from)||!serves(c,r.to)||r.from===r.to)return false
 if(r.cars&&!r.cars.includes(c.id)||r.car&&c.id!==r.car)return false
 if(r.bank&&c.id.split('.')[0]!==r.bank)return false
 if(c.role==='freight'||r.role==='freight')return c.role===r.role
 if(c.role==='staff'||r.role==='staff')return c.role===r.role
 if(c.role==='emergency'||r.role==='emergency')return c.role===r.role
 if(c.role==='cinema'&&r.purpose!=='cinema')return false
 if(c.role==='dining'&&r.purpose!=='dining')return false
 if(c.stops[r.from]!=null&&c.stops[r.from]===c.stops[r.to])return false
 if(m<1200)return m>=630||c.id===A1||c.role==='cinema'
 if(c.role==='dining')return [r.from,r.to].every(k=>k==='1F'||k==='7F')
 if(c.id!==A1&&c.role!=='cinema')return false
 const dining=['dining','bar','cafe'].includes(r.purpose),film=r.purpose==='cinema'
 const access=k=>/^B[2-5]$/.test(k)||k==='1F'
 if(dining&&c.id===A1){
  const restaurant=k=>k==='7F'||k==='16F'
  return [r.from,r.to].every(k=>restaurant(k)||access(k))&&(restaurant(r.from)||restaurant(r.to))
 }
 if(film)return c.role==='cinema'?[r.from,r.to].every(k=>['1F','2F','3F','4F'].includes(k)):[r.from,r.to].every(access)
 return false
}
function bank(opt={}){
 const cars={},tickets=new Map,visits=[],rejects=[],local=new Map
 for(const q of Object.values(items)){
  const where=opt.home?.[q.id]||'1F',home=serves(q,where)?where:Object.keys(q.faces)[0]
  const rated={freight:24,guest:18,emergency:18,staff:20,dining:15,cinema:17}[q.role]
  cars[q.id]={...q,home,rated,cap:opt.capacity?.[q.id]??(q.role==='freight'?10:rated),list:[]}
 }
 // Stops are half-open. 'start' is the instant of full opening. The last
 // departing person clears the sill before the first passenger can board.
 function stop(k,start,unload,take,d,who){
  const clear=start+unload,begin=clear+(unload&&take?doorGap:0),end=begin+take
  return {k,a:start-O,start,clear,begin,end,b:end+O,d,who}
 }
 function sample(id,m){
  if(G.Audit38?.run)m=G.Audit38.run.frozenMinute??=G.Day33?.minute??m
  const c=cars[id];if(!c)return null
  const list=c.list,i=pos(list,m),p=list[i-1],s=list[i]
  let label=p?.k||c.home,h=height(c,label),open=0,arrow=p?.d||1,phase='idle',landing=null,load=0
  if(s&&m>=s.a-eps){
   landing=s.k;h=height(c,landing);arrow=s.d
   phase=m<s.start-eps?'opening':m<s.clear-eps?'exit':m<s.begin-eps?'clear':m<s.end-eps?'board':'closing'
   open=m>=s.start-eps&&m<=s.end+eps?1:smooth(min(m-s.a,s.b-m)/O)
   load=s.load??0
  }else if(s){
   const duration=travel(label,s.k,c.role),depart=s.a-duration
   if(duration>0&&m>=depart){
    phase='travel';arrow=dir(label,s.k);h+=(height(c,s.k)-h)*smooth((m-depart)/duration)
   }
  }
  return {id,h,label:landing&&c.stops[landing]!=null&&H[landing]!==h?'M':closest(h),direction:arrow,landing,open,phase,load,capacity:c.cap,arrived:!!landing&&m<s.end-eps,stop:landing?s:null}
 }
 function tx(){return {orders:[],changed:new Map(),base:new Map()}}
 function edit(t,c){if(!t.changed.has(c)){t.base.set(c,c.list);t.changed.set(c,c.list.slice())}return t.changed.get(c)}
 function commit(t){
  if(t.done)return
  for(const [c,list]of t.base)if(c.list!==list)throw Error('replan before commit')
  for(const x of t.orders)if(tickets.has(x.id))throw Error('ride already committed')
  t.done=true
  for(const [c,list]of t.changed)c.list=list
  for(const r of t.orders){tickets.set(r.id,r);visits.push(r)}
 }
 function request(raw,t=null){
  if(G.Audit38?.run)return null
  const once=tickets.get(raw.id)||t?.orders.find(q=>q.id===raw.id)
  if(once){
   if(once.from!==raw.from||once.to!==raw.to||(raw.n||1)!==once.n)throw Error('inconsistent ride '+raw.id)
   return once
  }
  const r={role:'guest',purpose:'retail',n:1,...raw}
  const ts=r.time
  if(!r.id||!Number.isInteger(r.n)||r.n<1||!Number.isFinite(ts)||H[r.from]==null||H[r.to]==null)throw TypeError('bad lift request')
  const d=dir(r.from,r.to);let best=null,why='denied'
  const rate=r.rate||1
  for(const c of Object.values(cars)){
   if(!allowed(c,r,ts))continue
   if(r.n>c.cap){why='oversize';continue}
   const a=t?.changed.get(c)||c.list,ready=ts+(r.approach?.[c.id]||0)
   const option=(v)=>{
    if((v.pick>=1200&&!allowed(c,r,v.pick)||c.role==='guest'&&c.id!==A1&&v.alight+exit*rate>=1200)||v.alight+exit*rate>(r.by??Infinity)+eps)return
    v.score+=((c.id===A1||c.id===A2)&&r.cars?.length>2&&ts>630&&ts<1176?55:0)+(r.egress?.[c.id]||0)*.64
    if(!best||v.score<best.score-eps)best={c,...v}
   }
   why='closed'
   for(let i=pos(a,ready);i<=a.length;i++){
    const p=a[i-1],next=a[i],k=p?.k||c.home
    // A boarding wave can be shared only on its own route, never above capacity.
    if(next?.group&&next.k===r.from&&next.target===r.to&&next.d===d&&next.load+r.n<=c.cap&&ready<=next.begin+eps&&a[i+1]?.k===r.to&&!r.solo){
     option({score:next.begin-ts-.6,share:i,pick:next.begin,alight:a[i+1].start,i})
    }
    const t0=p?.b??min(ts,240),run=travel(k,r.from,c.role)
    // Extra stop on an existing trip. Keep all the earlier promises immutable.
    if(next?.group&&!r.solo&&next.d===d&&next.load+r.n<=c.cap&&a[i+1]?.drop&&ts>1140){
     const dest=a[i+1],after=a[i+2]
     if(next.k===r.from&&ready<=next.begin+eps&&dir(dest.k,r.to)===d){
      const alight=dest.b+travel(dest.k,r.to,c.role)+O
      const add=stop(r.to,alight,exit*rate,0,d,r.id)
      if(!after||add.b+travel(add.k,after.k,c.role)<=after.a+eps)
       option({score:next.begin-ts+.6,i,add,extend:1,pick:next.begin,alight})
     }
     if(dest.k===r.to&&dir(r.from,next.k)===d){
      const pick=next.a-travel(r.from,next.k,c.role)-O-board*rate
      if(pick>=max(ready+.04,max(t0,ts)+run+O)){
       const add=stop(r.from,pick,0,board*rate,d,r.id)
       option({score:pick-ts+.7,i,add,extend:-1,pick,alight:dest.start})
      }
     }
    }
    // If a car is dropping off here, preserve every alighting interval.
    // Extend its existing dwell instead of closing and re-opening on the queue.
    if(p?.drop&&k===r.from&&ready<=p.clear+doorGap&&ts<=p.clear){
     const pick=p.clear+doorGap,s={...p,begin:pick,end:pick+board*rate,b:pick+board*rate+O,d,drop:false}
     const alight=s.b+travel(k,r.to,c.role)+O,e=stop(r.to,alight,exit*rate,0,d,r.id)
     if(!next||e.b+travel(r.to,next.k,c.role)<=next.a+eps)option({score:pick-ts-.15,i,pick,alight,s,e,turn:true})
    }
    const pick=max(ready+.04,max(t0,ts)+run+O)
    if(best&&pick-ts>best.score+1.25&&next)continue
    const s=stop(r.from,pick,0,board*rate,d,r.id)
    const alight=s.b+travel(r.from,r.to,c.role)+O,e=stop(r.to,alight,exit*rate,0,d,r.id)
    if(next&&next.group&&!next.carry&&!next.unload&&next.k===r.to){
     // Insert an exit phase BEFORE the previously promised boarding time.
     const finish=next.begin-doorGap,down=finish-exit*rate,delta=down-alight
     if(delta>=-eps){
      const collect=stop(r.from,pick+delta,0,board*rate,d,r.id)
      const both={...next,a:down-O,start:down,clear:finish,unload:r.n}
      option({i,pick:pick+delta,score:pick+delta-ts-.18,alight:down,s:collect,e:both,join:true})
     }
    }
    if(next&&e.b+travel(r.to,next.k,c.role)>next.a+eps)continue
    const toward=k===r.from?p?.d:dir(k,r.from)
    const penalty=(toward&&toward!==d?.85:0)+run*.23
    option({score:pick-ts+penalty,i,pick,alight,s,e})
    if(!next||next.b>pick+1.45)break
   }
  }
  if(!best){if(!t)rejects.push({...r,reason:why});return null}
  const trial=t||tx(),{c,i,pick,alight}=best,L=edit(trial,c)
  let seat=0,s,e
  if(best.extend){
   const first=L[i]={...L[i],group:false},last=L[i+1]={...L[i+1]},add=best.add
   seat=first.load
   if(best.extend>0){
    first.load+=r.n;last.drop=false;last.carry=r.n
    add.load=r.n;add.drop=true;L.splice(i+2,0,add);s=first;e=add
   }else{
    first.carry=r.n;last.load+=r.n
    add.load=r.n;L.splice(i,0,add);s=add;e=last
   }
  }else if(best.share!=null){
   s=L[i]={...L[i]};e=L[i+1]={...L[i+1]};seat=s.load;s.load+=r.n;if(e.drop)e.load=s.load;else e.unload=s.load
  }else{
   s=best.s;e=best.e;if(best.turn)s.unload=s.load
   Object.assign(s,{load:r.n,target:r.to,group:!r.solo})
   if(!best.join){e.load=r.n;e.drop=true}
   if(best.join)L.splice(i,1,s,e)
   else if(best.turn)L.splice(i-1,1,s,e)
   else L.splice(i,0,s,e)
  }
  const out={...r,car:c.id,pick,alight,depart:s.end,leave:e.clear,seat,wait:pick-ts}
  trial.orders.push(out)
  if(!t)commit(trial)
  return out
 }
 function batch(list){
  // Earliest call first. In the same tick admit the largest accessible party first.
  const order=list.map((v,i)=>[v,i]).sort((a,b)=>a[0].time-b[0].time||(b[0].n||1)-(a[0].n||1)||a[1]-b[1]),out=[]
  for(const [q,i]of order)out[i]=request(q)
  return out
 }

 // Calling from sim.js means that this floor owns a local arrival/departure.
 // The two A portals are already owned by the through journeys. Reserve the
 // other valid portals for the local population; no second simulated car.
 function leaving39(k,t){
  if(!G.Home38?.managed(k))return false
  const end=G.Audit36?.hours(k)?.[2]??1200
  return end>=630&&t>=end-8&&t<end+(k==='12F'?70:40) // 12층 동쪽은 나가는 문이 이 승강기 하나뿐이라 남은 손님을 21:10 까지 태움
 }
 function localPort(k,id,t){
  if(G.Audit38?.run)return false
  const c=cars[id]
  if(!c||!serves(c,k)||id===A1||id===A2||through.has(id)||['freight','emergency','cinema','dining'].includes(c.role))return false
  return c.role==='staff'||t>=630&&t<1200||leaving39(k,t)
 }
 function localCall(k,id,t,incoming){
  if(!localPort(k,id,t)||incoming&&leaving39(k,t))return false
  const c=cars[id],L=c.list,key=id+'/'+k
  const old=local.get(key)
  // Arrival and boarding are different queues even when two actors check
  // the sensor on the same tick. Keep a separate phase per request.
  if(old&&t<old.b){
   if(incoming&&t<old.start-.01)old.hasIn=true
   if(!incoming&&t<old.begin-.01)old.hasOut=true
   return old
  }
  let prev=L.at(-1)
  const from=prev?.k||c.home
  const begin=max(prev?.b??t,t)+travel(from,k,c.role)+O
  // At closing, use one boarding phase. Its 2.1 clock minutes cover seven seconds at normal speed.
  const s=leaving39(k,t)&&!incoming?stop(k,begin,0,2.1,-1,key):stop(k,begin,9.7,9.7,dir(from,k)||1,key)
  s.live=true;s.hasIn=incoming;s.hasOut=!incoming;L.push(s);local.set(key,s)
  return s
 }
 function permit(k,q,incoming,t){
  if(G.Audit38?.run)return false
  const id=q.id,c=cars[id]
  if(!c||!localPort(k,id,t)||q.rider)return false
  const s=localCall(k,id,t,incoming),m=sample(id,t)
  if(!s||m.stop!==s||m.open<1||m.landing!==k)return false
  const n=incoming?'gotIn':'gotOut',start=incoming?s.start:s.begin
  if(s[n]||t<start-eps||t>start+1.35)return false
  if(!incoming&&q.f?.moves?.some(v=>v.id===id&&v.rider&&!v.rider.ride6?.out))return false
  s[n]=true
  return true
 }
 function resetLocal(){
  local.clear()
  for(const c of Object.values(cars))c.list=c.list.filter(s=>!s.live)
 }
 function audit(){
  let overlap=0,overflow=0,closed=0,denied=0,seq=0
  for(const c of Object.values(cars)){
   let p
   for(const s of c.list){
    if(p&&p.b+travel(p.k,s.k,c.role)>s.a+1e-6)overlap++
    if(s.load>c.cap||s.unload>c.cap)overflow++
    if(s.begin<s.clear-eps||s.end<s.begin-eps)seq++
    p=s
   }
  }
  for(const v of visits){
   if(!allowed(cars[v.car],v,v.pick))denied++
   for(const [k,a,b]of [[v.from,v.pick,v.depart],[v.to,v.alight,v.leave]]){
    for(let j=0;j<=8;j++){
     const p=sample(v.car,a+(b-a)*j/8)
     if(p.open!==1||p.landing!==k)closed++
    }
   }
  }
  return {overlap,overflow,closed,denied,seq,duplicates:visits.length-tickets.size}
 }
 return {cars,tickets,visits,request,batch,rejects,tx,commit,sample,localPort,localCall,permit,resetLocal,audit}
}
function applyCar(C,id,f,m,car){
 const p=C.sample(id,m)
 if(!p)return false
 car.h=p.h;car.open=p.landing===f?p.open:0
 car.direction35=p.direction;car.label35=p.label
 car.light35=p.landing===f&&p.arrived;car.phase35=p.phase
 return true
}
function setup(A,D){
 if(A.lift35)return A.lift35
 const C=bank()
 const goal=(name,from,to)=>{
  const s=A.shops[name]
  if(s&&['7F','16F'].includes(s.floor))return s.kind
  if(name==='cinema')return 'cinema'
  return (from==='7F'||to==='7F'||from==='16F'||to==='16F')?'dining':'retail'
 }
 const begin=(r,key,n)=>{r.work35=C.tx();r.qty35=n;r.code35=key}
 const finish=r=>C.commit(r.work35)
 const len=path=>path.slice(1).reduce((d,[x,z],i)=>d+hypot(x-path[i][0],z-path[i][1]),0)
 const cell=(n,z,x,sign)=>[x-sign*(1.91-.35*Math.floor(n/4)),z+.645-(n%4)*.43]
 function pass(r,to,opts,name){
  if(r.no35)return
  const k=r.k,q=[287.09,-50.155],w=2.42
  if(k===to)return
  r.go(q,3.35,'approachLift',opts)
  const time=r.t,t=r.work35
  const approach={[A1]:.08,[A2]:1.1},egress={[A2]:1.1}
  for(const [id,path] of Object.entries(routes[k]||{})){
   const out=routes[to]?.[id];if(!out)continue
   approach[id]=len(path)/4.4+.09;egress[id]=len(out)/4.4
  }
  const v=C.request({id:r.code35+'/'+t.orders.length,from:k,to,time,n:r.qty35,purpose:goal(name,k,to),cars:Object.keys(approach),approach,egress},t)
  if(!v){r.no35=true;return}
  const other=v.car===A2
  const [x,z,sx]=items[v.car].faces[k],side=other?-1:1,yaw=-sx*Math.PI/2
  const path=routes[k]?.[v.car]
  const lane=[...(path?.at(-1)||[287.12,z-.78*side])],sill=[x+.18*sx,z],cab=cell(v.seat,z,x,sx)
  const offset=v.seat%2?-.24:.24
  sill[1]+=offset;lane[0]+=sx*(v.seat>0?.46:0)
  const more={...opts,via:v.car,booking35:v.id,seat35:v.seat}
  if(path)r.path(path.slice(0,-1),4.4,'toQueue',more).go(lane,4.4,'toQueue',more)
  else if(other)r.path([[287.25,-51.85],lane],3,'toQueue',more)
  else r.go(lane,3,'toQueue',more)
  if(r.t>v.pick+eps){r.no35=true;return}
  r.wait(v.pick-r.t,'liftQueue',yaw,more)
  const cross=(first,last,s,e,act)=>{
   const a=hypot(first[0]-sill[0],first[1]-sill[1]),b=hypot(last[0]-sill[0],last[1]-sill[1])
   r.add(sill,(e-s)*a/(a+b),act,undefined,more)
   r.add(last,e-r.t,act,undefined,more)
  }
  cross(lane,cab,v.pick,v.depart,'liftIn')
  r.stops.push({floor:k,id:v.car,a:v.pick,b:v.depart})
  r.k='LIFT'
  const z2=items[v.car].faces[to][1],cab2=[cab[0],cab[1]+(z2-z)]
  r.add(cab2,v.alight-r.t,'lift',sx*Math.PI/2,{...more,from:k,to})
  r.k=to
  const release=[x+sx*1.02,z2+offset]
  sill[1]=z2+offset
  cross(cab2,release,v.alight,v.leave,'alight')
  r.stops.push({floor:to,id:v.car,a:v.alight,b:v.leave})
  const target=to==='B2'?[287.04,-50.12]:(A.data.floors[to]?.cabin?.[0]||[287.15,-50.155])
  if(path)r.path(routes[to][v.car].slice().reverse(),4.4,'leaveLift',more)
  else if(other)r.go([287.3,-51.26],3,'leaveLift',more)
  r.go(target,3,'leaveLift',more)
 }
 C.begin=begin;C.finish=finish;C.pass=pass;C.apply=(id,k,car)=>applyCar(C,id,k,A.minute,car)
 C.door=(k,id,t)=>{let s=C.sample(id,t);return s?.landing===k?s:null}
 C.adapter=k=>({
  accept:id=>C.localPort(k,id,720),
  pass:(q,enter)=>C.permit(k,q,enter,A.minute),
  open:id=>C.door(k,id,A.minute)?.open||0,call:id=>C.localCall(k,id,A.minute,false)
 })
 C.supply=a=>(a.onPlan??=[]).push(()=>supplyPlan(C,a))
 A.lift35=C
 return C
}

// Supply33_D + Cart34. Consolidate the staged roll containers by floor.
// The dock ledger keeps its original callbacks. Change event times only,
// before the host sorts, and never let two floors own the same cage.
function supplyPlan(C,a){
 const cart=G.Cart34,rows=a.cart34?.rows
 if(!cart||!rows)throw Error('Cart34.install must precede Lift35.supply')
 // The kitchen rebuilds the ledger when time moves backwards or to a new day.
 // Release only the reservations of the previous ledger; preserve other owners.
 const B=a.base,car=C.cars[E2]
 if(C.supplyStops37)car.list=car.list.filter(q=>!C.supplyStops37.has(q))
 const out=car.list,prev=out.at(-1)
 if(prev)throw Error('E2 reservations must follow the supply plan')
 const events=new Map(a.plan.map(e=>[e.kind+'/'+e.t.toFixed(5),e]))
 const delay=(kind,key,at)=>{
  const e=events.get(kind+'/'+key.toFixed(5))
  if(!e)throw Error('missing '+kind+' '+key)
  e.t=B+at
 }
 const staged=max(...a.plan.filter(e=>e.kind==='stage').map(e=>e.t))-B
 const cap=car.cap=10, delivery=[],night=[]
 let last='B1',m=staged,waiting=[]
 function serve(k,until,n,action,minHold){
  const start=max(until,m+travel(last,k,'freight')+O),end=start+minHold
  const d=dir(last,k)||1
  out.push({k,a:start-O,start,clear:action==='drop'?end:start,begin:action==='drop'?end:start,end,b:end+O,d,load:n,who:action})
  m=end+O;last=k
  return start
 }
 const runs=a.dispatch.slice().sort((l,r)=>H[l.level]-H[r.level])
 for(let at=0;at<runs.length;at+=cap){
  const stack=runs.slice(at,at+cap)
  if(stack.some(d=>!serves(car,d.level)||!rows.find(r=>r.level===d.level)))throw Error('missing E2 route')
  const source=serve('B1',staged,stack.length,'load',4.2)+3.95
  for(const [j,d] of stack.entries()){
   const k=d.level,f=rows.findIndex(v=>v.level===k),row=rows[f],r=cart.spec[k]
   const minutes=(r.route.m/1.33+.24)*2.4
   const test=cart.trip(k,row.key,0,minutes,minutes+2.28,2*minutes+2.28,row.colour,d)
   // Sample the actual curved route, including the porter behind the truck.
   const [x,z]=r.doors[0]
   let away=0
   for(let t=0;t<=minutes;t+=.025){
    const p=test.read(t)
    if(min(hypot(p.x-x,p.z-z),hypot(p.wx-x,p.wz-z))<.53)away=t
   }
   const hold=min(minutes+.1,away+.24)
   const beg=serve(k,0,stack.length-j,'drop',hold),arr=beg+minutes,back=arr+2.28
   delay('lift',d.from,source);delay('staff',d.to,beg);delay('warehouse',row.back,back);delay('porter34',row.beg,beg)
   Object.assign(d,{from:B+source,to:B+beg})
   a.ready=max(a.ready,B+back)
   delivery.push({k,f,row,d,minutes,hold,beg,arr,back,batch:at/cap,wait:beg-source})
  }
 }
 // Empty return run. Operatives brake at the dock until the car is called.
 for(let i=delivery.length;i>0;i-=cap){
  const group=delivery.slice(max(0,i-cap),i).reverse()
  for(const [j,v]of group.entries()){
   const {k,f,row,d,minutes,hold,beg,arr,back}=v
   const door=serve(k,back+minutes-hold,j+1,'return',hold)
   const home=door+hold,ret=home-minutes
   const o=cart.trip(k,row.key,B+beg,B+arr,B+back,B+back+minutes,row.colour,d)
   rows[f]={...o,home:B+home,ret:B+ret,read(tm){
    const t=tm-B
    const p=o.read(B+(t<=back?t:t<ret?back+.00001:t-ret+back+.00001))
    if(t>back&&t<ret){p.stage='park';p.load=false;p.d=cart.spec[k].route.m}
    p.tm=tm;p.home=B+home
    const st=C.sample(E2,t)
    p.gates[0].open=st.landing===k?st.open:0
    return p
   }}
   v.ret=ret;v.home=home
  }
  serve('B1',0,group.length,'unload',4.2)
 }
 C.supplyStops37=new Set(out)
 C.deliveries=delivery
}
function supply(a){
 const C=G.Day33?.lift35
 if(!C)throw Error('Day33 must start before Supply33')
 C.supply(a)
}
const api={survey,bank,setup,supply,allowed,travel,applyCar}
G.Lift35=api
if(typeof module==='object'&&module.exports)module.exports=api
})(globalThis)
