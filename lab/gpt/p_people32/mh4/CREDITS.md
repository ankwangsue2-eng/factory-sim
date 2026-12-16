# 사용한 원본과 변경 기록

## MakeHuman Community · hm08

- 기본 파일은 [MakeHuman base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)입니다.
- [원본 파일 상단의 공개 선언](https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj)에 따라 2020년 9월 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개된 기본 메시를 사용했습니다. 당시 권리자는 Data Collection AB, Joel Palmius, Jonas Hauquier입니다. 원본 머리말을 tools/base/base.obj에 보존했습니다.
- 사용한 기본 메시의 위치 좌표 19,158개, UV 좌표 21,334개, body 그룹 사각면 13,378개를 읽었습니다. 각 인물의 키와 윤곽, 두상, 턱·귀와 목선을 맞추고, 가려진 면을 덜어낸 뒤 손 모양을 조정했습니다. 헤어와 옷·신발을 따로 재단해 골격 하나와 재질 하나를 쓰는 전신 GLB로 내보냈습니다.

## 원화와 기존판

- 광수님이 제공한 AN’S 전신 원화 full1.jpeg와 full2.jpeg에서 01·02·05의 정면과 옆면만 사용했습니다. 각 사람의 그림 색과 특징은 그 번호에만 사용했습니다. 가려진 뒤쪽은 같은 번호의 윤곽과 색을 바탕으로 추정했습니다.
- 원화에서 잘라낸 범위와 파일 해시는 tools/ref/sources.json, 기존판과 수정판 GLB 해시는 src/catalog.js에 있습니다. 기존판은 lab/gpt/p_people32/mh3의 같은 번호 GLB를 그대로 읽은 MakeHuman 91점판입니다. 눈·눈꺼풀과 입술을 곡면으로 만들고 코·턱·광대와 머리 모양을 바꾸었습니다. 기존판과 수정판에는 같은 시험 동작을 적용합니다.
- CC0 공개 선언은 MakeHuman 기본 메시 범위입니다. 사용자 원화와 기존판에 새 라이선스를 부여하지 않았습니다.
- 표시 엔진은 Three.js r147이며 MIT 조건은 LICENSE-Three.txt에 있습니다. 추가 모델, 생성 서비스와 유료 자산은 사용하지 않았습니다.
