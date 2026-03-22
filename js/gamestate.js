// 공유 가변 상태 — 여러 파일에서 import해서 G.xxx 로 접근/수정
export const G = {
    // Phaser 오브젝트
    graphics: null, path: null,
    enemies: null, towers: null, bullets: null, chiefs: null,
    // UI 텍스트
    silverText: null, healthText: null, waveText: null, statusText: null, stageText: null, speedText: null,
    bossHealthBarBg: null, bossHealthBarFill: null, bossNameText: null, bossHpText: null,
    rangeGraphics: null,
    // 정보 패널
    infoPanel: null, infoStatsText: null,
    infoUpgBtnText: null, infoUpgBtnBg: null,
    infoSellBtnText: null, infoSellBtnBg: null,
    infoSkillBtnBg: null, infoSkillBtnText: null,
    // 게임 상태
    silver: 25, baseHealth: 100, gameOver: false,
    stageCounter: 1, waveCounter: 0, enemiesToSpawn: 10,
    gameSpeed: 1, spawnTimer: 0, waveTimer: 0,
    activeBoss: null, selectedPlacedTower: null,
    currentWaveQueue: [],
    nextEnemy: 0, spawnInterval: 1000,
    // 그리드 (배열 자체를 교체해야 하므로 G에 포함)
    mapGrid: [], towersGrid: [],
};

// 불변 상수
export const WAVES_PER_STAGE = 20;
export const TILE_SIZE = 40;
export const KILL_REWARD = 10;
export const WAVE_REWARD = 50;
export const ENEMY_SPEED = 1 / 10000;
export const ENEMY_HP = 100;

export const WAVE_COIN_REWARDS = [
    5, 7, 15, 20, 27, 27, 35,       // 1~7웨이브
    45, 55, 55, 55, 55, 55, 75,     // 8~14웨이브
    60, 60, 60, 60, 75, 400         // 15~20웨이브
];

export const STAGE_NAMES = [
    "구석기 시대", "중세 시대", "근대 시대",
    "현대 시대", "미래 시대", "깊은 미래"
];

export const ENEMY_TEMPLATES = {
    '멧돼지':           { emoji: '🐗', scale: 1.5, hp: 5,      speed: 5,    reward: 5,   isBoss: false, damageToBase: 1 },
    '독수리':           { emoji: '🦅', scale: 1.2, hp: 3,      speed: 10,   reward: 5,   isBoss: false, damageToBase: 1 },
    '둔한 멧돼지':      { emoji: '🐖', scale: 1.8, hp: 25,     speed: 2.5,  reward: 15,  isBoss: false, damageToBase: 1 },
    '버팔로':           { emoji: '🐃', scale: 2.0, hp: 30,     speed: 15,   reward: 25,  isBoss: false, damageToBase: 1 },
    '우두머리 멧돼지':  { emoji: '🐗', scale: 2.5, hp: 2250,   speed: 1.25, reward: 45,  isBoss: true,  damageToBase: 5 },
    '우두머리 멧돼지(NoUI)': { emoji: '🐗', scale: 2.5, hp: 2250, speed: 1.25, reward: 45, isBoss: true, damageToBase: 5, hideHealthBar: true },
    '우두머리 버팔로':  { emoji: '🐃', scale: 3.0, hp: 6000,   speed: 0.5,  reward: 100, isBoss: true,  damageToBase: 5, hasDash: true },
    '우두머리 버팔로(NoUI)': { emoji: '🐃', scale: 3.0, hp: 6000, speed: 0.5, reward: 100, isBoss: true, damageToBase: 5, hasDash: true, hideHealthBar: true },
    '메머드':           { emoji: '메머드', scale: 3.5, hp: 200000, speed: 0.7, reward: 500, isBoss: true, damageToBase: 9999, hasRoar: true }
};

export const STAGE_1_WAVES = [
    [ { template: '멧돼지', count: 6 } ],
    [ { template: '멧돼지', count: 8 } ],
    [ { template: '멧돼지', count: 8 }, { template: '독수리', count: 3 } ],
    [ { template: '멧돼지', count: 12 }, { template: '독수리', count: 6 } ],
    [ { template: '멧돼지', count: 10 }, { template: '독수리', count: 5 }, { template: '둔한 멧돼지', count: 3 } ],
    [ { template: '멧돼지', count: 12 }, { template: '독수리', count: 5 }, { template: '둔한 멧돼지', count: 7 } ],
    [ { template: '우두머리 멧돼지', count: 1 }, { template: '멧돼지', count: 15 }, { template: '독수리', count: 10 }, { template: '둔한 멧돼지', count: 10 } ],
    [ { template: '버팔로', count: 10 } ],
    [ { template: '독수리', count: 20 } ],
    [ { template: '버팔로', count: 15 } ],
    [ { template: '둔한 멧돼지', count: 10 } ],
    [ { template: '버팔로', count: 12 } ],
    [ { template: '멧돼지', count: 20 } ],
    [ { template: '우두머리 버팔로', count: 1 } ],
    [ { template: '독수리', count: 25 } ],
    [ { template: '버팔로', count: 20 } ],
    [ { template: '둔한 멧돼지', count: 15 } ],
    [ { template: '버팔로', count: 18 } ],
    [ { template: '멧돼지', count: 30 } ],
    [ { template: '메머드', count: 1 } ]
];

export function getStageName() {
    let index = Math.min(G.stageCounter - 1, STAGE_NAMES.length - 1);
    return STAGE_NAMES[index];
}
