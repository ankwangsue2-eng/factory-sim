/* B1 – only the counter kitchens and the four fresh departments are owned here.
   The remaining pop-ups still belong to Supply D. All weights are recipe units. */
;(function(G){
'use strict'
const {min,max,PI,hypot,sin,cos}=Math,S=G.Supply33,{smooth,mix}=S
const routes={"B1/무쇠솥 곰탕":{"p":[[267.525,-3.379999999999999],[269.75,-3.285]],"yaw":0,"id":2644,"label":"냉동고 0.6×0.8","score":9.972972833573847},"B1/면가락 칼국수":{"p":[[267.725,0.6200000000000008],[269.95,0.72]],"yaw":0,"id":2660,"label":"냉동고 0.6×0.8","score":9.972753942645795},"B1/도롱 분식":{"p":[[268.65,4.620000000000001],[270.875,4.71]],"yaw":0,"id":2674,"label":"냉동고 0.6×0.8","score":9.97318051921578},"B1/유즈나미 라멘":{"p":[[268.65000000000003,9.34],[270.875,8.72]],"yaw":1.5707963267948966,"id":2686,"label":"냉장고 1.3×0.8","score":9.89023269570291},"B1/붉은등 반점":{"p":[[275.20000000000005,16.255],[274.06,16.96]],"yaw":1.5707963267948966,"id":2697,"label":"냉장고 1.3×0.8","score":9.140382408120944},"B1/사테라 쌀국수":{"p":[[277.87,21.915],[277.915,20.425]],"yaw":1.5707963267948966,"id":2703,"label":"냉장고 0.6×0.6","score":9.290679375318515},"B1/BUN & BRICK":{"p":[[279.6,23.55],[280.265,21.36]],"yaw":3.141592653589793,"id":2704,"label":"냉장고 1.3×0.8","score":9.911261264364157},"B1/오늘찬":{"p":[[330.35499999999996,-41.43],[332.835,-42.765]],"yaw":-1.5707963267948966,"id":2728,"label":"반찬 냉장 쇼케이스 1.8×1.0","score":9.383508388082774},"B1/밀결":{"p":[[316.87499999999994,23.88],[316.83,22.15]],"yaw":-1.5707963267948966,"id":2749,"label":"냉장고 0.8×0.8","score":9.530585161152146},"B1/물비늘":{"p":[[263.97000000000315,-42.76500238823081],[264.87,-42.765]],"yaw":3.14159,"id":2742,"label":"작업대 옆 입고함"},"B1/푸른장 정육":{"p":[[295.34000000000003,-44.38],[296.24,-44.38]],"yaw":3.141592653589793,"id":3548,"label":"작업대 옆 입고함"}}
const floor='B1',ground=.022,name='kitchen35/B1'
const rows=[{"rank":3500,"key":"B1/무쇠솥 곰탕/carry","title":"무쇠솥 곰탕/창고 인수","clip":"carry30","prop":"bin33","text":"3500|무쇠솥 곰탕/창고 인수|carry30|bin33|-","x":269.75,"z":-3.285},{"rank":3501,"key":"B1/무쇠솥 곰탕/wash","title":"무쇠솥 곰탕/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3501|무쇠솥 곰탕/흐르는 물에 씻기|tablet30|basket|-","x":269.75,"z":-3.285},{"rank":3502,"key":"B1/무쇠솥 곰탕/raw","title":"무쇠솥 곰탕/날것 전용 칼질","clip":"tablet30","prop":"redKnife","text":"3502|무쇠솥 곰탕/날것 전용 칼질|tablet30|redKnife|-","x":269.75,"z":-3.285},{"rank":3503,"key":"B1/무쇠솥 곰탕/broth","title":"무쇠솥 곰탕/육수 끓이기","clip":"tablet30","prop":"ladle","text":"3503|무쇠솥 곰탕/육수 끓이기|tablet30|ladle|-","x":269.75,"z":-3.285},{"rank":3504,"key":"B1/무쇠솥 곰탕/rice","title":"무쇠솥 곰탕/밥 뜸들이기","clip":"tablet30","prop":"paddle","text":"3504|무쇠솥 곰탕/밥 뜸들이기|tablet30|paddle|-","x":269.75,"z":-3.285},{"rank":3505,"key":"B1/무쇠솥 곰탕/cut","title":"무쇠솥 곰탕/채소 썰기","clip":"tablet30","prop":"knife","text":"3505|무쇠솥 곰탕/채소 썰기|tablet30|knife|-","x":269.75,"z":-3.285},{"rank":3506,"key":"B1/무쇠솥 곰탕/plate","title":"무쇠솥 곰탕/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3506|무쇠솥 곰탕/그릇에 담기|tablet30|bowl|-","x":269.75,"z":-3.285},{"rank":3507,"key":"B1/무쇠솥 곰탕/display","title":"무쇠솥 곰탕/진열 채우기","clip":"shelf30","prop":"food35","text":"3507|무쇠솥 곰탕/진열 채우기|shelf30|food35|-","x":269.75,"z":-3.285},{"rank":3508,"key":"B1/무쇠솥 곰탕/restock","title":"무쇠솥 곰탕/손질 재료 채움","clip":"carry30","prop":"food35","text":"3508|무쇠솥 곰탕/손질 재료 채움|carry30|food35|-","x":269.75,"z":-3.285},{"rank":3509,"key":"B1/무쇠솥 곰탕/clearMeal","title":"무쇠솥 곰탕/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3509|무쇠솥 곰탕/남은 음식 거두기|plates30|tray33|-","x":269.75,"z":-3.285},{"rank":3510,"key":"B1/무쇠솥 곰탕/rinse","title":"무쇠솥 곰탕/설거지","clip":"glass30","prop":"dish35","text":"3510|무쇠솥 곰탕/설거지|glass30|dish35|-","x":269.75,"z":-3.285},{"rank":3511,"key":"B1/무쇠솥 곰탕/washFloor","title":"무쇠솥 곰탕/바닥 물청소","clip":"mop30","prop":"mop","text":"3511|무쇠솥 곰탕/바닥 물청소|mop30|mop|-","x":269.75,"z":-3.285},{"rank":3512,"key":"B1/무쇠솥 곰탕/sealWaste","title":"무쇠솥 곰탕/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3512|무쇠솥 곰탕/음식물통 밀봉|tie30|bin33|-","x":269.75,"z":-3.285},{"rank":3513,"key":"B1/면가락 칼국수/carry","title":"면가락 칼국수/창고 인수","clip":"carry30","prop":"bin33","text":"3513|면가락 칼국수/창고 인수|carry30|bin33|-","x":269.95,"z":0.72},{"rank":3514,"key":"B1/면가락 칼국수/wash","title":"면가락 칼국수/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3514|면가락 칼국수/흐르는 물에 씻기|tablet30|basket|-","x":269.95,"z":0.72},{"rank":3515,"key":"B1/면가락 칼국수/dough","title":"면가락 칼국수/반죽 밀기","clip":"tablet30","prop":"roller","text":"3515|면가락 칼국수/반죽 밀기|tablet30|roller|-","x":269.95,"z":0.72},{"rank":3516,"key":"B1/면가락 칼국수/cut","title":"면가락 칼국수/채소 썰기","clip":"tablet30","prop":"knife","text":"3516|면가락 칼국수/채소 썰기|tablet30|knife|-","x":269.95,"z":0.72},{"rank":3517,"key":"B1/면가락 칼국수/broth","title":"면가락 칼국수/육수 끓이기","clip":"tablet30","prop":"ladle","text":"3517|면가락 칼국수/육수 끓이기|tablet30|ladle|-","x":269.95,"z":0.72},{"rank":3518,"key":"B1/면가락 칼국수/noodle","title":"면가락 칼국수/면 삶아 건지기","clip":"tablet30","prop":"strainer","text":"3518|면가락 칼국수/면 삶아 건지기|tablet30|strainer|-","x":269.95,"z":0.72},{"rank":3519,"key":"B1/면가락 칼국수/plate","title":"면가락 칼국수/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3519|면가락 칼국수/그릇에 담기|tablet30|bowl|-","x":269.95,"z":0.72},{"rank":3520,"key":"B1/면가락 칼국수/display","title":"면가락 칼국수/진열 채우기","clip":"shelf30","prop":"food35","text":"3520|면가락 칼국수/진열 채우기|shelf30|food35|-","x":269.95,"z":0.72},{"rank":3521,"key":"B1/면가락 칼국수/restock","title":"면가락 칼국수/손질 재료 채움","clip":"carry30","prop":"food35","text":"3521|면가락 칼국수/손질 재료 채움|carry30|food35|-","x":269.95,"z":0.72},{"rank":3522,"key":"B1/면가락 칼국수/clearMeal","title":"면가락 칼국수/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3522|면가락 칼국수/남은 음식 거두기|plates30|tray33|-","x":269.95,"z":0.72},{"rank":3523,"key":"B1/면가락 칼국수/rinse","title":"면가락 칼국수/설거지","clip":"glass30","prop":"dish35","text":"3523|면가락 칼국수/설거지|glass30|dish35|-","x":269.95,"z":0.72},{"rank":3524,"key":"B1/면가락 칼국수/washFloor","title":"면가락 칼국수/바닥 물청소","clip":"mop30","prop":"mop","text":"3524|면가락 칼국수/바닥 물청소|mop30|mop|-","x":269.95,"z":0.72},{"rank":3525,"key":"B1/면가락 칼국수/sealWaste","title":"면가락 칼국수/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3525|면가락 칼국수/음식물통 밀봉|tie30|bin33|-","x":269.95,"z":0.72},{"rank":3526,"key":"B1/도롱 분식/carry","title":"도롱 분식/창고 인수","clip":"carry30","prop":"bin33","text":"3526|도롱 분식/창고 인수|carry30|bin33|-","x":270.875,"z":4.71},{"rank":3527,"key":"B1/도롱 분식/wash","title":"도롱 분식/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3527|도롱 분식/흐르는 물에 씻기|tablet30|basket|-","x":270.875,"z":4.71},{"rank":3528,"key":"B1/도롱 분식/cut","title":"도롱 분식/채소 썰기","clip":"tablet30","prop":"knife","text":"3528|도롱 분식/채소 썰기|tablet30|knife|-","x":270.875,"z":4.71},{"rank":3529,"key":"B1/도롱 분식/sauce","title":"도롱 분식/소스 채우기","clip":"tablet30","prop":"squeeze","text":"3529|도롱 분식/소스 채우기|tablet30|squeeze|-","x":270.875,"z":4.71},{"rank":3530,"key":"B1/도롱 분식/simmer","title":"도롱 분식/양념 졸이기","clip":"tablet30","prop":"spoon","text":"3530|도롱 분식/양념 졸이기|tablet30|spoon|-","x":270.875,"z":4.71},{"rank":3531,"key":"B1/도롱 분식/plate","title":"도롱 분식/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3531|도롱 분식/그릇에 담기|tablet30|bowl|-","x":270.875,"z":4.71},{"rank":3532,"key":"B1/도롱 분식/display","title":"도롱 분식/진열 채우기","clip":"shelf30","prop":"food35","text":"3532|도롱 분식/진열 채우기|shelf30|food35|-","x":270.875,"z":4.71},{"rank":3533,"key":"B1/도롱 분식/restock","title":"도롱 분식/손질 재료 채움","clip":"carry30","prop":"food35","text":"3533|도롱 분식/손질 재료 채움|carry30|food35|-","x":270.875,"z":4.71},{"rank":3534,"key":"B1/도롱 분식/clearMeal","title":"도롱 분식/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3534|도롱 분식/남은 음식 거두기|plates30|tray33|-","x":270.875,"z":4.71},{"rank":3535,"key":"B1/도롱 분식/rinse","title":"도롱 분식/설거지","clip":"glass30","prop":"dish35","text":"3535|도롱 분식/설거지|glass30|dish35|-","x":270.875,"z":4.71},{"rank":3536,"key":"B1/도롱 분식/washFloor","title":"도롱 분식/바닥 물청소","clip":"mop30","prop":"mop","text":"3536|도롱 분식/바닥 물청소|mop30|mop|-","x":270.875,"z":4.71},{"rank":3537,"key":"B1/도롱 분식/sealWaste","title":"도롱 분식/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3537|도롱 분식/음식물통 밀봉|tie30|bin33|-","x":270.875,"z":4.71},{"rank":3538,"key":"B1/유즈나미 라멘/carry","title":"유즈나미 라멘/창고 인수","clip":"carry30","prop":"bin33","text":"3538|유즈나미 라멘/창고 인수|carry30|bin33|-","x":270.875,"z":8.72},{"rank":3539,"key":"B1/유즈나미 라멘/raw","title":"유즈나미 라멘/날것 전용 칼질","clip":"tablet30","prop":"redKnife","text":"3539|유즈나미 라멘/날것 전용 칼질|tablet30|redKnife|-","x":270.875,"z":8.72},{"rank":3540,"key":"B1/유즈나미 라멘/broth","title":"유즈나미 라멘/육수 끓이기","clip":"tablet30","prop":"ladle","text":"3540|유즈나미 라멘/육수 끓이기|tablet30|ladle|-","x":270.875,"z":8.72},{"rank":3541,"key":"B1/유즈나미 라멘/grill","title":"유즈나미 라멘/철판 굽기","clip":"tablet30","prop":"spatula","text":"3541|유즈나미 라멘/철판 굽기|tablet30|spatula|-","x":270.875,"z":8.72},{"rank":3542,"key":"B1/유즈나미 라멘/cut","title":"유즈나미 라멘/채소 썰기","clip":"tablet30","prop":"knife","text":"3542|유즈나미 라멘/채소 썰기|tablet30|knife|-","x":270.875,"z":8.72},{"rank":3543,"key":"B1/유즈나미 라멘/noodle","title":"유즈나미 라멘/면 삶아 건지기","clip":"tablet30","prop":"strainer","text":"3543|유즈나미 라멘/면 삶아 건지기|tablet30|strainer|-","x":270.875,"z":8.72},{"rank":3544,"key":"B1/유즈나미 라멘/plate","title":"유즈나미 라멘/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3544|유즈나미 라멘/그릇에 담기|tablet30|bowl|-","x":270.875,"z":8.72},{"rank":3545,"key":"B1/유즈나미 라멘/display","title":"유즈나미 라멘/진열 채우기","clip":"shelf30","prop":"food35","text":"3545|유즈나미 라멘/진열 채우기|shelf30|food35|-","x":270.875,"z":8.72},{"rank":3546,"key":"B1/유즈나미 라멘/restock","title":"유즈나미 라멘/손질 재료 채움","clip":"carry30","prop":"food35","text":"3546|유즈나미 라멘/손질 재료 채움|carry30|food35|-","x":270.875,"z":8.72},{"rank":3547,"key":"B1/유즈나미 라멘/clearMeal","title":"유즈나미 라멘/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3547|유즈나미 라멘/남은 음식 거두기|plates30|tray33|-","x":270.875,"z":8.72},{"rank":3548,"key":"B1/유즈나미 라멘/rinse","title":"유즈나미 라멘/설거지","clip":"glass30","prop":"dish35","text":"3548|유즈나미 라멘/설거지|glass30|dish35|-","x":270.875,"z":8.72},{"rank":3549,"key":"B1/유즈나미 라멘/washFloor","title":"유즈나미 라멘/바닥 물청소","clip":"mop30","prop":"mop","text":"3549|유즈나미 라멘/바닥 물청소|mop30|mop|-","x":270.875,"z":8.72},{"rank":3550,"key":"B1/유즈나미 라멘/sealWaste","title":"유즈나미 라멘/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3550|유즈나미 라멘/음식물통 밀봉|tie30|bin33|-","x":270.875,"z":8.72},{"rank":3551,"key":"B1/붉은등 반점/carry","title":"붉은등 반점/창고 인수","clip":"carry30","prop":"bin33","text":"3551|붉은등 반점/창고 인수|carry30|bin33|-","x":274.06,"z":16.96},{"rank":3552,"key":"B1/붉은등 반점/wash","title":"붉은등 반점/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3552|붉은등 반점/흐르는 물에 씻기|tablet30|basket|-","x":274.06,"z":16.96},{"rank":3553,"key":"B1/붉은등 반점/raw","title":"붉은등 반점/날것 전용 칼질","clip":"tablet30","prop":"redKnife","text":"3553|붉은등 반점/날것 전용 칼질|tablet30|redKnife|-","x":274.06,"z":16.96},{"rank":3554,"key":"B1/붉은등 반점/cut","title":"붉은등 반점/채소 썰기","clip":"tablet30","prop":"knife","text":"3554|붉은등 반점/채소 썰기|tablet30|knife|-","x":274.06,"z":16.96},{"rank":3555,"key":"B1/붉은등 반점/noodle","title":"붉은등 반점/면 삶아 건지기","clip":"tablet30","prop":"strainer","text":"3555|붉은등 반점/면 삶아 건지기|tablet30|strainer|-","x":274.06,"z":16.96},{"rank":3556,"key":"B1/붉은등 반점/wok","title":"붉은등 반점/볶기","clip":"tablet30","prop":"wok","text":"3556|붉은등 반점/볶기|tablet30|wok|-","x":274.06,"z":16.96},{"rank":3557,"key":"B1/붉은등 반점/plate","title":"붉은등 반점/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3557|붉은등 반점/그릇에 담기|tablet30|bowl|-","x":274.06,"z":16.96},{"rank":3558,"key":"B1/붉은등 반점/display","title":"붉은등 반점/진열 채우기","clip":"shelf30","prop":"food35","text":"3558|붉은등 반점/진열 채우기|shelf30|food35|-","x":274.06,"z":16.96},{"rank":3559,"key":"B1/붉은등 반점/restock","title":"붉은등 반점/손질 재료 채움","clip":"carry30","prop":"food35","text":"3559|붉은등 반점/손질 재료 채움|carry30|food35|-","x":274.06,"z":16.96},{"rank":3560,"key":"B1/붉은등 반점/clearMeal","title":"붉은등 반점/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3560|붉은등 반점/남은 음식 거두기|plates30|tray33|-","x":274.06,"z":16.96},{"rank":3561,"key":"B1/붉은등 반점/rinse","title":"붉은등 반점/설거지","clip":"glass30","prop":"dish35","text":"3561|붉은등 반점/설거지|glass30|dish35|-","x":274.06,"z":16.96},{"rank":3562,"key":"B1/붉은등 반점/washFloor","title":"붉은등 반점/바닥 물청소","clip":"mop30","prop":"mop","text":"3562|붉은등 반점/바닥 물청소|mop30|mop|-","x":274.06,"z":16.96},{"rank":3563,"key":"B1/붉은등 반점/sealWaste","title":"붉은등 반점/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3563|붉은등 반점/음식물통 밀봉|tie30|bin33|-","x":274.06,"z":16.96},{"rank":3564,"key":"B1/사테라 쌀국수/carry","title":"사테라 쌀국수/창고 인수","clip":"carry30","prop":"bin33","text":"3564|사테라 쌀국수/창고 인수|carry30|bin33|-","x":277.915,"z":20.425},{"rank":3565,"key":"B1/사테라 쌀국수/wash","title":"사테라 쌀국수/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3565|사테라 쌀국수/흐르는 물에 씻기|tablet30|basket|-","x":277.915,"z":20.425},{"rank":3566,"key":"B1/사테라 쌀국수/broth","title":"사테라 쌀국수/육수 끓이기","clip":"tablet30","prop":"ladle","text":"3566|사테라 쌀국수/육수 끓이기|tablet30|ladle|-","x":277.915,"z":20.425},{"rank":3567,"key":"B1/사테라 쌀국수/cut","title":"사테라 쌀국수/채소 썰기","clip":"tablet30","prop":"knife","text":"3567|사테라 쌀국수/채소 썰기|tablet30|knife|-","x":277.915,"z":20.425},{"rank":3568,"key":"B1/사테라 쌀국수/noodle","title":"사테라 쌀국수/면 삶아 건지기","clip":"tablet30","prop":"strainer","text":"3568|사테라 쌀국수/면 삶아 건지기|tablet30|strainer|-","x":277.915,"z":20.425},{"rank":3569,"key":"B1/사테라 쌀국수/plate","title":"사테라 쌀국수/그릇에 담기","clip":"tablet30","prop":"bowl","text":"3569|사테라 쌀국수/그릇에 담기|tablet30|bowl|-","x":277.915,"z":20.425},{"rank":3570,"key":"B1/사테라 쌀국수/display","title":"사테라 쌀국수/진열 채우기","clip":"shelf30","prop":"food35","text":"3570|사테라 쌀국수/진열 채우기|shelf30|food35|-","x":277.915,"z":20.425},{"rank":3571,"key":"B1/사테라 쌀국수/restock","title":"사테라 쌀국수/손질 재료 채움","clip":"carry30","prop":"food35","text":"3571|사테라 쌀국수/손질 재료 채움|carry30|food35|-","x":277.915,"z":20.425},{"rank":3572,"key":"B1/사테라 쌀국수/clearMeal","title":"사테라 쌀국수/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3572|사테라 쌀국수/남은 음식 거두기|plates30|tray33|-","x":277.915,"z":20.425},{"rank":3573,"key":"B1/사테라 쌀국수/rinse","title":"사테라 쌀국수/설거지","clip":"glass30","prop":"dish35","text":"3573|사테라 쌀국수/설거지|glass30|dish35|-","x":277.915,"z":20.425},{"rank":3574,"key":"B1/사테라 쌀국수/washFloor","title":"사테라 쌀국수/바닥 물청소","clip":"mop30","prop":"mop","text":"3574|사테라 쌀국수/바닥 물청소|mop30|mop|-","x":277.915,"z":20.425},{"rank":3575,"key":"B1/사테라 쌀국수/sealWaste","title":"사테라 쌀국수/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3575|사테라 쌀국수/음식물통 밀봉|tie30|bin33|-","x":277.915,"z":20.425},{"rank":3576,"key":"B1/BUN & BRICK/carry","title":"BUN & BRICK/창고 인수","clip":"carry30","prop":"bin33","text":"3576|BUN & BRICK/창고 인수|carry30|bin33|-","x":280.265,"z":21.36},{"rank":3577,"key":"B1/BUN & BRICK/wash","title":"BUN & BRICK/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3577|BUN & BRICK/흐르는 물에 씻기|tablet30|basket|-","x":280.265,"z":21.36},{"rank":3578,"key":"B1/BUN & BRICK/cut","title":"BUN & BRICK/채소 썰기","clip":"tablet30","prop":"knife","text":"3578|BUN & BRICK/채소 썰기|tablet30|knife|-","x":280.265,"z":21.36},{"rank":3579,"key":"B1/BUN & BRICK/grill","title":"BUN & BRICK/철판 굽기","clip":"tablet30","prop":"spatula","text":"3579|BUN & BRICK/철판 굽기|tablet30|spatula|-","x":280.265,"z":21.36},{"rank":3580,"key":"B1/BUN & BRICK/toast","title":"BUN & BRICK/굽기","clip":"tablet30","prop":"turner","text":"3580|BUN & BRICK/굽기|tablet30|turner|-","x":280.265,"z":21.36},{"rank":3581,"key":"B1/BUN & BRICK/sauce","title":"BUN & BRICK/소스 채우기","clip":"tablet30","prop":"squeeze","text":"3581|BUN & BRICK/소스 채우기|tablet30|squeeze|-","x":280.265,"z":21.36},{"rank":3582,"key":"B1/BUN & BRICK/burger","title":"BUN & BRICK/버거 쌓기","clip":"tablet30","prop":"bun","text":"3582|BUN & BRICK/버거 쌓기|tablet30|bun|-","x":280.265,"z":21.36},{"rank":3583,"key":"B1/BUN & BRICK/display","title":"BUN & BRICK/진열 채우기","clip":"shelf30","prop":"food35","text":"3583|BUN & BRICK/진열 채우기|shelf30|food35|-","x":280.265,"z":21.36},{"rank":3584,"key":"B1/BUN & BRICK/restock","title":"BUN & BRICK/손질 재료 채움","clip":"carry30","prop":"food35","text":"3584|BUN & BRICK/손질 재료 채움|carry30|food35|-","x":280.265,"z":21.36},{"rank":3585,"key":"B1/BUN & BRICK/clearMeal","title":"BUN & BRICK/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3585|BUN & BRICK/남은 음식 거두기|plates30|tray33|-","x":280.265,"z":21.36},{"rank":3586,"key":"B1/BUN & BRICK/rinse","title":"BUN & BRICK/설거지","clip":"glass30","prop":"dish35","text":"3586|BUN & BRICK/설거지|glass30|dish35|-","x":280.265,"z":21.36},{"rank":3587,"key":"B1/BUN & BRICK/washFloor","title":"BUN & BRICK/바닥 물청소","clip":"mop30","prop":"mop","text":"3587|BUN & BRICK/바닥 물청소|mop30|mop|-","x":280.265,"z":21.36},{"rank":3588,"key":"B1/BUN & BRICK/sealWaste","title":"BUN & BRICK/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3588|BUN & BRICK/음식물통 밀봉|tie30|bin33|-","x":280.265,"z":21.36},{"rank":3589,"key":"B1/오늘찬/carry","title":"오늘찬/창고 인수","clip":"carry30","prop":"bin33","text":"3589|오늘찬/창고 인수|carry30|bin33|-","x":332.835,"z":-42.765},{"rank":3590,"key":"B1/오늘찬/wash","title":"오늘찬/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3590|오늘찬/흐르는 물에 씻기|tablet30|basket|-","x":332.835,"z":-42.765},{"rank":3591,"key":"B1/오늘찬/cut","title":"오늘찬/채소 썰기","clip":"tablet30","prop":"knife","text":"3591|오늘찬/채소 썰기|tablet30|knife|-","x":332.835,"z":-42.765},{"rank":3592,"key":"B1/오늘찬/wok","title":"오늘찬/볶기","clip":"tablet30","prop":"wok","text":"3592|오늘찬/볶기|tablet30|wok|-","x":332.835,"z":-42.765},{"rank":3593,"key":"B1/오늘찬/sauce","title":"오늘찬/소스 채우기","clip":"tablet30","prop":"squeeze","text":"3593|오늘찬/소스 채우기|tablet30|squeeze|-","x":332.835,"z":-42.765},{"rank":3594,"key":"B1/오늘찬/pack","title":"오늘찬/용기에 담기","clip":"tablet30","prop":"box","text":"3594|오늘찬/용기에 담기|tablet30|box|-","x":332.835,"z":-42.765},{"rank":3595,"key":"B1/오늘찬/display","title":"오늘찬/진열 채우기","clip":"shelf30","prop":"food35","text":"3595|오늘찬/진열 채우기|shelf30|food35|-","x":332.835,"z":-42.765},{"rank":3596,"key":"B1/오늘찬/restock","title":"오늘찬/손질 재료 채움","clip":"carry30","prop":"food35","text":"3596|오늘찬/손질 재료 채움|carry30|food35|-","x":332.835,"z":-42.765},{"rank":3597,"key":"B1/오늘찬/clearMeal","title":"오늘찬/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3597|오늘찬/남은 음식 거두기|plates30|tray33|-","x":332.835,"z":-42.765},{"rank":3598,"key":"B1/오늘찬/rinse","title":"오늘찬/설거지","clip":"glass30","prop":"dish35","text":"3598|오늘찬/설거지|glass30|dish35|-","x":332.835,"z":-42.765},{"rank":3599,"key":"B1/오늘찬/washFloor","title":"오늘찬/바닥 물청소","clip":"mop30","prop":"mop","text":"3599|오늘찬/바닥 물청소|mop30|mop|-","x":332.835,"z":-42.765},{"rank":3600,"key":"B1/오늘찬/sealWaste","title":"오늘찬/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3600|오늘찬/음식물통 밀봉|tie30|bin33|-","x":332.835,"z":-42.765},{"rank":3601,"key":"B1/밀결/carry","title":"밀결/창고 인수","clip":"carry30","prop":"bin33","text":"3601|밀결/창고 인수|carry30|bin33|-","x":316.83,"z":22.15},{"rank":3602,"key":"B1/밀결/dough","title":"밀결/반죽 밀기","clip":"tablet30","prop":"roller","text":"3602|밀결/반죽 밀기|tablet30|roller|-","x":316.83,"z":22.15},{"rank":3603,"key":"B1/밀결/proof","title":"밀결/발효","clip":"tablet30","prop":"cloth","text":"3603|밀결/발효|tablet30|cloth|-","x":316.83,"z":22.15},{"rank":3604,"key":"B1/밀결/bake","title":"밀결/우유롤 굽기","clip":"tablet30","prop":"breadTray","text":"3604|밀결/우유롤 굽기|tablet30|breadTray|-","x":316.83,"z":22.15},{"rank":3605,"key":"B1/밀결/pack","title":"밀결/용기에 담기","clip":"tablet30","prop":"box","text":"3605|밀결/용기에 담기|tablet30|box|-","x":316.83,"z":22.15},{"rank":3606,"key":"B1/밀결/display","title":"밀결/진열 채우기","clip":"shelf30","prop":"food35","text":"3606|밀결/진열 채우기|shelf30|food35|-","x":316.83,"z":22.15},{"rank":3607,"key":"B1/밀결/restock","title":"밀결/손질 재료 채움","clip":"carry30","prop":"food35","text":"3607|밀결/손질 재료 채움|carry30|food35|-","x":316.83,"z":22.15},{"rank":3608,"key":"B1/밀결/clearMeal","title":"밀결/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3608|밀결/남은 음식 거두기|plates30|tray33|-","x":316.83,"z":22.15},{"rank":3609,"key":"B1/밀결/rinse","title":"밀결/설거지","clip":"glass30","prop":"dish35","text":"3609|밀결/설거지|glass30|dish35|-","x":316.83,"z":22.15},{"rank":3610,"key":"B1/밀결/washFloor","title":"밀결/바닥 물청소","clip":"mop30","prop":"mop","text":"3610|밀결/바닥 물청소|mop30|mop|-","x":316.83,"z":22.15},{"rank":3611,"key":"B1/밀결/sealWaste","title":"밀결/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3611|밀결/음식물통 밀봉|tie30|bin33|-","x":316.83,"z":22.15},{"rank":3612,"key":"B1/물비늘/carry","title":"물비늘/창고 인수","clip":"carry30","prop":"bin33","text":"3612|물비늘/창고 인수|carry30|bin33|-","x":264.87,"z":-42.765},{"rank":3613,"key":"B1/물비늘/wash","title":"물비늘/흐르는 물에 씻기","clip":"tablet30","prop":"basket","text":"3613|물비늘/흐르는 물에 씻기|tablet30|basket|-","x":264.87,"z":-42.765},{"rank":3614,"key":"B1/물비늘/fillet","title":"물비늘/생선 손질","clip":"tablet30","prop":"fishKnife","text":"3614|물비늘/생선 손질|tablet30|fishKnife|-","x":264.87,"z":-42.765},{"rank":3615,"key":"B1/물비늘/raw","title":"물비늘/날것 전용 칼질","clip":"tablet30","prop":"redKnife","text":"3615|물비늘/날것 전용 칼질|tablet30|redKnife|-","x":264.87,"z":-42.765},{"rank":3616,"key":"B1/물비늘/pack","title":"물비늘/용기에 담기","clip":"tablet30","prop":"box","text":"3616|물비늘/용기에 담기|tablet30|box|-","x":264.87,"z":-42.765},{"rank":3617,"key":"B1/물비늘/ice","title":"물비늘/얼음 깔기","clip":"plates30","prop":"ice35","text":"3617|물비늘/얼음 깔기|plates30|ice35|-","x":264.87,"z":-42.765},{"rank":3618,"key":"B1/물비늘/display","title":"물비늘/진열 채우기","clip":"shelf30","prop":"food35","text":"3618|물비늘/진열 채우기|shelf30|food35|-","x":264.87,"z":-42.765},{"rank":3619,"key":"B1/물비늘/restock","title":"물비늘/손질 재료 채움","clip":"carry30","prop":"food35","text":"3619|물비늘/손질 재료 채움|carry30|food35|-","x":264.87,"z":-42.765},{"rank":3620,"key":"B1/물비늘/clearMeal","title":"물비늘/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3620|물비늘/남은 음식 거두기|plates30|tray33|-","x":264.87,"z":-42.765},{"rank":3621,"key":"B1/물비늘/rinse","title":"물비늘/설거지","clip":"glass30","prop":"dish35","text":"3621|물비늘/설거지|glass30|dish35|-","x":264.87,"z":-42.765},{"rank":3622,"key":"B1/물비늘/washFloor","title":"물비늘/바닥 물청소","clip":"mop30","prop":"mop","text":"3622|물비늘/바닥 물청소|mop30|mop|-","x":264.87,"z":-42.765},{"rank":3623,"key":"B1/물비늘/sealWaste","title":"물비늘/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3623|물비늘/음식물통 밀봉|tie30|bin33|-","x":264.87,"z":-42.765},{"rank":3624,"key":"B1/푸른장 정육/carry","title":"푸른장 정육/창고 인수","clip":"carry30","prop":"bin33","text":"3624|푸른장 정육/창고 인수|carry30|bin33|-","x":296.24,"z":-44.38},{"rank":3625,"key":"B1/푸른장 정육/trim","title":"푸른장 정육/정육 다듬기","clip":"tablet30","prop":"trimKnife","text":"3625|푸른장 정육/정육 다듬기|tablet30|trimKnife|-","x":296.24,"z":-44.38},{"rank":3626,"key":"B1/푸른장 정육/raw","title":"푸른장 정육/날것 전용 칼질","clip":"tablet30","prop":"redKnife","text":"3626|푸른장 정육/날것 전용 칼질|tablet30|redKnife|-","x":296.24,"z":-44.38},{"rank":3627,"key":"B1/푸른장 정육/pack","title":"푸른장 정육/용기에 담기","clip":"tablet30","prop":"box","text":"3627|푸른장 정육/용기에 담기|tablet30|box|-","x":296.24,"z":-44.38},{"rank":3628,"key":"B1/푸른장 정육/display","title":"푸른장 정육/진열 채우기","clip":"shelf30","prop":"food35","text":"3628|푸른장 정육/진열 채우기|shelf30|food35|-","x":296.24,"z":-44.38},{"rank":3629,"key":"B1/푸른장 정육/restock","title":"푸른장 정육/손질 재료 채움","clip":"carry30","prop":"food35","text":"3629|푸른장 정육/손질 재료 채움|carry30|food35|-","x":296.24,"z":-44.38},{"rank":3630,"key":"B1/푸른장 정육/clearMeal","title":"푸른장 정육/남은 음식 거두기","clip":"plates30","prop":"tray33","text":"3630|푸른장 정육/남은 음식 거두기|plates30|tray33|-","x":296.24,"z":-44.38},{"rank":3631,"key":"B1/푸른장 정육/rinse","title":"푸른장 정육/설거지","clip":"glass30","prop":"dish35","text":"3631|푸른장 정육/설거지|glass30|dish35|-","x":296.24,"z":-44.38},{"rank":3632,"key":"B1/푸른장 정육/washFloor","title":"푸른장 정육/바닥 물청소","clip":"mop30","prop":"mop","text":"3632|푸른장 정육/바닥 물청소|mop30|mop|-","x":296.24,"z":-44.38},{"rank":3633,"key":"B1/푸른장 정육/sealWaste","title":"푸른장 정육/음식물통 밀봉","clip":"tie30","prop":"bin33","text":"3633|푸른장 정육/음식물통 밀봉|tie30|bin33|-","x":296.24,"z":-44.38}]
const ops=new Map(rows.map(r=>[r.key,r]))
function register(){
 const data=(G.MOMENTS17_DATA||={})[name]||={key:name,rows:[],models:{}},places={},cfg={places}
 for(const r of rows){
  if(!G.Motions30.info[r.clip])throw Error('B1: '+r.clip)
  places[r.title]=[[r.x,r.z,0,0]]
  cfg[r.rank]={title:r.title,role:'cook',r:.11,stage:{native:true,prop:r.prop,seconds:2.5,tools:false}}
 }
 G.Moments17.append(name,rows.map(r=>r.text).join('\n'),cfg)
 return data.rows
}
const container=k=>({C:'냉장고',F:'냉동고',A:'건식장'})[k]
function install(s){
 const A=s.opt.kitchen33.day,base=s.base,stock=s.stock
 const own=G.MenuB133.filter(m=>routes[m.id])
 const previous=s.opt.menu33
 s.opt.menu33=G.MenuB133.filter(m=>!routes[m.id])
 G.Kitchen33.install(s)
 s.opt.menu33=previous
 const K=s.kitchen,others=K.order,rem=K.remaining,map=K.shops
 const shops=[],purchases=[],trips=[],refusals=[],logs=[],jobs=[],active=new Map()
 const motion=G.Kitchen33Floors['7F']
 let seq=0,market=0
 for(const g of A.journey?.groups||[])for(const q of g.track.list){
  if(q.k!==floor)continue
  const sale=q.shop==='B1'&&q.act==='pay'
  if(!sale&&q.act!=='order')continue
  const d=sale?own[7+market++%4]:own.find(m=>A.shops[q.shop]?.name===m.name)
  if(!d)continue
  purchases.push({site:d.id,t:q.a+base,n:sale?1:g.members.length,receipt:'B1/'+base+'/'+g.members[0].id+'/'+q.n,shop:q.shop,id:g.members[0].id})
 }
 const at=(t,key,fn)=>s.at(t,'B1k35/'+key,fn)
 const count=(m,p,k)=>stock.count(m.id+'/'+p,k)
 function move(m,a,b,k,n){
  if(n&&!stock.move(m.id+'/'+a,m.id+'/'+b,k,n,'35/'+base+'/'+(++seq)))throw Error('B1 입출고 '+[m.name,a,b,k,n])
 }
 function job(m,key,t,dt,o={}){
  const op=ops.get(m.id+'/'+key)
  const a=s.job(key,floor,m.id,t,dt,{station:m.station,cook:true,site:m.id,prop:op?.prop,clip:op?.clip,dish:m.dish,rank:op?.rank,...o})
  m.jobs.push(a);jobs.push(a);return a
 }
 function batch(m,opening=false){
  if(m.closed||m.busy>s.now+.001)return false
  const path=routes[m.id],a=m.station,b=path.p[0]
  const go=motion.path33([...path.p].reverse(),a.yaw,path.yaw,1.39,3.25)
  const back=motion.path33(path.p,path.yaw,a.yaw,1.39,3.25)
  const start=s.now,grab=start+go.time+1.12,depart=grab+1.18,land=depart+back.time,put=land+1.58
  const steps=opening?[...m.steps,...(m.ice?['ice']:[]),'display']:['restock',...m.ice?['ice']:[],'display']
  const dt=min(opening?5.3:4.9,((opening?m.open:m.close)-put-1.6)/steps.length)
  if(dt<1.75)return false
  const n=min(opening?5:4,...m.skus.map(k=>count(m,'창고',k)))
  if(!n)return false
  const bin='보온함/'+(++seq)
  const load=m.ingredients.map(l=>({k:l.slice(1),tr:l[0],n,room:container(l[0])}))
  if(m.ice&&count(m,'창고','전시얼음'))load.push({k:'전시얼음',tr:'F',room:'냉동고',n:1})
  const trip={start,grab,depart,land,put,end:put+.94,go,back,site:m.id,load,path,opening,bin}
  job(m,'carry',start,trip.end-start,{trip})
  trips.push(trip)
  at(grab,'집기',()=>{for(const x of load)move(m,'창고',bin,x.k,x.n)})
  at(put,'내리기',()=>{
   for(const x of load)move(m,bin,x.room,x.k,x.n)
   m.fetch++
  })
  at(trip.end,'풀기',()=>{
   for(const x of load)if(x.k!=='전시얼음'){
    move(m,x.room,'조리대',x.k,x.n);m.used[x.k]=(m.used[x.k]||0)+x.n
   }
   m.fridge++
  })
  let t=trip.end
  for(const step of steps){
   const act=job(m,step,t,dt,{opening,n})
   if(step==='ice')at(act.end,'얼음 교체',()=>{
    if(count(m,'얼음판','전시얼음'))stock.take(m.id+'/얼음판','전시얼음',1,'ice/'+base+'/'+(++seq),'폐기')
    if(count(m,'냉동고','전시얼음'))move(m,'냉동고','얼음판','전시얼음',1)
    m.onIce=true
   })
   t+=dt
  }
  m.busy=t
  at(t,'진열',()=>{
   if(m.closed)throw Error('폐점 후 조리')
   for(const k of m.skus)move(m,'조리대','준비',k,n)
   m.ready+=n;m.made+=n
   logs.push({at:t,site:m.id,kind:opening?'개점 진열':'영업 중 채움',n})
   s.emit('cooked',{id:m.id,dish:m.dish,n,refill:!opening})
   if(m.ready<=3)batch(m)
  })
  return true
 }
 K.remaining=m=>!routes[m.id]?rem(m):min(...m.skus.map(k=>count(m,'창고',k)))
 K.order=function(id,n=1,receipt,t=s.now){
  const m=map.get(id)||map.get('B1/'+id)
  if(!m||!routes[m.id])return others(id,n,receipt,t)
  if(!receipt||!Number.isSafeInteger(n)||n<=0)return false
  if(m.orders.has(receipt))return m.orders.get(receipt)===n
  if(t!==s.now||m.closed||t<m.open||t>=m.close)return false
  if(m.ready<n){m.lost+=n;batch(m);return false}
  const bill=Object.fromEntries(m.skus.map(k=>[k,n]))
  if(!s.book.take(t,stock.place(m.id+'/준비'),'sold:'+m.id,bill,receipt))return false
  m.ready-=n;m.sold+=n;m.orders.set(receipt,n)
  s.emit('meal',{id:m.id,n,receipt,dish:m.dish,used:bill,off:m.discount||0})
  if(m.ready<=3)batch(m)
  return true
 }
 for(const [i,d]of own.entries()){
  const total=max(26,purchases.filter(p=>p.site===d.id).reduce((n,q)=>n+q.n,0)+9)
  const m={...d,idx:i,total,open:base+630,close:base+(i<7?1170:1200),closing:base+1200,ice:d.name==='물비늘',
   skus:d.ingredients.map(v=>v.slice(1)),jobs:[],orders:new Map,busy:0,sold:0,waste:0,lost:0,made:0,ready:0,fridge:0,fetch:0,turn:0,used:{},breaks:[]}
  map.set(m.id,m);shops.push(m)
  for(const l of m.ingredients)s.reserve(l[0],d.id,floor,l.slice(1),total)
  if(m.ice)s.reserve('F',d.id,floor,'전시얼음',12)
  at(base+576+i*.12,'준비',()=>{if(!batch(m,true))throw Error('개점 물량 '+m.id)})
  // Small reserve before lunch covers a cluster of simultaneous orders.
  at(base+661+i*.15,'점심',()=>{if(m.ready<=5)batch(m)})
  at(m.closing,'마감',()=>{
   if(count(m,'얼음판','전시얼음'))stock.take(m.id+'/얼음판','전시얼음',1,'ice/'+base+'/'+(++seq),'폐기')
   m.onIce=false
   for(const l of m.ingredients){const k=l.slice(1),r=container(l[0]);move(m,r,'창고',k,count(m,r,k))}
   logs.push({site:m.id,at:s.now,kind:'마감',n:m.ready})
  })
 }
 for(const p of purchases)at(p.t,'영수증',()=>{if(!K.order(p.site,p.n,p.receipt))refusals.push(p)})
 ;(s.onPlan||=[]).push(()=>{
  for(const a of s.jobs)if(a.floor===floor&&routes[a.place]&&/^(clearMeal|rinse|washFloor|sealWaste)$/.test(a.key)){
   const m=map.get(a.place)
   a.rank=ops.get(m.id+'/'+a.key).rank;m.jobs.push(a);jobs.push(a)
  }
 })
 const state=(s.kitchens33||={})[floor]={floor,by:map,shops,purchases,trips,jobs,refusals,logs,order:K.order,
  get now(){return s.now},mount(T,scene){return mount(T,scene,state)}}
 return state
}
function mount(T,scene,h){
 register()
 const k=G.Kitchen33Floors['7F'],view=S.view(T,scene),work=new Map,models=[]
 function collect(list,visible=()=>true){
  work.clear();models.length=0
  for(const m of h.shops){
   const a=m.station,t=h.now,job=m.jobs.find(j=>t>=j.m&&t<j.end),tr=job?.trip
   const start=m.jobs[0]?.m??Infinity
   if(t<start||t>m.closing+25)continue
   const p=tr?t<tr.depart?tr.go.at(t-tr.start):tr.back.at(t-tr.depart):a
   const id=974010+m.idx
   if(visible(p.x,p.z,ground)){
    list.push({id,body:t>m.closing+10?'clean':'cook',staff:true,x:p.x,z:p.z,yaw:p.yaw,act:p.walk?'walk':job?.key==='washFloor'?'mop':'work',walk:!!p.walk})
    if(job)work.set(id,{p,job,t,u:(t-job.m)/(job.end-job.m),m})
   }
   if(!visible(a.x,a.z,ground))continue
   const g=S.shapes(),y=a.top+.012
   if(m.onIce)for(let i=0;i<16;i++)g.box(i%2?0xcee9f0:0xeffbff,(i%8-3.5)*.056,y+.025,.59+Math.floor(i/8)*.058,.055,.041,.06,.09,.23*i,0)
   const n=m.ready+(job?.key==='display'?job.n*smooth((t-job.m)/(job.end-job.m)):0)
   for(let i=0;i<min(10,n);i++){
    const w=min(1,n-i),x=(i%5-2)*.091,z=.58+Math.floor(i/5)*.086
    g.box(0xece5cd,x,y+.065*w,z,.086,.022*w,.079)
    g.ball([0xc8a070,0xd7bd81,0xc66736,0xdeb381,0xcb5733,0xf3e7b9,0xa36942,0x94a744,0xc6803c,0x79aebe,0xc44b42][m.idx],x,y+.087*w,z,.038,.022*w,.031)
   }
   models.push([g.list,[a.x,ground,a.z],a.yaw])
  }
  return api
 }
 function draw(batch,people){
  view.start()
  for(const r of models)view.add(...r)
  for(const [i,q]of people.entries()){
   const f=work.get(q.id);if(!f)continue
   const {job,p,u,m}=f,h=(q.stature||1)*1.7,tr=job.trip
   const y=m.station.top,origin=[p.x,ground,p.z]
   if(job.key==='washFloor')continue
   let x
   if(tr){
    const t=f.t,d=smooth((t-tr.grab)/1.18)*(1-smooth((t-tr.land)/1.58))
    const grip=smooth((t-tr.grab+1.12)/1.12)*(1-smooth((t-tr.put)/.94))
    const box=mix([0,t<tr.depart?1:y+.095,.414],[0,1.017,.273],d)
    x=k.workPose(p,'carry30',k.hands33(box,grip),[0,1,.41],grip,h,'M',true)
    if(t>=tr.grab-1.12)view.add(k.tote33(box),origin,p.yaw)
   }else if(['ice','display','clearMeal','rinse','sealWaste','restock'].includes(job.key)){
    const b=[.103*sin(PI*2*u),y+.094+.048*sin(u*PI),.366+.063*sin(u*PI)]
    x=k.workPose(p,job.key==='rinse'?'glass30':'plates30',k.hands33(b,1,.121),[0,y,.42],1,h,'M',true)
    const g=S.shapes()
    g.box(job.key==='ice'?0xc6edf8:job.key==='sealWaste'?0x47584b:0xced4cc,b[0],b[1]-.031,b[2],.254,.059,.142)
    view.add(g.list,origin,p.yaw)
   }else x=G.Kitchen33.cell(job.key,u*2.2,{height:h,top:y,dish:m.dish})
   G.Motions30.write(batch,i,x.pose,origin,p.yaw,q,1,!!p.walk)
   view.add(x.parts,origin,p.yaw)
  }
  view.end()
 }
 const api={work,models,collect,draw,root:view.root,dispose:view.dispose}
 return api
}
G.Kitchen35B1={install,register,rows,routes}
if(typeof module==='object'&&module.exports)module.exports=G.Kitchen35B1
})(globalThis)
