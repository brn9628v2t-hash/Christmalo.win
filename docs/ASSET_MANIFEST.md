## 손그림 아이템과 전투 에셋

`art_source/originals/ink-combat/`의 PNG에서 `node tools/ink-combat.cjs`로 아이템 100컷, 공격 흔적 16컷, 투사체와 상태 효과 36컷, 보조 잉크 컷, 반응 8컷, UI 36컷, 룬 30컷과 적 7컷을 생성한다. 같은 작업으로 제목과 사건·퍼즐·사망·엔딩 WebP도 생성한다. 아이템 0~99와 전투 효과는 기존 식별자 순서에 맞춰 잘라 사용한다. 추가 적 그림은 17, 23, 29, 33, 34, 35, 46에 해당한다.

## 손그림 공간과 오프닝 에셋

`art_source/originals/ink-world/`의 PNG에서 `node tools/ink-world.cjs`로 표지, 맵 배경 14개, 지면 균열과 구멍, 오프닝 3종 WebP, 투명 소품·통로 40컷을 생성한다. 원화는 배포 폴더에 포함하지 않는다. 방과 전투의 식별자는 기존 순서를 따른다. 픽셀 오프닝 시안은 원본 자료로 유지하며 게임 파일 목록에서 제외한다.

## GitHub 손그림 캐릭터

`assets/characters/actors-ink.webp`는 GitHub main 커밋 `410c58e`의 투명 원본과 바이트가 같은 캐릭터 시트다. 6열×7행의 320px 셀 중 0~36을 쓰고, `node tools/ink-atlas.cjs`로 투명 여백을 제외한 경계를 기록한다. 산타 머리, 몬스터, 보스, 3장 선물 자루를 포함한다.

## 수정 시안 오프닝 에셋

원화는 `art_source/originals/pixel/opening-home.png`, `opening-bedroom.png`, `opening-grave.png`에 보관한다. `node tools/opening-art.cjs`로 `assets/story/opening-*.webp`를 재생성한다. 집 원화에서 순록의 중간 동작을 만들고, 침실 원화의 목재 문을 회전시킨다. 흑백 원화의 마지막 컷에는 죽은 산타의 힘 빠진 표정을 사용한다. 암전 효과음은 기존 오디오 시안에서 분리한 `assets/audio/opening-cut.mp3`를 사용한다.

## 첫 등장 지면 에셋

`assets/backgrounds/spawnsoil.webp`와 `spawncrack.webp`는 이전 등장 이미지 시안에서 흙 구멍과 균열을 잘라 투명 WebP로 최적화한 그림이다. 첫 등장에만 불러온다. 기존 산타 머리 스프라이트의 수염 변형을 착지에 사용한다.

# 에셋 목록

픽셀 원화는 art_source/originals/pixel, 신체 검수본은 art_source/pending에 있다. 일부 효과와 소품, 아이템, 사건 및 퍼즐 그림은 art_source/originals의 기존 원화를 픽셀 팔레트로 변환했다. 생성 지시와 제작 요약은 art_source/prompts/pixel에 있다. 셀 번호는 0부터 행 우선으로 읽는다. 신체 48종은 승인 대기 중이다.

