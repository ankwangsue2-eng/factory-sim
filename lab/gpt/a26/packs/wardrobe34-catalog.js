/* 34.1 기본 원단. 제작 창의 별도 등록 파일과 함께 사용합니다. */
;(function(W){
'use strict'
if(W.get('base34_01'))return
const all=W.seasons,ages=W.who,adult=['여','남'],kids=['아이','아기'],live=['여','남','아이']
const pal=s=>s.split(' ').map(v=>parseInt(v,16))
const ink='252731 464a54 34445a 584640 787470 b39982 c0bcb5 f0e5cb',denim='2a3549 556e87 293e52 374a66 383941 59594d 705045 a99179 50384e 764c48 31504f 1f252e c5af90 657364'
const p1='d28d84 ceb1a7 769482 659093 ebd9aa 97abbe dfc8ae c4815a 804151 b7aba1 b196bb ede0ca 334957'
const p2='f9f0dc 90bbca 2c6178 175e72 617789 e4c087 609d93 a1b8a1 de8577 f2e1c1 a24742 354967 b7b8c2'
const p3='763c37 884e37 a06444 b48454 947157 526048 363d3c 6c3839 473443 275156 65655d 9d8a75 c9ae85 243348'
const p4='202329 303540 28354a 5d5350 7c7162 514342 a08c78 706a69 b7a797 ded4be 573749 773838 304c47 785432 515465 a08492'
const shoes='241f22 302b29 45342f 52352a 634338 6c4930 814f32 724039 492c37 893e4c 9e624c 3e403b 424b43 2a4544 233948 273047 495362 705e52 655954 897961 877775 857768 727276 b29977 b39182 9b877f a3a29a ccbf9f d1bcae ddd1c1 e9e4d4 f6edde'
let count=0
function add(칸,형,누구,계절,p,무늬='민무늬',배색=0xebe1c9,간격=.046,두께=0,extra={}){
 const id='base34_'+String(++count).padStart(2,'0')
 W.add({id,칸,누구,계절,나이:[0,110],색:pal(p),모양:W.surface({형,무늬,배색,간격,두께,...extra})})
}
const b=['봄'],u=['여름'],f=['가을'],d=['겨울'],cool=['봄','가을','겨울']
for(const [q,p] of [[b,p1],[u,p2],[f,p3],[d,p4]]){
 add('윗옷',q===u?'반팔':'니트',ages,q,p)
 add('윗옷',q===u?'반팔':'니트',ages,q,p,'가로줄',q===d?0xb1a397:0xecdfcc,.052)
 add('윗옷',q===u?'반팔':'셔츠',ages,q,p,q===f?'체크':q===d?'골지':'세로줄',q===f?0xe5bc83:0xe8dac3,q===f?.062:.021)
 add('윗옷',q===u?'반팔':'블라우스',['여','아이','아기'],q,p,q===u?'도트':q===d?'골지':'잔꽃',0xf4dfc6,.035)
 add('윗옷',q===u?'반팔':'니트',ages,q,p,'배색',0x414a59,.121)
}
add('아래','바지',ages,all,denim)
add('아래','바지',ages,all,ink,'세로줄',0x92897d,.02)
add('아래','바지',ages,['봄','여름'],ink+' '+p1)
add('아래','치마',['여','아이'],all,denim,'체크',0xb19881,.057)
add('아래','치마',['여','아이'],all,ink+' '+denim)
add('겉옷','가디건',live,b,p1,'골지',0xf4ebd7,.011,.004)
add('겉옷','가디건',ages,f,p3,'배색',0xba9f80,.055,.006)
add('겉옷','코트',adult,f,p3,'헤링본',0xb28b62,.021,.009)
add('겉옷','코트',adult,d,p4,'민무늬',0xd2aa78,.052,.013)
add('겉옷','패딩',ages,d,p4,'누빔',0xd0bda6,.082,.017)
add('겉옷','패딩',kids,d,p1+' '+p3,'누빔',0xe2d2c0,.065,.018)
add('겉옷','코트',ages,d,p4,'체크',0xc7b6a1,.067,.010)
for(const h of ['운동화','단화','부츠'])add('신발',h,ages,h==='부츠'?cool:all,shoes,'민무늬',h==='운동화'?0xe7dfce:0x352a23)
for(const h of ['토트','크로스','배낭'])add('가방',h,live,all,denim+' '+p3,'민무늬',0xc59d66)
add('소품','안경',live,all,'352e2b 473e3d 554331 302c32 925952 bfa685')
add('소품','목도리',live,['겨울','가을'],p4+' '+p1,'체크',0xc8ac85)
add('소품','모자',ages,all,ink+' '+p3,'배색')
const hair='20191a 2c2121 382522 281d18 3f302a 19191c 30272b 3f312c 3b281d 482e28 573f37 5a483c'
for(const [u,list] of [['여',[1,3,5,6,9,11,13,15,17,19,26]],['남',[2,4,7,8,10,12,14,16,18,20,27]],['아이',[22,24]]])for(const n of list)
 add('머리','기본',[u],all,hair,'민무늬',0,.04,0,{원형:'guest_'+String(n).padStart(2,'0')})
add('머리','기본',['아기'],all,'362621 2d2320 503d35','민무늬',0,.04,0,{원형:'baby'})
})(window.ANS_WARDROBE)
