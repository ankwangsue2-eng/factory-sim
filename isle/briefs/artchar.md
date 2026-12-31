담당: js/art_char.js, test/char.html, test/char_*.png. 참고 research/look.md(그리기 전 검사 10개 꼭). 약속 6번 전부.
90년대 16비트 도트 게임의 손맛(3D 느낌 금지): 어두운 외곽선, 3~4단계 명암, 왼쪽 위 빛, 차가운 그림자, 뚜렷한 실루엣, 2.5~3등신 유닛. 기존 캐릭터 베끼기 금지. 시대 7×병과 6이 고증대로 다르고 전차·자주포는 탈것. 몸·옷·무기·머리를 겹쳐 조립. 초상 96x96이 특히 중요: 가문끼리 닮고 나이 들고 시대마다 옷깃·머리 모양이 바뀌고 표정 4개, 3/4 각도, 네모 얼굴·빈 눈 금지.
ISLE.IMG에 'portrait_<시대>_<0~7>','unit_<cls>_<시대>_idle|attack','big_<cls>_<시대>_idle|attack' 캔버스가 있으면 그것을 쓰고(파랑 #2040ff~#80a0ff 부분을 나라 색으로 바꾸는 ISLE.ART.recolor 포함) 없으면 코드 그림.
playwright로 4배 크게 찍어 Read로 직접 보고 못난 것은 다시(최소 4번). 확인표 test/char_units.png(7×6), char_big.png, char_faces.png(24명: 가문 4×나이×시대).
