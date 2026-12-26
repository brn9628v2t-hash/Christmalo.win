# Christmas in Pieces
기준 파일은 index.html, src, src/data/rules.json이다. docs/GAME_DESIGN.md의 확정 규칙과 ART_DIRECTION.md의 화풍을 바꾸지 않는다. 한국어 가로 화면에서 이동만 직접 조작한다. ID와 기존 저장은 보존한다. 이미지 생성기로 새로운 동판화 원화를 만들고 ASSET_GUIDE.md에 따라 원본과 최적화본을 분리한다. 도형·임시 에셋 및 구버전 소스 재사용 금지. 신체 검수 전에는 pending에서만 읽는다. 변경 시 DECISIONS, CHANGELOG, ASSET_MANIFEST, TEST_REPORT를 갱신한다. node tools/build.mjs 후 node tests/run.mjs 및 브라우저 검사를 수행한다. out은 직접 수정하지 않는다. 승인 후에만 실행 파일들을 Pages 전용 브랜치 루트에 배포한다. 원본, 테스트 세이브와 인증 정보는 배포하지 않는다.

## 검수 배포
GitHub Pages는 main 루트를 읽는다. 검수 HTML은 tools/review-pages.mjs에 별도 Pages 작업 트리의 cip-review 경로를 인자로 전달해 갱신한다. 해당 폴더에서만 변경이 발생하는지 확인한다. 공개 검수판과 승인 후 정식 릴리스를 구분한다. 원본 게임의 루트를 무단으로 교체하지 않는다. npm run build, npm test, npm run balance, npm run browser를 실행하고 배포 후에는 tests/verify-pages.py로 파일을 대조한다.