| ID | 파일 및 셀 | 용도 | 상태 |
|---|---|---|---|
| attacks | assets/audio/attacks.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| bossmusic | assets/audio/bossmusic.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| ending | assets/audio/ending.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| factory | assets/audio/factory.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| foley | assets/audio/foley.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| grave | assets/audio/grave.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| opening | assets/audio/opening.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| react | assets/audio/react.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| rest | assets/audio/rest.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| rudolf | assets/audio/rudolf.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| snow | assets/audio/snow.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| theme | assets/audio/theme.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| venacha | assets/audio/venacha.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| village | assets/audio/village.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| witch | assets/audio/witch.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| wood | assets/audio/wood.mp3 | BGM 또는 효과음 뱅크 | 생성 · 빌드 연결 |
| cover | assets/backgrounds/cover.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field0 | assets/backgrounds/field0.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field1 | assets/backgrounds/field1.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field2 | assets/backgrounds/field2.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field3 | assets/backgrounds/field3.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field4 | assets/backgrounds/field4.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| field5 | assets/backgrounds/field5.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair0 | assets/backgrounds/lair0.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair1 | assets/backgrounds/lair1.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair2 | assets/backgrounds/lair2.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair3 | assets/backgrounds/lair3.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair4 | assets/backgrounds/lair4.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lair5 | assets/backgrounds/lair5.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| lodge | assets/backgrounds/lodge.webp | 휴식 공간 | 생성 · 빌드 연결 |
| special | assets/backgrounds/special.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| boss | assets/characters/boss.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| foes | assets/characters/foes.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| heads | assets/characters/heads.webp | 산타 표정 9종 · 열매, 잎과 금색 방울 제거 | 원본 및 셀 좌표 교체 · 빌드 연결 |
| items0 | assets/items/items0.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| items1 | assets/items/items1.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| items2 | assets/items/items2.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| items3 | assets/items/items3.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| events0 | assets/story/events0.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| events1 | assets/story/events1.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| finale | assets/story/finale.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| graveyard | assets/story/graveyard.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| prologue | assets/story/prologue.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| puzzles | assets/story/puzzles.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| cuts | assets/ui/cuts.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| fx | assets/ui/fx.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| logo | assets/ui/logo.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| objects | assets/ui/objects.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| passages | assets/ui/passages.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| props | assets/ui/props.webp | 픽셀 지형 장식, 등불 및 화면 표시 16종 | 생성 · 빌드 연결 |
| reactions | assets/ui/reactions.webp | 특수 반응 8종 · 전투와 도감 공용 | 생성 · 빌드 연결 |
| runes | assets/ui/runes.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| strikes | assets/ui/strikes.webp | 전투 효과 16종 | 생성 · 빌드 연결 |
| traces | assets/ui/traces.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| ui | assets/ui/ui.webp | 배경 또는 스프라이트 시트 | 생성 · 빌드 연결 |
| winter | assets/ui/winter.webp | 사선 돌담과 계단, 전경, 낙엽 및 재질별 파편 16종 | 생성 · 빌드 연결 |
| parts0 | art_source/pending/parts0.webp | 배경 또는 스프라이트 시트 | 시안 · 검수 빌드 |
| parts1 | art_source/pending/parts1.webp | 배경 또는 스프라이트 시트 | 시안 · 검수 빌드 |
| parts2 | art_source/pending/parts2.webp | 배경 또는 스프라이트 시트 | 시안 · 검수 빌드 |
| parts3 | art_source/pending/parts3.webp | 배경 또는 스프라이트 시트 | 시안 · 검수 빌드 |
| P0 | art_source/pending/parts0.webp #0 | 산타 몸통 | 검수 대기 · 시안 표시 |
| P1 | art_source/pending/parts0.webp #1 | 산타 왼팔 | 검수 대기 · 시안 표시 |
| P2 | art_source/pending/parts0.webp #2 | 산타 오른팔 | 검수 대기 · 시안 표시 |
| P3 | art_source/pending/parts0.webp #3 | 산타 다리 | 검수 대기 · 시안 표시 |
| P4 | art_source/pending/parts0.webp #4 | 눈사람 몸통 | 검수 대기 · 시안 표시 |
| P5 | art_source/pending/parts0.webp #5 | 눈사람 왼팔 | 검수 대기 · 시안 표시 |
| P6 | art_source/pending/parts0.webp #6 | 눈사람 오른팔 | 검수 대기 · 시안 표시 |
| P7 | art_source/pending/parts0.webp #7 | 눈사람 다리 | 검수 대기 · 시안 표시 |
| P8 | art_source/pending/parts0.webp #8 | 호두까기 몸통 | 검수 대기 · 시안 표시 |
| P9 | art_source/pending/parts0.webp #9 | 호두까기 왼팔 | 검수 대기 · 시안 표시 |
| P10 | art_source/pending/parts0.webp #10 | 호두까기 오른팔 | 검수 대기 · 시안 표시 |
| P11 | art_source/pending/parts0.webp #11 | 호두까기 다리 | 검수 대기 · 시안 표시 |
| P12 | art_source/pending/parts1.webp #0 | 요정 몸통 | 검수 대기 · 시안 표시 |
| P13 | art_source/pending/parts1.webp #1 | 요정 왼팔 | 검수 대기 · 시안 표시 |
| P14 | art_source/pending/parts1.webp #2 | 요정 오른팔 | 검수 대기 · 시안 표시 |
| P15 | art_source/pending/parts1.webp #3 | 요정 다리 | 검수 대기 · 시안 표시 |
| P16 | art_source/pending/parts1.webp #4 | 순록 몸통 | 검수 대기 · 시안 표시 |
| P17 | art_source/pending/parts1.webp #5 | 순록 왼팔 | 검수 대기 · 시안 표시 |
| P18 | art_source/pending/parts1.webp #6 | 순록 오른팔 | 검수 대기 · 시안 표시 |
| P19 | art_source/pending/parts1.webp #7 | 순록 다리 | 검수 대기 · 시안 표시 |
| P20 | art_source/pending/parts1.webp #8 | 진저브레드 몸통 | 검수 대기 · 시안 표시 |
| P21 | art_source/pending/parts1.webp #9 | 진저브레드 왼팔 | 검수 대기 · 시안 표시 |
| P22 | art_source/pending/parts1.webp #10 | 진저브레드 오른팔 | 검수 대기 · 시안 표시 |
| P23 | art_source/pending/parts1.webp #11 | 진저브레드 다리 | 검수 대기 · 시안 표시 |
| P24 | art_source/pending/parts2.webp #0 | 해골 몸통 | 검수 대기 · 시안 표시 |
| P25 | art_source/pending/parts2.webp #1 | 해골 왼팔 | 검수 대기 · 시안 표시 |
| P26 | art_source/pending/parts2.webp #2 | 해골 오른팔 | 검수 대기 · 시안 표시 |
| P27 | art_source/pending/parts2.webp #3 | 해골 다리 | 검수 대기 · 시안 표시 |
| P28 | art_source/pending/parts2.webp #4 | 망자 몸통 | 검수 대기 · 시안 표시 |
| P29 | art_source/pending/parts2.webp #5 | 망자 왼팔 | 검수 대기 · 시안 표시 |
| P30 | art_source/pending/parts2.webp #6 | 망자 오른팔 | 검수 대기 · 시안 표시 |
| P31 | art_source/pending/parts2.webp #7 | 망자 다리 | 검수 대기 · 시안 표시 |
| P32 | art_source/pending/parts2.webp #8 | 크람푸스 몸통 | 검수 대기 · 시안 표시 |
| P33 | art_source/pending/parts2.webp #9 | 크람푸스 왼팔 | 검수 대기 · 시안 표시 |
| P34 | art_source/pending/parts2.webp #10 | 크람푸스 오른팔 | 검수 대기 · 시안 표시 |
| P35 | art_source/pending/parts2.webp #11 | 크람푸스 다리 | 검수 대기 · 시안 표시 |
| P36 | art_source/pending/parts3.webp #0 | 유령 몸통 | 검수 대기 · 시안 표시 |
| P37 | art_source/pending/parts3.webp #1 | 유령 왼팔 | 검수 대기 · 시안 표시 |
| P38 | art_source/pending/parts3.webp #2 | 유령 오른팔 | 검수 대기 · 시안 표시 |
| P39 | art_source/pending/parts3.webp #3 | 유령 다리 | 검수 대기 · 시안 표시 |
| P40 | art_source/pending/parts3.webp #4 | 허수아비 몸통 | 검수 대기 · 시안 표시 |
| P41 | art_source/pending/parts3.webp #5 | 허수아비 왼팔 | 검수 대기 · 시안 표시 |
| P42 | art_source/pending/parts3.webp #6 | 허수아비 오른팔 | 검수 대기 · 시안 표시 |
| P43 | art_source/pending/parts3.webp #7 | 허수아비 다리 | 검수 대기 · 시안 표시 |
| P44 | art_source/pending/parts3.webp #8 | 거미 몸통 | 검수 대기 · 시안 표시 |
| P45 | art_source/pending/parts3.webp #9 | 거미 왼팔 | 검수 대기 · 시안 표시 |
| P46 | art_source/pending/parts3.webp #10 | 거미 오른팔 | 검수 대기 · 시안 표시 |
| P47 | art_source/pending/parts3.webp #11 | 거미 다리 | 검수 대기 · 시안 표시 |
| I0 | assets/items/items0.webp #0 | 산타의 허리띠 | 생성 · 빌드 연결 |
| I1 | assets/items/items0.webp #1 | 낡은 장갑 | 생성 · 빌드 연결 |
| I2 | assets/items/items0.webp #2 | 녹슨 태엽 | 생성 · 빌드 연결 |
| I3 | assets/items/items0.webp #3 | 찢어진 양말 | 생성 · 빌드 연결 |
| I4 | assets/items/items0.webp #4 | 커다란 리본 | 생성 · 빌드 연결 |
| I5 | assets/items/items0.webp #5 | 부러진 방패 | 생성 · 빌드 연결 |
| I6 | assets/items/items0.webp #6 | 작은 나팔 | 생성 · 빌드 연결 |
| I7 | assets/items/items0.webp #7 | 무거운 추 | 생성 · 빌드 연결 |
| I8 | assets/items/items0.webp #8 | 낡은 바늘 | 생성 · 빌드 연결 |
| I9 | assets/items/items0.webp #9 | 빈 단추 주머니 | 생성 · 빌드 연결 |
| I10 | assets/items/items0.webp #10 | 붉은 사탕 | 생성 · 빌드 연결 |
| I11 | assets/items/items0.webp #11 | 부서진 시계 | 생성 · 빌드 연결 |
| I12 | assets/items/items0.webp #12 | 검은 실 | 생성 · 빌드 연결 |
| I13 | assets/items/items0.webp #13 | 오래된 돋보기 | 생성 · 빌드 연결 |
| I14 | assets/items/items0.webp #14 | 행운의 단추 | 생성 · 빌드 연결 |
| I15 | assets/items/items0.webp #15 | 낡은 왕관 | 생성 · 빌드 연결 |
| I16 | assets/items/items0.webp #16 | 금이 간 거울 | 생성 · 빌드 연결 |
| I17 | assets/items/items0.webp #17 | 거인의 신발 | 생성 · 빌드 연결 |
| I18 | assets/items/items0.webp #18 | 금빛 태엽 | 생성 · 빌드 연결 |
| I19 | assets/items/items0.webp #19 | 검은 심장 | 생성 · 빌드 연결 |
| I20 | assets/items/items0.webp #20 | 깨진 종 | 생성 · 빌드 연결 |
| I21 | assets/items/items0.webp #21 | 검은 별 | 생성 · 빌드 연결 |
| I22 | assets/items/items0.webp #22 | 쌍둥이 촛불 | 생성 · 빌드 연결 |
| I23 | assets/items/items0.webp #23 | 부러진 사탕 지팡이 | 생성 · 빌드 연결 |
| I24 | assets/items/items0.webp #24 | 낡은 장난감 총 | 생성 · 빌드 연결 |
| I25 | assets/items/items1.webp #0 | 저주받은 리본 | 생성 · 빌드 연결 |
| I26 | assets/items/items1.webp #1 | 텅 빈 선물 상자 | 생성 · 빌드 연결 |
| I27 | assets/items/items1.webp #2 | 고무공 | 생성 · 빌드 연결 |
| I28 | assets/items/items1.webp #3 | 작은 거울 | 생성 · 빌드 연결 |
| I29 | assets/items/items1.webp #4 | 끝없는 선물 보따리 | 생성 · 빌드 연결 |
| I30 | assets/items/items1.webp #5 | 저주받은 양초 | 생성 · 빌드 연결 |
| I31 | assets/items/items1.webp #6 | 썩은 사탕 | 생성 · 빌드 연결 |
| I32 | assets/items/items1.webp #7 | 녹지 않는 눈송이 | 생성 · 빌드 연결 |
| I33 | assets/items/items1.webp #8 | 얼어붙은 심장 | 생성 · 빌드 연결 |
| I34 | assets/items/items1.webp #9 | 독이 든 쿠키 | 생성 · 빌드 연결 |
| I35 | assets/items/items1.webp #10 | 불타는 성냥 | 생성 · 빌드 연결 |
| I36 | assets/items/items1.webp #11 | 악몽의 종 | 생성 · 빌드 연결 |
| I37 | assets/items/items1.webp #12 | 가시 리본 | 생성 · 빌드 연결 |
| I38 | assets/items/items1.webp #13 | 검은 눈물 | 생성 · 빌드 연결 |
| I39 | assets/items/items1.webp #14 | 마녀의 저주 | 생성 · 빌드 연결 |
| I40 | assets/items/items1.webp #15 | 썩은 쿠키 | 생성 · 빌드 연결 |
| I41 | assets/items/items1.webp #16 | 낡은 붕대 | 생성 · 빌드 연결 |
| I42 | assets/items/items1.webp #17 | 검은 깃털 | 생성 · 빌드 연결 |
| I43 | assets/items/items1.webp #18 | 부서진 거울 | 생성 · 빌드 연결 |
| I44 | assets/items/items1.webp #19 | 가시 목걸이 | 생성 · 빌드 연결 |
| I45 | assets/items/items1.webp #20 | 빈 석관 | 생성 · 빌드 연결 |
| I46 | assets/items/items1.webp #21 | 마지막 촛불 | 생성 · 빌드 연결 |
| I47 | assets/items/items1.webp #22 | 죽지 않는 심장 | 생성 · 빌드 연결 |
| I48 | assets/items/items1.webp #23 | 낡은 썰매 | 생성 · 빌드 연결 |
| I49 | assets/items/items1.webp #24 | 흩어진 단추 | 생성 · 빌드 연결 |
| I50 | assets/items/items2.webp #0 | 찢어진 지도 | 생성 · 빌드 연결 |
| I51 | assets/items/items2.webp #1 | 미끄러운 비누 | 생성 · 빌드 연결 |
| I52 | assets/items/items2.webp #2 | 무거운 종 | 생성 · 빌드 연결 |
| I53 | assets/items/items2.webp #3 | 검은 발자국 | 생성 · 빌드 연결 |
| I54 | assets/items/items2.webp #4 | 뒤틀린 공간 | 생성 · 빌드 연결 |
| I55 | assets/items/items2.webp #5 | 울지 않는 인형 | 생성 · 빌드 연결 |
| I56 | assets/items/items2.webp #6 | 까마귀 인형 | 생성 · 빌드 연결 |
| I57 | assets/items/items2.webp #7 | 작은 눈사람 | 생성 · 빌드 연결 |
| I58 | assets/items/items2.webp #8 | 망가진 병정 | 생성 · 빌드 연결 |
| I59 | assets/items/items2.webp #9 | 저주받은 장난감 상자 | 생성 · 빌드 연결 |
| I60 | assets/items/items2.webp #10 | 뒤집힌 십자가 | 생성 · 빌드 연결 |
| I61 | assets/items/items2.webp #11 | 피 묻은 명단 | 생성 · 빌드 연결 |
| I62 | assets/items/items2.webp #12 | 금빛 단추 | 생성 · 빌드 연결 |
| I63 | assets/items/items2.webp #13 | 도박꾼의 주사위 | 생성 · 빌드 연결 |
| I64 | assets/items/items2.webp #14 | 탐욕의 선물 상자 | 생성 · 빌드 연결 |
| I65 | assets/items/items2.webp #15 | 얼음 결정 | 생성 · 빌드 연결 |
| I66 | assets/items/items2.webp #16 | 독버섯 | 생성 · 빌드 연결 |
| I67 | assets/items/items2.webp #17 | 불씨 | 생성 · 빌드 연결 |
| I68 | assets/items/items2.webp #18 | 작은 종 | 생성 · 빌드 연결 |
| I69 | assets/items/items2.webp #19 | 가시 | 생성 · 빌드 연결 |
| I70 | assets/items/items2.webp #20 | 태엽 장치 | 생성 · 빌드 연결 |
| I71 | assets/items/items2.webp #21 | 검은 사슬 | 생성 · 빌드 연결 |
| I72 | assets/items/items2.webp #22 | 저주받은 눈 | 생성 · 빌드 연결 |
| I73 | assets/items/items2.webp #23 | 영혼 조각 | 생성 · 빌드 연결 |
| I74 | assets/items/items2.webp #24 | 까마귀 깃 | 생성 · 빌드 연결 |
| I75 | assets/items/items3.webp #0 | 깨진 방울 | 생성 · 빌드 연결 |
| I76 | assets/items/items3.webp #1 | 붉은 실 | 생성 · 빌드 연결 |
| I77 | assets/items/items3.webp #2 | 쌍둥이 불꽃 | 생성 · 빌드 연결 |
| I78 | assets/items/items3.webp #3 | 날카로운 지팡이 | 생성 · 빌드 연결 |
| I79 | assets/items/items3.webp #4 | 화약 주머니 | 생성 · 빌드 연결 |
| I80 | assets/items/items3.webp #5 | 반사 거울 | 생성 · 빌드 연결 |
| I81 | assets/items/items3.webp #6 | 튀어 오르는 구슬 | 생성 · 빌드 연결 |
| I82 | assets/items/items3.webp #7 | 마녀의 실 | 생성 · 빌드 연결 |
| I83 | assets/items/items3.webp #8 | 낡은 톱날 | 생성 · 빌드 연결 |
| I84 | assets/items/items3.webp #9 | 거인의 손톱 | 생성 · 빌드 연결 |
| I85 | assets/items/items3.webp #10 | 철판 | 생성 · 빌드 연결 |
| I86 | assets/items/items3.webp #11 | 솜뭉치 | 생성 · 빌드 연결 |
| I87 | assets/items/items3.webp #12 | 영혼의 병 | 생성 · 빌드 연결 |
| I88 | assets/items/items3.webp #13 | 작은 관 | 생성 · 빌드 연결 |
| I89 | assets/items/items3.webp #14 | 장난감 심장 | 생성 · 빌드 연결 |
| I90 | assets/items/items3.webp #15 | 녹슨 박차 | 생성 · 빌드 연결 |
| I91 | assets/items/items3.webp #16 | 부러진 발굽 | 생성 · 빌드 연결 |
| I92 | assets/items/items3.webp #17 | 기름병 | 생성 · 빌드 연결 |
| I93 | assets/items/items3.webp #18 | 낡은 바퀴 | 생성 · 빌드 연결 |
| I94 | assets/items/items3.webp #19 | 마녀의 신발 | 생성 · 빌드 연결 |
| I95 | assets/items/items3.webp #20 | 작은 생강 과자 | 생성 · 빌드 연결 |
| I96 | assets/items/items3.webp #21 | 따뜻한 우유 | 생성 · 빌드 연결 |
| I97 | assets/items/items3.webp #22 | 크리스마스 푸딩 | 생성 · 빌드 연결 |
| I98 | assets/items/items3.webp #23 | 단추 주머니 | 생성 · 빌드 연결 |
| I99 | assets/items/items3.webp #24 | 금빛 선물 상자 | 생성 · 빌드 연결 |
| E0 | assets/characters/foes.webp #0 | 요정 해골 | 생성 · 빌드 연결 |
| E1 | assets/characters/foes.webp #1 | 순록 머리뼈 | 생성 · 빌드 연결 |
| E2 | assets/characters/foes.webp #2 | 망자 | 생성 · 빌드 연결 |
| E3 | assets/characters/foes.webp #3 | 까마귀 | 생성 · 빌드 연결 |
| E4 | assets/characters/foes.webp #4 | 유령 | 생성 · 빌드 연결 |
| E5 | assets/characters/foes.webp #5 | 움직이는 고목 | 생성 · 빌드 연결 |
| E6 | assets/characters/foes.webp #6 | 거미 | 생성 · 빌드 연결 |
| E7 | assets/characters/foes.webp #7 | 허수아비 | 생성 · 빌드 연결 |
| E8 | assets/characters/foes.webp #8 | 호박 괴물 | 생성 · 빌드 연결 |
| E9 | assets/characters/foes.webp #9 | 늑대인간 | 생성 · 빌드 연결 |
| E10 | assets/characters/foes.webp #10 | 박쥐 | 생성 · 빌드 연결 |
| E11 | assets/characters/foes.webp #11 | 해골 기사 | 생성 · 빌드 연결 |
| E12 | assets/characters/foes.webp #12 | 진저브레드 | 생성 · 빌드 연결 |
| E13 | assets/characters/foes.webp #13 | 눈사람 | 생성 · 빌드 연결 |
| E14 | assets/characters/foes.webp #14 | 웃는 인형 | 생성 · 빌드 연결 |
| E15 | assets/characters/foes.webp #15 | 움직이는 선물 | 생성 · 빌드 연결 |
| E16 | assets/characters/foes.webp #16 | 사탕 괴물 | 생성 · 빌드 연결 |
| E17 | assets/characters/foes.webp #17 | 호박 경비대 | 생성 · 빌드 연결 |
| E18 | assets/characters/foes.webp #18 | 요정 | 생성 · 빌드 연결 |
| E19 | assets/characters/foes.webp #19 | 호두까기 | 생성 · 빌드 연결 |
| E20 | assets/characters/foes.webp #20 | 태엽 병정 | 생성 · 빌드 연결 |
| E21 | assets/characters/foes.webp #21 | 장난감 기차 | 생성 · 빌드 연결 |
| E22 | assets/characters/foes.webp #22 | 기계 인형 | 생성 · 빌드 연결 |
| E23 | assets/characters/foes.webp #23 | 설탕 근위병 | 생성 · 빌드 연결 |
| E24 | assets/characters/foes.webp #24 | 순록 | 생성 · 빌드 연결 |
| E25 | assets/characters/foes.webp #25 | 얼음 괴물 | 생성 · 빌드 연결 |
| E26 | assets/characters/foes.webp #26 | 설원 늑대 | 생성 · 빌드 연결 |
| E27 | assets/characters/foes.webp #27 | 눈보라 정령 | 생성 · 빌드 연결 |
| E28 | assets/characters/foes.webp #28 | 얼어붙은 망자 | 생성 · 빌드 연결 |
| E29 | assets/characters/foes.webp #29 | 강철 곰 | 생성 · 빌드 연결 |
| E30 | assets/characters/foes.webp #30 | 저주받은 인형 | 생성 · 빌드 연결 |
| E31 | assets/characters/foes.webp #31 | 마녀의 사역마 | 생성 · 빌드 연결 |
| E32 | assets/characters/foes.webp #32 | 마녀의 그림자 | 생성 · 빌드 연결 |
| E33 | assets/characters/foes.webp #33 | 살아있는 나무 | 생성 · 빌드 연결 |
| E34 | assets/characters/foes.webp #34 | 마법 피조물 | 생성 · 빌드 연결 |
| E35 | assets/characters/foes.webp #35 | 서리 사슴 | 생성 · 빌드 연결 |
| E36 | assets/characters/boss.webp #0 | 장의사 모로 | 생성 · 빌드 연결 |
| E37 | assets/characters/boss.webp #1 | 납골당의 거인 | 생성 · 빌드 연결 |
| E38 | assets/characters/boss.webp #2 | 크람푸스 | 생성 · 빌드 연결 |
| E39 | assets/characters/boss.webp #3 | 실 잣는 과부 | 생성 · 빌드 연결 |
| E40 | assets/characters/boss.webp #4 | 미소의 도리스 | 생성 · 빌드 연결 |
| E41 | assets/characters/boss.webp #5 | 설탕 마녀 | 생성 · 빌드 연결 |
| E42 | assets/characters/boss.webp #6 | 요정 대장 니콜 | 생성 · 빌드 연결 |
| E43 | assets/characters/boss.webp #7 | 태엽 왕 | 생성 · 빌드 연결 |
| E44 | assets/characters/boss.webp #8 | 루돌프 | 생성 · 빌드 연결 |
| E45 | assets/characters/boss.webp #9 | 베나차 | 생성 · 빌드 연결 |
| E46 | assets/characters/boss.webp #10 | 가시 기사 | 생성 · 빌드 연결 |
| V0 | assets/story/events0.webp #0 | 울고 있는 묘비 | 생성 · 빌드 연결 |
| V1 | assets/story/events0.webp #1 | 정체불명의 봉합사 | 생성 · 빌드 연결 |
| V2 | assets/story/events0.webp #2 | 빈 무덤 | 생성 · 빌드 연결 |
| V3 | assets/story/events0.webp #3 | 꺼진 등불 | 생성 · 빌드 연결 |
| V4 | assets/story/events0.webp #4 | 뼛조각 편지 | 생성 · 빌드 연결 |
| V5 | assets/story/events0.webp #5 | 말하는 호박 | 생성 · 빌드 연결 |
| V6 | assets/story/events0.webp #6 | 검은 고양이 | 생성 · 빌드 연결 |
| V7 | assets/story/events0.webp #7 | 마녀의 가마솥 | 생성 · 빌드 연결 |
| V8 | assets/story/events0.webp #8 | 거미줄 그네 | 생성 · 빌드 연결 |
| V9 | assets/story/events0.webp #9 | 녹슨 덫 | 생성 · 빌드 연결 |
| V10 | assets/story/events0.webp #10 | 웃지 않는 아이 | 생성 · 빌드 연결 |
| V11 | assets/story/events0.webp #11 | 세 개의 선물 | 생성 · 빌드 연결 |
| V12 | assets/story/events0.webp #12 | 망가진 인형 | 생성 · 빌드 연결 |
| V13 | assets/story/events0.webp #13 | 사탕 가게 | 생성 · 빌드 연결 |
| V14 | assets/story/events0.webp #14 | 웃음 가면 | 생성 · 빌드 연결 |
| V15 | assets/story/events1.webp #0 | 도망친 요정 | 생성 · 빌드 연결 |
| V16 | assets/story/events1.webp #1 | 야간 출근부 | 생성 · 빌드 연결 |
| V17 | assets/story/events1.webp #2 | 불량품 상자 | 생성 · 빌드 연결 |
| V18 | assets/story/events1.webp #3 | 잠든 병정 | 생성 · 빌드 연결 |
| V19 | assets/story/events1.webp #4 | 멈춘 굴뚝 | 생성 · 빌드 연결 |
| V20 | assets/story/events1.webp #5 | 버려진 썰매 | 생성 · 빌드 연결 |
| V21 | assets/story/events1.webp #6 | 부러진 뿔 | 생성 · 빌드 연결 |
| V22 | assets/story/events1.webp #7 | 얇은 얼음 | 생성 · 빌드 연결 |
| V23 | assets/story/events1.webp #8 | 붉은 코 | 생성 · 빌드 연결 |
| V24 | assets/story/events1.webp #9 | 빈 마구간 | 생성 · 빌드 연결 |
| V25 | assets/story/events1.webp #10 | 저주받은 거울 | 생성 · 빌드 연결 |
| V26 | assets/story/events1.webp #11 | 예언 | 생성 · 빌드 연결 |
| V27 | assets/story/events1.webp #12 | 그림자 | 생성 · 빌드 연결 |
| V28 | assets/story/events1.webp #13 | 가시 왕관 | 생성 · 빌드 연결 |
| V29 | assets/story/events1.webp #14 | 마지막 계약 | 생성 · 빌드 연결 |
| winter-0 | assets/ui/winter.webp #0 | 눈덮인돌담 | 생성 · 연결 |
| winter-1 | assets/ui/winter.webp #1 | 석조계단 | 생성 · 연결 |
| winter-2 | assets/ui/winter.webp #2 | 철책 | 생성 · 연결 |
| winter-3 | assets/ui/winter.webp #3 | 양초 | 생성 · 연결 |
| winter-4 | assets/ui/winter.webp #4 | 무성한가지 | 생성 · 연결 |
| winter-5 | assets/ui/winter.webp #5 | 묘비무리 | 생성 · 연결 |
| winter-6 | assets/ui/winter.webp #6 | 관목 | 생성 · 연결 |
| winter-7 | assets/ui/winter.webp #7 | 매달린등불 | 생성 · 연결 |
| winter-8 | assets/ui/winter.webp #8 | 단풍잎 | 생성 · 연결 |
| winter-9 | assets/ui/winter.webp #9 | 참나무잎 | 생성 · 연결 |
| winter-10 | assets/ui/winter.webp #10 | 뼈 | 생성 · 연결 |
| winter-11 | assets/ui/winter.webp #11 | 나무조각 | 생성 · 연결 |
| winter-12 | assets/ui/winter.webp #12 | 과자조각 | 생성 · 연결 |
| winter-13 | assets/ui/winter.webp #13 | 톱니바퀴 | 생성 · 연결 |
| winter-14 | assets/ui/winter.webp #14 | 얼음조각 | 생성 · 연결 |
| winter-15 | assets/ui/winter.webp #15 | 천조각 | 생성 · 연결 |
| props-0 | assets/ui/props.webp #0 | 눈덮인묘비 | 생성 · 연결 |
| props-1 | assets/ui/props.webp #1 | 붉은관 | 생성 · 연결 |
| props-2 | assets/ui/props.webp #2 | 등불기둥 | 생성 · 연결 |
| props-3 | assets/ui/props.webp #3 | 가로등 | 생성 · 연결 |
| props-4 | assets/ui/props.webp #4 | 철책 | 생성 · 연결 |
| props-5 | assets/ui/props.webp #5 | 고목 | 생성 · 연결 |
| props-6 | assets/ui/props.webp #6 | 가시덤불 | 생성 · 연결 |
| props-7 | assets/ui/props.webp #7 | 십자가 | 생성 · 연결 |
| props-8 | assets/ui/props.webp #8 | 심장 | 생성 · 연결 |
| props-9 | assets/ui/props.webp #9 | 단추 | 생성 · 연결 |
| props-10 | assets/ui/props.webp #10 | 일시정지 | 생성 · 연결 |
| props-11 | assets/ui/props.webp #11 | 등불 | 생성 · 연결 |
| props-12 | assets/ui/props.webp #12 | 호박 | 생성 · 연결 |
| props-13 | assets/ui/props.webp #13 | 선물 | 생성 · 연결 |
| props-14 | assets/ui/props.webp #14 | 전나무 | 생성 · 연결 |
| props-15 | assets/ui/props.webp #15 | 수정 | 생성 · 연결 |
| traces-0 | assets/ui/traces.webp #0 | 늘어나는혀 | 생성 · 연결 |
| traces-1 | assets/ui/traces.webp #1 | 착지핏자국 | 생성 · 연결 |
| traces-2 | assets/ui/traces.webp #2 | 구형돌길 | 시트 수록 · 일부 예비 |
| passages-0 | assets/ui/passages.webp #0 | 묘지계단 | 생성 · 연결 |
| passages-1 | assets/ui/passages.webp #1 | 가시덤불 | 생성 · 연결 |
| passages-2 | assets/ui/passages.webp #2 | 설원계단 | 생성 · 연결 |
| passages-3 | assets/ui/passages.webp #3 | 뿌리계단 | 생성 · 연결 |
| cuts-0 | assets/ui/cuts.webp #0 | 묘지가로길 | 생성 · 연결 |
| cuts-1 | assets/ui/cuts.webp #1 | 숲가로길 | 생성 · 연결 |
| cuts-2 | assets/ui/cuts.webp #2 | 설원가로길 | 생성 · 연결 |
| cuts-3 | assets/ui/cuts.webp #3 | 하단계단 | 생성 · 연결 |
| heads-0 | assets/characters/heads.webp #0 | 미소 | 생성 · 연결 |
| heads-1 | assets/characters/heads.webp #1 | 착지와 수염 복원 사이의 중간 자세 | 생성 · 연결 |
| heads-2 | assets/characters/heads.webp #2 | 압축 | 생성 · 연결 |
| heads-3 | assets/characters/heads.webp #3 | 채찍 | 생성 · 연결 |
| heads-4 | assets/characters/heads.webp #4 | 물기 | 생성 · 연결 |
| heads-5 | assets/characters/heads.webp #5 | 광선 | 생성 · 연결 |
| heads-6 | assets/characters/heads.webp #6 | 피격 | 생성 · 연결 |
| heads-7 | assets/characters/heads.webp #7 | 사망 | 생성 · 연결 |
| heads-8 | assets/characters/heads.webp #8 | 부활 | 시트 수록 · 예비 |
| strikes-0 | assets/ui/strikes.webp #0 | 타격광 | 생성 · 연결 |
| strikes-1 | assets/ui/strikes.webp #1 | 잉크방울 | 생성 · 연결 |
| strikes-2 | assets/ui/strikes.webp #2 | 리본 | 생성 · 연결 |
| strikes-3 | assets/ui/strikes.webp #3 | 포장지 | 생성 · 연결 |
| strikes-4 | assets/ui/strikes.webp #4 | 속도선 | 생성 · 연결 |
| strikes-5 | assets/ui/strikes.webp #5 | 베기 | 생성 · 연결 |
| strikes-6 | assets/ui/strikes.webp #6 | 발톱자국 | 생성 · 연결 |
| strikes-7 | assets/ui/strikes.webp #7 | 눈광선 | 생성 · 연결 |
| strikes-8 | assets/ui/strikes.webp #8 | 가시고리 | 생성 · 연결 |
| strikes-9 | assets/ui/strikes.webp #9 | 적탄 | 생성 · 연결 |
| strikes-10 | assets/ui/strikes.webp #10 | 보호막 | 생성 · 연결 |
| strikes-11 | assets/ui/strikes.webp #11 | 별빛 | 생성 · 연결 |
| strikes-12 | assets/ui/strikes.webp #12 | 눈결정 | 생성 · 연결 |
| strikes-13 | assets/ui/strikes.webp #13 | 깃털 | 생성 · 연결 |
| strikes-14 | assets/ui/strikes.webp #14 | 연기 | 생성 · 연결 |
| strikes-15 | assets/ui/strikes.webp #15 | 물기 | 생성 · 연결 |
| reactions-0 | assets/ui/reactions.webp #0 | 열충격 | 생성 · 연결 |
| reactions-1 | assets/ui/reactions.webp #1 | 독성폭발 | 생성 · 연결 |
| reactions-2 | assets/ui/reactions.webp #2 | 산산조각 | 생성 · 연결 |
| reactions-3 | assets/ui/reactions.webp #3 | 파열 | 생성 · 연결 |
| reactions-4 | assets/ui/reactions.webp #4 | 역병의공포 | 생성 · 연결 |
| reactions-5 | assets/ui/reactions.webp #5 | 냉독 | 생성 · 연결 |
| reactions-6 | assets/ui/reactions.webp #6 | 화형 | 생성 · 연결 |
| reactions-7 | assets/ui/reactions.webp #7 | 악몽의충격 | 생성 · 연결 |
| ui-0 | assets/ui/ui.webp #0 | 체력 | 생성 · 연결 |
| ui-1 | assets/ui/ui.webp #1 | 단추 | 생성 · 연결 |
| ui-2 | assets/ui/ui.webp #2 | 몸통 | 시트 수록 · 일부 예비 |
| ui-3 | assets/ui/ui.webp #3 | 왼팔 | 시트 수록 · 일부 예비 |
| ui-4 | assets/ui/ui.webp #4 | 오른팔 | 시트 수록 · 일부 예비 |
| ui-5 | assets/ui/ui.webp #5 | 다리 | 시트 수록 · 일부 예비 |
| ui-6 | assets/ui/ui.webp #6 | 부착물 | 시트 수록 · 일부 예비 |
| ui-7 | assets/ui/ui.webp #7 | 전투 | 생성 · 연결 |
| ui-8 | assets/ui/ui.webp #8 | 정예 | 생성 · 연결 |
| ui-9 | assets/ui/ui.webp #9 | 봉합실 | 생성 · 연결 |
| ui-10 | assets/ui/ui.webp #10 | 상점 | 생성 · 연결 |
| ui-11 | assets/ui/ui.webp #11 | 휴식 | 생성 · 연결 |
| ui-12 | assets/ui/ui.webp #12 | 보물 | 생성 · 연결 |
| ui-13 | assets/ui/ui.webp #13 | 퍼즐 | 생성 · 연결 |
| ui-14 | assets/ui/ui.webp #14 | 사건 | 생성 · 연결 |
| ui-15 | assets/ui/ui.webp #15 | 미확인 | 생성 · 연결 |
| ui-16 | assets/ui/ui.webp #16 | 보스 | 생성 · 연결 |
| ui-17 | assets/ui/ui.webp #17 | 둔화 | 생성 · 연결 |
| ui-18 | assets/ui/ui.webp #18 | 빙결 | 생성 · 연결 |
| ui-19 | assets/ui/ui.webp #19 | 화상 | 생성 · 연결 |
| ui-20 | assets/ui/ui.webp #20 | 중독 | 생성 · 연결 |
| ui-21 | assets/ui/ui.webp #21 | 속박 | 생성 · 연결 |
| ui-22 | assets/ui/ui.webp #22 | 공포 | 생성 · 연결 |
| ui-23 | assets/ui/ui.webp #23 | 밀치기 | 생성 · 연결 |
| ui-24 | assets/ui/ui.webp #24 | 유인 | 생성 · 연결 |
| ui-25 | assets/ui/ui.webp #25 | 설정 | 생성 · 연결 |
| ui-26 | assets/ui/ui.webp #26 | 정지 | 생성 · 연결 |
| ui-27 | assets/ui/ui.webp #27 | 도감 | 생성 · 연결 |
| ui-28 | assets/ui/ui.webp #28 | 잠금 | 시트 수록 · 일부 예비 |
| ui-29 | assets/ui/ui.webp #29 | 방향 | 시트 수록 · 일부 예비 |
| ui-30 | assets/ui/ui.webp #30 | 음향 | 생성 · 연결 |
| ui-31 | assets/ui/ui.webp #31 | 나침반 | 생성 · 연결 |
| ui-32 | assets/ui/ui.webp #32 | 열린문 | 시트 수록 · 일부 예비 |
| ui-33 | assets/ui/ui.webp #33 | 닫힌문 | 시트 수록 · 일부 예비 |
| ui-34 | assets/ui/ui.webp #34 | 장식 | 시트 수록 · 일부 예비 |
| ui-35 | assets/ui/ui.webp #35 | 별 | 생성 · 연결 |
| objects-0 | assets/ui/objects.webp #0 | 묘비 | 생성 · 연결 |
| objects-1 | assets/ui/objects.webp #1 | 호박 | 생성 · 연결 |
| objects-2 | assets/ui/objects.webp #2 | 과자집 | 생성 · 연결 |
| objects-3 | assets/ui/objects.webp #3 | 톱니 | 생성 · 연결 |
| objects-4 | assets/ui/objects.webp #4 | 얼음 | 생성 · 연결 |
| objects-5 | assets/ui/objects.webp #5 | 나무 | 생성 · 연결 |
| objects-6 | assets/ui/objects.webp #6 | 관 | 생성 · 연결 |
| objects-7 | assets/ui/objects.webp #7 | 고목 | 생성 · 연결 |
| objects-8 | assets/ui/objects.webp #8 | 사탕가게 | 생성 · 연결 |
| objects-9 | assets/ui/objects.webp #9 | 장난감 | 생성 · 연결 |
| objects-10 | assets/ui/objects.webp #10 | 썰매 | 생성 · 연결 |
| objects-11 | assets/ui/objects.webp #11 | 제단 | 생성 · 연결 |
| objects-12 | assets/ui/objects.webp #12 | 양초 | 시트 수록 · 일부 예비 |
| objects-13 | assets/ui/objects.webp #13 | 장작 | 시트 수록 · 일부 예비 |
| objects-14 | assets/ui/objects.webp #14 | 재봉틀 | 시트 수록 · 일부 예비 |
| objects-15 | assets/ui/objects.webp #15 | 표지판 | 시트 수록 · 일부 예비 |
| objects-16 | assets/ui/objects.webp #16 | 보물함 | 시트 수록 · 일부 예비 |
| objects-17 | assets/ui/objects.webp #17 | 베개 | 시트 수록 · 일부 예비 |
| objects-18 | assets/ui/objects.webp #18 | 문 | 시트 수록 · 일부 예비 |
| objects-19 | assets/ui/objects.webp #19 | 바늘 | 시트 수록 · 일부 예비 |
| fx-0 | assets/ui/fx.webp #0 | 선물 | 생성 · 연결 |
| fx-1 | assets/ui/fx.webp #1 | 눈덩이 | 생성 · 연결 |
| fx-2 | assets/ui/fx.webp #2 | 총알 | 생성 · 연결 |
| fx-3 | assets/ui/fx.webp #3 | 단검 | 생성 · 연결 |
| fx-4 | assets/ui/fx.webp #4 | 뿔 | 생성 · 연결 |
| fx-5 | assets/ui/fx.webp #5 | 사탕폭탄 | 생성 · 연결 |
| fx-6 | assets/ui/fx.webp #6 | 뼈 | 생성 · 연결 |
| fx-7 | assets/ui/fx.webp #7 | 발톱 | 생성 · 연결 |
| fx-8 | assets/ui/fx.webp #8 | 쇠사슬 | 생성 · 연결 |
| fx-9 | assets/ui/fx.webp #9 | 영혼 | 생성 · 연결 |
| fx-10 | assets/ui/fx.webp #10 | 낫 | 생성 · 연결 |
| fx-11 | assets/ui/fx.webp #11 | 거미줄 | 생성 · 연결 |
| fx-12 | assets/ui/fx.webp #12 | 선물폭발 | 생성 · 연결 |
| fx-13 | assets/ui/fx.webp #13 | 얼음파편 | 생성 · 연결 |
| fx-14 | assets/ui/fx.webp #14 | 빙결 | 생성 · 연결 |
| fx-15 | assets/ui/fx.webp #15 | 섬광 | 생성 · 연결 |
| fx-16 | assets/ui/fx.webp #16 | 충격파 | 생성 · 연결 |
| fx-17 | assets/ui/fx.webp #17 | 사탕폭발 | 생성 · 연결 |
| fx-18 | assets/ui/fx.webp #18 | 독안개 | 생성 · 연결 |
| fx-19 | assets/ui/fx.webp #19 | 웅덩이 | 생성 · 연결 |
| fx-20 | assets/ui/fx.webp #20 | 까마귀 | 생성 · 연결 |
| fx-21 | assets/ui/fx.webp #21 | 미끼 | 생성 · 연결 |
| fx-22 | assets/ui/fx.webp #22 | 불꽃 | 생성 · 연결 |
| fx-23 | assets/ui/fx.webp #23 | 공포 | 생성 · 연결 |
| fx-24 | assets/ui/fx.webp #24 | 회복 | 생성 · 연결 |
| fx-25 | assets/ui/fx.webp #25 | 타격 | 시트 수록 · 일부 예비 |
| fx-26 | assets/ui/fx.webp #26 | 예고 | 생성 · 연결 |
| fx-27 | assets/ui/fx.webp #27 | 적탄 | 시트 수록 · 일부 예비 |
| fx-28 | assets/ui/fx.webp #28 | 열충격 | 시트 수록 · 일부 예비 |
| fx-29 | assets/ui/fx.webp #29 | 독성폭발 | 시트 수록 · 일부 예비 |
| fx-30 | assets/ui/fx.webp #30 | 산산조각 | 시트 수록 · 일부 예비 |
| fx-31 | assets/ui/fx.webp #31 | 파열 | 시트 수록 · 일부 예비 |
| fx-32 | assets/ui/fx.webp #32 | 역병의공포 | 시트 수록 · 일부 예비 |
| fx-33 | assets/ui/fx.webp #33 | 냉독 | 시트 수록 · 일부 예비 |
| fx-34 | assets/ui/fx.webp #34 | 화형 | 시트 수록 · 일부 예비 |
| fx-35 | assets/ui/fx.webp #35 | 악몽의충격 | 시트 수록 · 일부 예비 |
| prologue-0 | assets/story/prologue.webp #0 | 작업장 | 생성 · 연결 |
| prologue-1 | assets/story/prologue.webp #1 | 노동 | 생성 · 연결 |
| prologue-2 | assets/story/prologue.webp #2 | 잠 | 생성 · 연결 |
| prologue-3 | assets/story/prologue.webp #3 | 방문 | 생성 · 연결 |
| prologue-4 | assets/story/prologue.webp #4 | 습격 | 생성 · 연결 |
| prologue-5 | assets/story/prologue.webp #5 | 폭우 | 생성 · 연결 |
| graveyard-0 | assets/story/graveyard.webp #0 | 투척 | 오프닝 · 사망 |
| graveyard-1 | assets/story/graveyard.webp #1 | 구덩이 | 오프닝 마지막 · 사망 |
| graveyard-2 | assets/story/graveyard.webp #2 | 출토 | 사망 후 부활 전용 |
| graveyard-3 | assets/story/graveyard.webp #3 | 묘지 | 시트 수록 · 예비 |
| graveyard-4 | assets/story/graveyard.webp #4 | 그림자 | 사망 전용 |
| graveyard-5 | assets/story/graveyard.webp #5 | 회수 | 사망 전용 |
| finale-0 | assets/story/finale.webp #0 | 복귀 | 생성 · 연결 |
| finale-1 | assets/story/finale.webp #1 | 고정된미소 | 생성 · 연결 |
| finale-2 | assets/story/finale.webp #2 | 복종 | 생성 · 연결 |
| finale-3 | assets/story/finale.webp #3 | 벽장식 | 생성 · 연결 |
| finale-4 | assets/story/finale.webp #4 | 왕좌 | 생성 · 연결 |
| finale-5 | assets/story/finale.webp #5 | 노동재개 | 생성 · 연결 |
| puzzles-0 | assets/story/puzzles.webp #0 | 묘비 | 생성 · 연결 |
| puzzles-1 | assets/story/puzzles.webp #1 | 호박 | 생성 · 연결 |
| puzzles-2 | assets/story/puzzles.webp #2 | 과자 | 생성 · 연결 |
| puzzles-3 | assets/story/puzzles.webp #3 | 기계 | 생성 · 연결 |
| puzzles-4 | assets/story/puzzles.webp #4 | 얼음 | 생성 · 연결 |
| puzzles-5 | assets/story/puzzles.webp #5 | 마법진 | 생성 · 연결 |
| special-0 | assets/backgrounds/special.webp #0 | 봉합실 | 생성 · 연결 |
| special-1 | assets/backgrounds/special.webp #1 | 상점 | 생성 · 연결 |
| special-2 | assets/backgrounds/special.webp #2 | 휴식 | 생성 · 연결 |
| special-3 | assets/backgrounds/special.webp #3 | 보물 | 생성 · 연결 |
| rune0 | assets/ui/runes.webp #0 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune1 | assets/ui/runes.webp #1 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune2 | assets/ui/runes.webp #2 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune3 | assets/ui/runes.webp #3 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune4 | assets/ui/runes.webp #4 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune5 | assets/ui/runes.webp #5 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune6 | assets/ui/runes.webp #6 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune7 | assets/ui/runes.webp #7 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune8 | assets/ui/runes.webp #8 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune9 | assets/ui/runes.webp #9 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune10 | assets/ui/runes.webp #10 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune11 | assets/ui/runes.webp #11 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune12 | assets/ui/runes.webp #12 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune13 | assets/ui/runes.webp #13 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune14 | assets/ui/runes.webp #14 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune15 | assets/ui/runes.webp #15 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune16 | assets/ui/runes.webp #16 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune17 | assets/ui/runes.webp #17 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune18 | assets/ui/runes.webp #18 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune19 | assets/ui/runes.webp #19 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune20 | assets/ui/runes.webp #20 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune21 | assets/ui/runes.webp #21 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune22 | assets/ui/runes.webp #22 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune23 | assets/ui/runes.webp #23 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune24 | assets/ui/runes.webp #24 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune25 | assets/ui/runes.webp #25 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune26 | assets/ui/runes.webp #26 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune27 | assets/ui/runes.webp #27 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune28 | assets/ui/runes.webp #28 | 퍼즐 조작물 | 생성 · 빌드 연결 |
| rune29 | assets/ui/runes.webp #29 | 퍼즐 조작물 | 생성 · 빌드 연결 |

