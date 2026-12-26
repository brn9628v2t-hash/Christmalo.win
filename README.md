# Christmas in Pieces

아이폰 Safari 가로형 동판화풍 액션 로그라이트. 이동만 조작하고 공격은 자동으로 이루어진다.

[게임 열기](https://brn9628v2t-hash.github.io/Christmalo.win/) · [단일 HTML 다운로드](out/Christmas_in_Pieces.html)

저장소의 index.html을 정적 호스팅한다. 소스는 src, 원화와 음악은 assets, 설계와 제작 기준은 docs, 검사 코드는 tests에 있다. 오프닝은 검은 바탕의 그림 세 장을 화면 터치로 넘긴다.

로컬 실행은 `python3 -m http.server 8000` 후 `http://localhost:8000`을 연다. `node tests/run.mjs`으로 기능을 확인하고 `node tools/build.mjs`으로 자급식 HTML을 다시 만든다. 서버 저장은 없고 진행은 방문한 사이트의 브라우저 저장소에 기록된다.

구현 범위와 임시 에셋은 [기획 기록](docs/GAME_DESIGN.md), [그래픽 규격](docs/ASSET_GUIDE.md), [수정 지침](AGENTS.md)에 적혀 있다.
