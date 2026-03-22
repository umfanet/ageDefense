# AgeDefense - 프로젝트 가이드

## 프로젝트 개요
선사시대 테마의 타워 디펜스 웹 게임. Phaser 3 기반, 빌드 도구 없는 순수 HTML/CSS/JS.

## 기술 스택
- **게임 엔진**: Phaser 3.60.0 (CDN)
- **언어**: Vanilla JavaScript (ES6+)
- **폰트**: NeoDunggeunmo (CDN)
- **사운드**: Web Audio API (절차적 생성, 외부 파일 없음)
- **실행**: 브라우저에서 index.html 직접 열기 (로컬 서버 불필요)

## 파일 구조

```
AgeDefecnse/
├── index.html           # 진입점 (Phaser 로드, BGM 컨트롤)
├── style.css            # 게임 컨테이너 스타일
├── game.js              # 원본 통합 파일 (백업용 — 건드리지 말 것)
├── images/              # 전사 스프라이트 (s1_warrio_1~7.jpg)
└── js/                  # 분리된 소스 파일들
    ├── data.js          # window.GAME_DATA, window.TOWER_TYPES
    ├── sounds.js        # playSound() 함수
    ├── gamestate.js     # 게임 상태 변수, 상수, ENEMY_TEMPLATES, 웨이브 데이터
    ├── Enemy.js         # Enemy 클래스
    ├── Chief.js         # Chief 클래스 (부족장 유닛)
    ├── Tower.js         # Tower 클래스
    ├── Bullet.js        # Bullet 클래스
    ├── main.js          # Phaser 게임 설정 및 실행
    └── scenes/
        ├── MainMenu.js
        ├── Shop.js
        ├── DeckEdit.js
        ├── StageSelect.js
        ├── Bestiary.js
        └── GameScene.js # 메인 게임 로직 (~650줄)
```

## 스크립트 로드 순서 (index.html)
의존성 때문에 순서가 중요함:
1. `js/data.js` — GAME_DATA, TOWER_TYPES 전역 등록
2. `js/sounds.js` — playSound 함수 정의
3. `js/gamestate.js` — 게임 상태 변수 및 적/웨이브 데이터
4. 씬 파일들 (MainMenu → Shop → DeckEdit → StageSelect → Bestiary)
5. 게임 오브젝트 클래스 (Enemy → Chief → Tower → Bullet)
6. `js/scenes/GameScene.js`
7. `js/main.js` — 마지막에 Phaser.Game 인스턴스 생성

## 전역 변수 규칙
- `window.GAME_DATA` — 플레이어 진행도 (코인, 해금 타워, 장착 타워 등)
- `window.TOWER_TYPES` — 타워 정의 데이터
- `window.selectedStage` — 선택된 스테이지 번호
- `playSound`, `ENEMY_TEMPLATES`, `STAGE_1_WAVES` 등은 `gamestate.js`에서 선언된 전역 변수
- `silver`, `gameOver`, `path`, `stageCounter` 등 게임 상태 변수도 전역 (`gamestate.js`)
- **ES6 모듈 방식이 아님** — `import/export` 없음, 스크립트 태그 순서로 의존성 관리

## 게임 구조
- **6개 씬**: MainMenu → Shop / DeckEdit / StageSelect / Bestiary → GameScene
- **타워 6종**: melee_stone, ranged_stone, melee_spear, ranged_spear, chief_spawner, melee_fighter
- **타워 레벨**: 각 타워 최대 6레벨 (5레벨까지 업그레이드, 6레벨은 강화 개방)
- **덱 시스템**: 5슬롯, DeckEdit에서 편성
- **웨이브**: 스테이지당 20웨이브, STAGE_1_WAVES 및 prepareWave()로 관리
- **적 9종**: 멧돼지, 독수리, 둔한 멧돼지, 버팔로 + 보스 4종 + 메머드

## 롤백 방법
`index.html`에서 분리된 스크립트 태그들을 제거하고 아래 한 줄로 교체:
```html
<script src="game.js"></script>
```