## 새 게임 오프닝
새 게임과 설정의 오프닝 보기는 같은 여덟 장을 사용한다. 매번 `prologue` 0~5를 차례로 표시하고 `graveyard` 0과 1에서 마친다. `graveyard` 2는 사망 후 부활에만 사용한다. 그림과 음원 파일은 그대로 유지했다.

## 모바일 화면 비율
게임용 그림과 오디오 59개를 그대로 사용한다. 화면 비율에 맞춰 cover의 중앙을 기준으로 바깥쪽을 잘라 표시한다. 이야기 삽화는 정사각형으로 유지하고, 동료를 포함한 캐릭터의 세로 비율을 바닥과 분리한다. 검증용 [수정 전](screens/viewport-before.png)과 [수정 후](screens/viewport-after.png)는 같은 배치의 전투 화면을 캡처한 자료다.

## 전투 효과
원본 `strikes.png`는 1254×1254, `reactions.png`는 1774×887이다. `node tools/cut.cjs strikes reactions`로 재생성한다. 기존 반응 번호 28~35는 전투와 도감에서 `reactions`의 0~7번을 가리킨다. 타격과 적탄은 `strikes`의 0번과 9번을 사용한다.

## 검수판 5 동작 및 지도
E0~E46의 분할 기준은 src/animation/monsters.js의 monsterRig에 있다. traces-0은 혀 공격, traces-1은 착지 자국에 사용한다. heads-1은 착지 전후, heads-2는 눌린 수염 프레임이다. 몸통만 가진 경우도 기존 parts 원화를 바운스 동작에 사용하고, 팔은 다리가 없을 때 끄는 동작에 사용한다. passages와 cuts는 지형과 가시덤불에 사용한다. ui-35는 길의 빛과 장 종료에 사용한다. 구형 문과 자물쇠 그림은 필드에 표시하지 않는다.

## 사각형 방 표현
field0은 단독 원화다. fields는 2~6장의 일반 전투 배경과 휴식 공간인 lodge를 담고, lairs는 6개 장의 보스 배경을 담는다. 사선 돌길은 중앙을 기준으로 방 비율에 맞춰 잘라낸다. 바닥의 깊이 방향은 78%로 줄이고 캐릭터와 소품의 세로 길이는 유지한다. props와 objects는 장애물의 위치에 맞춰 놓는다. 출입구의 지형은 passages와 cuts, 가시덤불은 props의 6번을 쓴다. 휴식 공간을 제외한 봉합실, 상점, 보물 방은 special 시트를 사용한다.

## 미니맵 표시
새 그림 파일 없이 기존 `heads-0`을 현재 방의 산타 표식으로 재사용한다. 미니맵의 방 면과 벽, 미방문 방의 물음표는 UI로 그리며, 출입구의 개방 값은 실제 지형과 같은 `B.route` 및 `passageProgress()`를 사용한다.
