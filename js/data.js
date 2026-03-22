// window에 직접 할당 — 씬 파일에서 window.GAME_DATA / window.TOWER_TYPES 로 접근
window.GAME_DATA = {
    maxClearedStage: 1,
    coins: 0,
    tusks: 0,
    horns: 0,
    unlockedTowers: ['melee_stone', 'ranged_stone'],
    equippedTowers: ['melee_stone', 'ranged_stone', null, null, null],
    seenEnemies: [],
    enhancedTowers: [],
    superEnhancedTowers: []
};

window.selectedStage = 1;

window.TOWER_TYPES = {
    'melee_stone': {
        id: 'melee_stone', name: '근접전 돌잡이', cost: 15, range: 90, damage: 3, fireRate: 3000,
        levels: [
            { damage: 3,  fireRate: 3350, upgradeCost: 10  },
            { damage: 5,  fireRate: 2700, upgradeCost: 25  },
            { damage: 10, fireRate: 2500, upgradeCost: 55  },
            { damage: 20, fireRate: 1800, upgradeCost: 75  },
            { damage: 30, fireRate: 1450, upgradeCost: 40  },
            { damage: 50, fireRate: 1000, upgradeCost: 0   }
        ],
        bulletEmoji: ['🌑','🌑','🌑','🌑','🌑','🌑'],
        towerEmoji:  ['✊🐒','✊🦍','✊🧍','✊🤼','✊🪓','✊🦸'],
        attackStyle: 'swing', shopPrice: 0
    },
    'ranged_stone': {
        id: 'ranged_stone', name: '원거리 돌 투수', cost: 25, range: 150, damage: 2, fireRate: 4000,
        levels: [
            { damage: 2,  fireRate: 3700, upgradeCost: 20  },
            { damage: 5,  fireRate: 3700, upgradeCost: 35  },
            { damage: 10, fireRate: 3500, upgradeCost: 65  },
            { damage: 22, fireRate: 3100, upgradeCost: 85  },
            { damage: 35, fireRate: 2500, upgradeCost: 45  },
            { damage: 55, fireRate: 2000, upgradeCost: 0   }
        ],
        bulletEmoji: ['🌑','🌑','🌑','🌑','🌑','🌑'],
        towerEmoji:  ['🎯🐒','🎯🦍','🎯🧍','🎯🏹','🎯🧙‍♂️','🎯🦸'],
        attackStyle: 'throw', shopPrice: 0
    },
    'melee_spear': {
        id: 'melee_spear', name: '돌 창 찌르기', cost: 60, range: 120, damage: 150, fireRate: 900,
        levels: [
            { damage: 5,   fireRate: 3000, upgradeCost: 80  },
            { damage: 10,  fireRate: 2500, upgradeCost: 110 },
            { damage: 20,  fireRate: 2500, upgradeCost: 150 },
            { damage: 30,  fireRate: 2250, upgradeCost: 200 },
            { damage: 55,  fireRate: 2000, upgradeCost: 100 },
            { damage: 100, fireRate: 1500, upgradeCost: 0   }
        ],
        bulletEmoji: ['🗡️','🗡️','🗡️','🗡️','🗡️','🗡️'],
        towerEmoji:  ['🔱🐒','🔱🦍','🔱🧍','🔱🤺','🔱🗡️','🔱🦸'],
        attackStyle: 'stab', shopPrice: 100
    },
    'ranged_spear': {
        id: 'ranged_spear', name: '돌 창 던지기', cost: 80, range: 200, damage: 80, fireRate: 1200,
        levels: [
            { damage: 5,  fireRate: 4000, upgradeCost: 120 },
            { damage: 10, fireRate: 3500, upgradeCost: 160 },
            { damage: 20, fireRate: 3500, upgradeCost: 210 },
            { damage: 30, fireRate: 3250, upgradeCost: 460 },
            { damage: 55, fireRate: 3000, upgradeCost: 230 },
            { damage: 90, fireRate: 2500, upgradeCost: 0   }
        ],
        bulletEmoji: ['🗡️','🗡️','🗡️','🗡️','🗡️','🗡️'],
        towerEmoji:  ['🏹🐒','🏹🦍','🏹🧍','🏹🎯','🏹💂','🏹🦸'],
        attackStyle: 'throw_spear', shopPrice: 200
    },
    'chief_spawner': {
        id: 'chief_spawner', name: '부족장 동굴', cost: 150, range: 0, damage: 5, hp: 5, fireRate: 4000,
        levels: [
            { damage: 0,   hp: 14,  fireRate: 30000, upgradeCost: 120  },
            { damage: 0,   hp: 25,  fireRate: 28000, upgradeCost: 160  },
            { damage: 0,   hp: 70,  fireRate: 25000, upgradeCost: 300  },
            { damage: 25,  hp: 100, fireRate: 23000, upgradeCost: 850  },
            { damage: 300, hp: 450, fireRate: 20000, upgradeCost: 425  },
            { damage: 500, hp: 800, fireRate: 15000, upgradeCost: 0    }
        ],
        bulletEmoji: ['👑','👑','👑','👑','👑','👑'],
        towerEmoji:  ['🕳️','🛖','⛺','🏰','🏯','🌋'],
        attackStyle: 'spawn_chief', shopPrice: 750
    },
    'melee_fighter': {
        id: 'melee_fighter', name: '원시인 격투가', cost: 60, range: 90, damage: 2, fireRate: 500,
        levels: [
            { damage: 1,   fireRate: 250, upgradeCost: 60  },
            { damage: 0.5, fireRate: 100, upgradeCost: 80  },
            { damage: 0.7, fireRate: 100, upgradeCost: 120 },
            { damage: 1,   fireRate: 100, upgradeCost: 360 },
            { damage: 1.5, fireRate: 100, upgradeCost: 180 },
            { damage: 3,   fireRate: 100, upgradeCost: 0   }
        ],
        bulletEmoji: ['👊','👊','👊','👊','👊','👊'],
        towerEmoji:  ['🥊🐒','🥊🦍','🥊🧍','🥊🤼','🥊🥋','🥊🦸'],
        attackStyle: 'stab', shopPrice: 500
    }
};
