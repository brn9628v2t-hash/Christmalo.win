# Christmas in Pieces

가로 화면에서 즐기는 한국어 자동 전투 로그라이트. 크리스마스 이브, 이름 없는 묘지에 버려진 산타가 자신의 몸을 다시 꿰맨다.

[픽셀아트 검수판 바로 시작](https://brn9628v2t-hash.github.io/Christmalo.win/cip-review/?v=5a4cbf1) · [산타와 몬스터 동작 비교](https://brn9628v2t-hash.github.io/Christmalo.win/cip-review/art_source/review_sheets/review.html?v=5a4cbf1#motion) · [오프닝 마지막 장면과 첫 전투](docs/screens/opening-pace.mp4)

![타이틀](docs/screens/title.png)

## 실행하기
압축을 풀고 `out/Christmas_in_Pieces.html`을 브라우저에서 열면 오프라인으로 실행된다. 여러 파일을 쓰는 웹 버전은 프로젝트 루트에서 `python3 -m http.server 3000`을 실행하고 http://localhost:3000 에 접속한다. iOS 파일 미리보기는 스크립트를 제한할 수 있어 웹 버전을 권한다. 현재 빌드는 검수 전 작업 폴더의 신체 시안을 사용한다.

- 휴대폰을 가로로 돌린다. 새 게임을 시작할 때마다 산타 작업장부터 오프닝이 재생된다. 화면을 눌러 여덟 번째 삽화까지 넘기면 바로 움직일 수 있다. 이어하기는 저장한 방으로 바로 돌아간다. 설정에서 오프닝만 다시 볼 수도 있다.
- 왼쪽 화면을 끌거나 WASD 또는 방향키로 움직인다. 클리어한 방에서는 길게 이동하면 가속한다. 머리만 있는 동안 가까운 적에게 혀를 뻗는다. 팔을 얻으면 장착한 팔로 자동 공격한다. 붉은 문양과 투사체에서 벗어난다.
- 바닥의 물건에 다가가 획득을 누른다. 키보드에서는 E 또는 스페이스도 된다. 갈림길에서는 가시덤불이 걷힌 뒤 원하는 그림이 보이는 통로로 걸어간다. 미니맵의 산타는 현재 위치, 갈색 칸은 지나온 방, 검은색 물음표 칸은 아직 방문하지 않은 방이다.
- 빈 곳에는 신체가 바로 붙는다. 부위 교환과 부착물 관리는 봉합실에서 한다. 도감은 발견 기록을 보존한다.
- 우측 상단이나 Esc로 멈춘다. 전투 중 나가면 그 방의 진입 시점이 복원된다. 도감, 설정, 시도는 브라우저 출처별로 저장된다. 구버전과는 별개다.

## 개발
Node 22 이상에서 `npm install`, `npm run build`, `npm test` 순서로 실행한다. 게임 자체는 npm이나 외부 서버를 요구하지 않는다. `npm run balance`는 독립 전투 및 캠페인 모의시험, `npm run review`는 비교 시트와 관절 검수판을 생성한다. 검수판을 갱신하면 내장 메타데이터가 바뀔 수 있으므로 다시 빌드한다. 브라우저 테스트에는 시스템 Chromium과 Playwright WebKit, 포트 3000의 로컬 서버가 필요하다. 환경에 따라 tests/browser.cjs의 실행 파일 설정을 확인한다.

[기획](docs/GAME_DESIGN.md) · [검증 범위](docs/TEST_REPORT.md) · [밸런스](docs/BALANCE.md) · [제작 결정](docs/DECISIONS.md) · [원화 목록](docs/ASSET_MANIFEST.md)

원본 보존 브랜치는 archive/pre-engraving이다. main의 코드를 새 게임에 포함하지 않았다.

## 링크
- [GitHub Pages 검수판](https://brn9628v2t-hash.github.io/Christmalo.win/cip-review/)
- [신체 조립 및 관절 검수판](https://brn9628v2t-hash.github.io/Christmalo.win/cip-review/art_source/review_sheets/review.html)
- [신규 개발 브랜치](https://github.com/brn9628v2t-hash/Christmalo.win/tree/christmas-in-pieces)
- [구버전 보존 브랜치](https://github.com/brn9628v2t-hash/Christmalo.win/tree/archive/pre-engraving)

## 이전 검수판의 통로 동작
[입구가 열리는 영상](docs/screens/passages.mp4) · [전투 중](docs/screens/passage-closed.png) · [개방 중](docs/screens/passage-mid.png) · [개방 후](docs/screens/passage-open.png)

전투 중에는 입구를 가시덤불이 가로막는다. 클리어하면 양쪽으로 걷히고 그림이 나타난다. 교차한 검은 일반 전투, 투구는 정예, 퍼즐 조각은 퍼즐, 봉투는 사건이다. 그림과 미니맵이 같은 방향을 가리킨다. 선택 보상이 남아 있다면 먼저 획득한다.

## 첫 전투
![묘지에서 혀를 휘두르는 산타](docs/screens/depth-graveyard.jpg)

[구덩이에 버려진 머리에서 첫 전투까지 11초 영상 보기](docs/screens/opening-pace.mp4)

[동작 비교](https://brn9628v2t-hash.github.io/Christmalo.win/cip-review/art_source/review_sheets/review.html?v=5a4cbf1#motion)에서 머리, 몸통, 한 팔, 양팔, 다리, 전신 상태의 움직임과 적 6종의 처치 장면을 볼 수 있다. 같은 화면의 전투 효과 탭에서는 공격과 반응을 비교할 수 있다.

새 여정과 부활은 체력 30/30의 산타 머리로 시작한다. 착지하면서 남기는 핏자국은 피해를 주지 않는다. 처치한 적의 단추는 즉시 합산된다. 첫 전투 보상인 팔을 챙긴 뒤 빛나는 길을 따라간다. 두 번째 전투에서 몸통을 얻을 기회가 있다. 이어하기는 이전에 장착한 신체를 유지한다.

각 장의 길과 방 안의 장애물 위치는 매 여정마다 달라진다. 이어하기에서는 같은 방의 배치를 유지한다. 카메라는 산타를 따라 움직이고, 화면 밖 선택 보상과 열린 출구의 방향은 가장자리에 표시된다. 왼쪽으로 나가면 다음 방의 오른쪽에서 등장한다. 지나온 방향으로 돌아갈 수 없다.

## 재검사
`npm test`에는 아이템 144건, 경로 6,912개 및 60Hz 이동 모의시험 5회가 포함된다. 로컬 서버를 켜고 `node tests/loading.cjs`를 실행하면 몬스터 원화 로딩 실패 및 복구를 검사한다. 공개용 검수 경로는 `node tools/review-pages.mjs <Pages 작업 트리>/cip-review`로 구성하며 루트의 구버전은 그대로 둔다. 신체 원화는 승인 전까지 pending에만 보관한다.

## 원화와 실제 화면
[신체 48종](art_source/review_sheets/parts.png) · [계열별 12종](art_source/review_sheets/families.png) · [혼합 조합](art_source/review_sheets/mixed.png) · [부위가 빠진 조합](art_source/review_sheets/partial.png) · [게임 크기](art_source/review_sheets/scale.png) · [몬스터와 보스](art_source/review_sheets/monsters.png) · [아이템 100종](art_source/review_sheets/items.png)

장비와 방을 지정해 844×390 화면에서 확인한 장별 예시다.

| 1장 이름 없는 묘지 | 2장 할로윈 숲 |
|---|---|
| ![묘지](docs/screens/pixel-stage1.png) | ![할로윈 숲](docs/screens/pixel-stage2.png) |
| **3장 웃는 마을** | **4장 장난감 공장** |
| ![마을](docs/screens/pixel-stage3.png) | ![태엽 왕](docs/screens/pixel-stage4.png) |
| **5장 순록의 설원** | **6장 마녀의 숲** |
| ![설원](docs/screens/pixel-stage5.png) | ![마녀의 숲](docs/screens/pixel-stage6.png) |
