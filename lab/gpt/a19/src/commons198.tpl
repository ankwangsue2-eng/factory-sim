;(()=>{
;
const offline18=location.protocol==='file:',videoCache18=window.videoCache18={},asked18=new Set()
const sectionFloors12=window.sectionFloors12=[{"h":0,"rise":6},{"h":6,"rise":6},{"h":12,"rise":5},{"h":17,"rise":4.5},{"h":21.5,"rise":4.5},{"h":26,"rise":4.5},{"h":30.5,"rise":4.2},{"h":34.7,"rise":4.2},{"h":38.9,"rise":4.2},{"h":43.1,"rise":4.2},{"h":47.3,"rise":4.2},{"h":51.5,"rise":4.2},{"h":55.7,"rise":4.2},{"h":59.9,"rise":4.2},{"h":64.1,"rise":4.2},{"h":68.3,"rise":4.2},{"h":72.5,"rise":4.2}]
const cinemaAssets=window.cinemaAssets18={"logo_1.jpg":"packs/asset-8ff1eb7d2d99b3.webp","관사인_01.png":"packs/asset-8fb1539381f073.webp","관사인_02.png":"packs/asset-4162cf2402e2a8.webp","관사인_03.png":"packs/asset-a11a1c925785c6.webp","관사인_04.png":"packs/asset-c6bedabef216d4.webp","로고_01.png":"packs/asset-2f1ee0b239d4b3.webp","로고_01_dark.png":"packs/asset-a585b3cf9d38b4.webp","메뉴판_01.png":"packs/asset-89dad22a14d72f.webp","메뉴판_02.png":"packs/asset-01b3779f839b9d.webp","시간표_01.png":"packs/asset-3cc41f2361193c.webp","시간표_02.png":"packs/asset-291336706797b1.webp","ad_winter_1.mp4":"cinema/video/ad_winter_1.mp4","hall1.mp4":"cinema/video/hall1.mp4","hall2.mp4":"cinema/video/hall2.mp4","hall3.mp4":"cinema/video/hall3.mp4","hall4.mp4":"cinema/video/hall4.mp4","ident_cinema.mp4":"cinema/video/ident_cinema.mp4","trailer_up02.mp4":"cinema/video/trailer_up02.mp4","trailer_up07.mp4":"cinema/video/trailer_up07.mp4","hall1_poster.jpg":"packs/asset-e7fed74533a190.webp","hall2_poster.jpg":"packs/asset-3487246eb7ab98.webp","hall3_poster.jpg":"packs/asset-f9bcf21c81b3d5.webp","hall4_poster.jpg":"packs/asset-9f7f3b32cae0cd.webp","upcoming_01.jpg":"packs/asset-5d70bdda472738.webp","upcoming_02.jpg":"packs/asset-62aa149cf0fb55.webp","upcoming_03.jpg":"packs/asset-59f923830f16fa.webp","upcoming_04.jpg":"packs/asset-df9dd509d6b3c0.webp","upcoming_06.jpg":"packs/asset-2bd2f450eb6831.webp","upcoming_07.jpg":"packs/asset-7507cb132ea187.webp","upcoming_08.jpg":"packs/asset-64e3b483a69f44.webp"}
window.loadArt18=group=>offline18?Loader18.run('사진',['art-'+group]):Promise.resolve()
;
const reel12={
 "night":["ident_cinema","hall1","ad_winter_1","ad_winter_2","ad_winter_3","hall2","trailer_up02","hall3","ad_cafe","hall4","trailer_up07","schedule","performance"],
 "day":["hall1","upcoming_02","hall2","ad_winter_3","hall3","upcoming_07","hall4"],
 "cafe":["ident_cinema","ad_cafe","trailer_up02","ad_winter_2","trailer_up07","ad_cafe"],
 "square":["hall1","hall2","hall3","hall4","trailer_up02","trailer_up07"],
 "gate":["upcoming_01","upcoming_02","upcoming_03","upcoming_04","upcoming_06","upcoming_07","upcoming_08","시각1"],
 "posters":{"ident_cinema":"시간표_01","ad_winter_1":"upcoming_02","ad_winter_2":"upcoming_03","ad_winter_3":"upcoming_08","ad_cafe":"upcoming_06","trailer_up02":"upcoming_02","trailer_up07":"upcoming_07","schedule":"시간표_01","시각1":"시간표_01","시각2":"시간표_02","menu":"메뉴판_01"},
 "titles":{"hall1":"1관 IMAX · 헤일로의 끝 · 12","hall2":"2관 4D · 바람의 협곡 · ALL","hall3":"3관 · 첫눈이 오는 시간 · 12","hall4":"4관 · 불의 능선 · 12"},
 "overlay":[
 {"file":"ident_cinema","t0":4.5,"t1":8,"logo":true,"text":"AN’S 백화점 4층 마당 · 영화관 1~3층","pos":"center","size":30},
 {"file":"ad_winter_2","t0":6,"t1":8,"text":"겨울 선물 · 1층 ~ 3층","pos":"right","size":28},
 {"file":"ad_winter_3","t0":3.5,"t1":8,"logo":true,"text":"이번 겨울, 4층 마당에서\n매일 17:00 ~ 22:00 야외 상영","pos":"center","size":32},
 {"file":"ad_cafe","t0":4,"t1":8,"text":"마당 커피 바\n4층 마당 카페 · 10:00 ~ 22:00","pos":"left","size":46},
 {"file":"trailer_up02","t0":5,"t1":8,"text":"꼬마 등대지기 루미\n2027년 1월 20일 개봉","rating":"ALL","pos":"left","size":42},
 {"file":"trailer_up07","t0":5,"t1":8,"text":"잃어버린 지도의 섬\n2027년 3월 17일 개봉","rating":"12","pos":"left","size":42},
 {"file":"schedule","t0":0,"t1":8,"text":"오늘 밤 상영 시간표","pos":"center","size":48},
 {"file":"performance","t0":0,"t1":8,"text":"주말 저녁 마당 공연","pos":"center","size":56}
 ]}

;
@@plan@@

;
@@kit@@

;
@@finish12@@

;
@@batch@@

;
@@projection@@

;
@@foyer@@

;
@@passages@@

;
@@person@@

;
@@wc13@@


;
@@decor13@@


;
@@service@@

;
@@section12@@


;
@@yard12@@

;
@@cafe12@@

;
@@guests12@@

;
@@cutview12@@

;
@@runtime@@

;
window.theatreImports18={PLAN,linear11,face11,kit11,cinemaStrip12,makePerson,screen11,board12,shape11,wc13,reflect12,cin11,still12,fireKit12,GATE14,reel12,cinemaAssets}
;
function buildNav(...args){return window.theatreFns18.buildNav(...args)}
;
function buildStreet(...args){return window.theatreFns18.buildStreet(...args)}
;
function buildHalls(...args){return window.theatreFns18.buildHalls(...args)}
;
function cinemaGrid(...args){return window.theatreFns18.cinemaGrid(...args)}
;
function cinemaCrowd(...args){return window.theatreFns18.cinemaCrowd(...args)}
;
window.createCinema=createCinema
;
})();
