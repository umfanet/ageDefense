import { G, TILE_SIZE, WAVES_PER_STAGE, WAVE_REWARD, WAVE_COIN_REWARDS, ENEMY_TEMPLATES, STAGE_1_WAVES, getStageName } from '../gamestate.js';
import { playSound } from '../sounds.js';
import Enemy from '../Enemy.js';
import Chief from '../Chief.js';
import Tower from '../Tower.js';
import Bullet from '../Bullet.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.selectedTowerIndex = 0;
    }

    create() {
        const W = this.sys.game.config.width;
        const H = this.sys.game.config.height;

        // 게임 상태 초기화
        G.silver = 25;
        G.baseHealth = 100;
        G.gameOver = false;
        G.stageCounter = window.selectedStage;
        G.waveCounter = 1;
        G.gameSpeed = 1;
        G.spawnTimer = 0;
        G.waveTimer = 5000;
        G.activeBoss = null;
        G.enemiesToSpawn = 10;
        G.currentWaveQueue = [];
        this.selectedTowerIndex = 0;

        for (let i = 0; i < 5; i++) {
            if (window.GAME_DATA.equippedTowers[i]) { this.selectedTowerIndex = i; break; }
        }

        this.cameras.main.setBackgroundColor('#558000');
        G.graphics = this.add.graphics();
        G.graphics.fillStyle(0x00ff00, 1);
        G.graphics.fillRect(0, 0, 48, 48);
        G.graphics.generateTexture('base', 48, 48);
        G.graphics.clear();

        G.mapGrid = [];
        G.towersGrid = [];
        for (let i = 0; i < H / TILE_SIZE; i++) {
            G.mapGrid[i] = [];
            G.towersGrid[i] = [];
            for (let j = 0; j < W / TILE_SIZE; j++) {
                G.mapGrid[i][j] = 0;
                G.towersGrid[i][j] = null;
            }
        }

        this.drawGrid(G.graphics, W, H);

        G.path = this.add.path(0, 80);
        G.path.lineTo(720, 80);  G.path.lineTo(720, 200); G.path.lineTo(80, 200);
        G.path.lineTo(80, 320);  G.path.lineTo(720, 320); G.path.lineTo(720, 440);
        G.path.lineTo(80, 440);  G.path.lineTo(80, 560);  G.path.lineTo(800, 560);

        G.graphics.lineStyle(30, 0x8B4513, 0.8);
        G.path.draw(G.graphics);
        G.graphics.lineStyle(24, 0xA0522D, 1);
        G.path.draw(G.graphics);

        this.add.image(800, 560, 'base').setOrigin(0.5);
        this.markPathOnGrid(W, H);

        G.rangeGraphics = this.add.graphics();
        G.rangeGraphics.setDepth(10);

        this.createInfoPanel();

        G.enemies = this.physics.add.group({ classType: Enemy, runChildUpdate: true });
        G.towers  = this.add.group({ classType: Tower, runChildUpdate: true });
        G.bullets = this.physics.add.group({ classType: Bullet, runChildUpdate: true });
        G.chiefs  = this.physics.add.group({ classType: Chief, runChildUpdate: true });

        this.physics.add.overlap(G.bullets, G.enemies, this.damageEnemy.bind(this));
        this.physics.add.overlap(G.chiefs,  G.enemies, this.clashChief.bind(this));
        this.input.on('pointerdown', this.placeTower.bind(this));

        // UI
        G.silverText = this.add.text(10, 10,  '은화: ' + G.silver,   { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#c0c0c0' });
        G.healthText = this.add.text(10, 40,  '체력: ' + G.baseHealth, { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ff0000' });
        this.add.text(10, 70, '스테이지: ' + G.stageCounter + ' (' + getStageName() + ')', { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#00ff00' });
        G.waveText   = this.add.text(10, 100, '웨이브: 1',           { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ffffff' });
        G.statusText = this.add.text(400, 300, '',                    { fontFamily: 'NeoDunggeunmo', fontSize: '48px', fill: '#ff0000' }).setOrigin(0.5);

        G.bossHealthBarBg   = this.add.graphics();
        G.bossHealthBarFill = this.add.graphics();
        G.bossNameText = this.add.text(400, 30, '', { fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ffffff' }).setOrigin(0.5).setVisible(false);
        G.bossHpText   = this.add.text(400, 60, '', { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#ffffff' }).setOrigin(0.5).setVisible(false);

        G.speedText = this.add.text(680, 10, '속도: 1x', { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ffff00', backgroundColor: '#000000' })
            .setInteractive()
            .on('pointerdown', (pointer, localX, localY, event) => {
                event.stopPropagation();
                if (G.gameSpeed === 1) G.gameSpeed = 2;
                else if (G.gameSpeed === 2) G.gameSpeed = 4;
                else G.gameSpeed = 1;
                G.speedText.setText('속도: ' + G.gameSpeed + 'x');
            });

        this.add.text(680, 50, '메뉴로', { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ffffff', backgroundColor: '#ff0000', padding: 5 })
            .setInteractive()
            .on('pointerdown', (pointer, localX, localY, event) => {
                event.stopPropagation();
                G.gameOver = true;
                this.scene.start('MainMenu');
            });

        this.skipWaveBtn = this.add.text(680, 90, '▶▶ 웨이브 호출', { fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#ffffff', backgroundColor: '#0055ff', padding: 5 })
            .setInteractive().setVisible(false);

        this.skipWaveBtn.on('pointerdown', (pointer, localX, localY, event) => {
            event.stopPropagation();
            if (G.gameOver) return;
            if (G.enemiesToSpawn === 0 && G.waveCounter % WAVES_PER_STAGE !== 0) {
                this.addSilver(WAVE_REWARD);
                let waveIdx = (G.waveCounter - 1) % WAVES_PER_STAGE;
                let coinReward = waveIdx < WAVE_COIN_REWARDS.length ? WAVE_COIN_REWARDS[waveIdx] : 10;
                window.GAME_DATA.coins += coinReward;
                G.statusText.setText(`5초 뒤 다음 웨이브 시작!\n(코인 +${coinReward})`);
                setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1500);
                G.waveCounter++;
                this.prepareWave(G.stageCounter, G.waveCounter);
                G.waveTimer = 5000;
                G.spawnTimer = 0;
                this.skipWaveBtn.setVisible(false);
            }
        });

        // 덱 슬롯 UI
        this.add.text(420, 635, '◀ 캐릭터 선택 및 배치 (슬롯 클릭)', { fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffffff', backgroundColor: '#000000', padding: 5 }).setOrigin(0, 0.5);
        this.deckUIs = [];

        for (let i = 0; i < 5; i++) {
            let cx = 40 + (i * 80);
            let towerId = window.GAME_DATA.equippedTowers[i];
            let bg = this.add.rectangle(cx, 635, 70, 70, 0x333333).setInteractive();
            bg.setStrokeStyle(2, i === this.selectedTowerIndex ? 0xffff00 : 0xffffff);

            if (towerId && window.TOWER_TYPES[towerId]) {
                let tType = window.TOWER_TYPES[towerId];
                this.add.text(cx, 625, tType.towerEmoji[0], { fontFamily: 'NeoDunggeunmo', fontSize: '24px' }).setOrigin(0.5);
                this.add.text(cx, 655, tType.cost + '은화', { fontFamily: 'NeoDunggeunmo', fontSize: '12px', fill: '#ffff00' }).setOrigin(0.5);
            } else {
                this.add.text(cx, 635, '빈칸', { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#888888' }).setOrigin(0.5);
            }

            bg.on('pointerdown', (pointer, localX, localY, event) => {
                event.stopPropagation();
                if (towerId) { this.selectedTowerIndex = i; this.updateDeckUI(); }
            });
            this.deckUIs.push({ bg, towerId });
        }

        this.prepareWave(G.stageCounter, G.waveCounter);
    }

    createInfoPanel() {
        G.infoPanel = this.add.container(400, 300);
        G.infoPanel.setDepth(100).setVisible(false);

        let bg = this.add.rectangle(0, 0, 260, 230, 0x000000, 0.85);
        bg.setStrokeStyle(2, 0xffff00).setInteractive();
        bg.on('pointerdown', (pointer, localX, localY, event) => event.stopPropagation());
        G.infoPanel.add(bg);

        G.infoPanel.add(this.add.text(0, -90, '타워 정보', { fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ffff00', fontStyle: 'bold' }).setOrigin(0.5));

        G.infoStatsText = this.add.text(-110, -65, '', { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#ffffff', lineSpacing: 5 });
        G.infoPanel.add(G.infoStatsText);

        G.infoUpgBtnBg = this.add.rectangle(-40, 35, 150, 40, 0x00aa00).setInteractive();
        G.infoUpgBtnBg.setStrokeStyle(2, 0xffffff);
        G.infoPanel.add(G.infoUpgBtnBg);
        G.infoUpgBtnText = this.add.text(-40, 35, '업그레이드', { fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
        G.infoPanel.add(G.infoUpgBtnText);

        G.infoSellBtnBg = this.add.rectangle(80, 35, 70, 40, 0xaa0000).setInteractive();
        G.infoSellBtnBg.setStrokeStyle(2, 0xffffff);
        G.infoPanel.add(G.infoSellBtnBg);
        G.infoSellBtnText = this.add.text(80, 35, '판매', { fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
        G.infoPanel.add(G.infoSellBtnText);

        G.infoSkillBtnBg = this.add.rectangle(0, 85, 220, 35, 0x0000aa).setInteractive();
        G.infoSkillBtnBg.setStrokeStyle(2, 0xffffff);
        G.infoPanel.add(G.infoSkillBtnBg);
        G.infoSkillBtnText = this.add.text(0, 85, '스킬 사용', { fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
        G.infoPanel.add(G.infoSkillBtnText);

        let closeBtn = this.add.text(110, -95, '✖', { fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ff0000' }).setOrigin(0.5).setInteractive();
        G.infoPanel.add(closeBtn);

        closeBtn.on('pointerdown',        (p, lx, ly, e) => { e.stopPropagation(); this.hideInfoPanel(); });
        G.infoUpgBtnBg.on('pointerdown',  (p, lx, ly, e) => { e.stopPropagation(); this.upgradeSelectedTower(); });
        G.infoSellBtnBg.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); this.sellSelectedTower(); });
        G.infoSkillBtnBg.on('pointerdown',(p, lx, ly, e) => { e.stopPropagation(); this.useSelectedTowerSkill(); });
    }

    showInfoPanel(tower) {
        G.selectedPlacedTower = tower;
        G.infoPanel.setVisible(true).setPosition(tower.x, tower.y - 120);
        if (G.infoPanel.y < 100) G.infoPanel.y = tower.y + 120;
        if (G.infoPanel.x < 140) G.infoPanel.x = 140;
        if (G.infoPanel.x > 660) G.infoPanel.x = 660;
        this.updateInfoPanel();
        this.drawRange();
    }

    hideInfoPanel() {
        G.selectedPlacedTower = null;
        if (G.infoPanel)    G.infoPanel.setVisible(false);
        if (G.rangeGraphics) G.rangeGraphics.clear();
    }

    drawRange() {
        if (G.rangeGraphics) G.rangeGraphics.clear();
        if (G.selectedPlacedTower) {
            G.rangeGraphics.lineStyle(2, 0x00ff00, 0.5);
            G.rangeGraphics.fillStyle(0x00ff00, 0.1);
            G.rangeGraphics.beginPath();
            G.rangeGraphics.arc(G.selectedPlacedTower.x, G.selectedPlacedTower.y, G.selectedPlacedTower.range, 0, Math.PI * 2);
            G.rangeGraphics.closePath();
            G.rangeGraphics.fillPath();
            G.rangeGraphics.strokePath();
        }
    }

    updateInfoPanel() {
        if (!G.selectedPlacedTower || !G.selectedPlacedTower.typeData) return;
        let t = G.selectedPlacedTower;
        let data = t.typeData;
        let upCost = 0, nextDmg = 0, nextRate = 0, nextRange = t.range;

        if (data.id !== 'chief_spawner') {
            if (data.id.startsWith('melee_')) nextRange += 5;
            else if (data.id.startsWith('ranged_')) nextRange += 10;
        }

        const maxLevel = t.isEnhanced ? 6 : 5;

        if (data.levels && t.level === 5 && t.isEnhanced) {
            // 5 → 6 레벨 미리보기: 5레벨 기준 2배 데미지, 25% 빠른 속도
            let lv5 = data.levels[4];
            upCost   = data.levels[4].upgradeCost || Math.ceil((data.levels[3].upgradeCost || 200) / 2);
            nextDmg  = Math.ceil(lv5.damage * 2);
            nextRate = Math.ceil(lv5.fireRate * 0.75);
            nextRange = t.range + 15;
        } else if (data.levels && t.level <= maxLevel - 1) {
            upCost   = data.levels[t.level - 1].upgradeCost;
            nextDmg  = data.levels[t.level].damage;
            nextRate = data.levels[t.level].fireRate;
        } else if (!data.levels && t.level <= maxLevel - 1) {
            upCost   = data.upgradeCost || 100;
            nextDmg  = t.damage + (data.upgradeDamage || 20);
            nextRate = data.id === 'chief_spawner' ? Math.max(1000, t.fireRate - 2000) : Math.max(300, t.fireRate - 100);
        }

        let isMax = t.level >= maxLevel;
        let s = `이름: ${data.name} (Lv.${t.level})\n공격력: ${t.damage}`;
        if (!isMax) s += ` ➔ ${nextDmg}`;
        if (data.id === 'chief_spawner') { s += `\n체력: ${t.damage}`; if (!isMax) s += ` ➔ ${nextDmg}`; }
        s += `\n공격속도: ${(t.fireRate / 1000).toFixed(1)}초`;
        if (!isMax) s += ` ➔ ${(nextRate / 1000).toFixed(1)}초`;
        s += `\n사거리: ${t.range}`;
        if (!isMax && nextRange !== t.range) s += ` ➔ ${nextRange}`;
        G.infoStatsText.setText(s);

        if (isMax) {
            G.infoUpgBtnText.setText('최대 레벨');
            G.infoUpgBtnBg.setFillStyle(0x555555);
        } else {
            G.infoUpgBtnText.setText(`업그레이드 (${upCost}은화)`);
            G.infoUpgBtnBg.setFillStyle(G.silver >= upCost ? 0x00aa00 : 0xaa0000);
        }

        let sellPrice = Math.floor(data.cost * 0.5);
        G.infoSellBtnText.setText(`판매\n(${sellPrice})`);

        if (data.id === 'melee_fighter' && t.level >= 5) {
            G.infoSkillBtnBg.setVisible(true);
            G.infoSkillBtnText.setVisible(true);
            if (t.skillTimer > 0) {
                G.infoSkillBtnBg.setFillStyle(0x555555);
                G.infoSkillBtnText.setText(`필살기 쿨타임 (${Math.ceil(t.skillTimer / 1000)}초)`);
            } else {
                G.infoSkillBtnBg.setFillStyle(0x0000aa);
                G.infoSkillBtnText.setText('필살기 (강타) 사용!');
            }
        } else {
            G.infoSkillBtnBg.setVisible(false);
            G.infoSkillBtnText.setVisible(false);
        }
    }

    sellSelectedTower() {
        if (!G.selectedPlacedTower || G.gameOver) return;
        let tower = G.selectedPlacedTower;
        let sellPrice = Math.floor(tower.typeData.cost * 0.5);
        let i = Math.floor(tower.y / TILE_SIZE);
        let j = Math.floor(tower.x / TILE_SIZE);
        if (G.mapGrid[i] && G.mapGrid[i][j]) { G.mapGrid[i][j] = 0; G.towersGrid[i][j] = null; }
        tower.setActive(false).setVisible(false).destroy();
        playSound('coin');
        this.addSilver(sellPrice);
        G.statusText.setText(`타워 판매 (+${sellPrice}은화)`);
        setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
        this.hideInfoPanel();
    }

    useSelectedTowerSkill() {
        if (!G.selectedPlacedTower || G.gameOver) return;
        let tower = G.selectedPlacedTower;
        if (tower.typeData.id !== 'melee_fighter' || tower.level < 5) return;

        if (tower.skillTimer > 0) {
            playSound('error');
            G.statusText.setText('아직 스킬 쿨타임입니다!');
            setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
            return;
        }
        if (tower.stunTimer > 0) {
            playSound('error');
            G.statusText.setText('기절 상태라 스킬을 쓸 수 없습니다!');
            setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
            return;
        }

        tower.skillTimer = 120000;
        tower.stunTimer = 5000;
        tower.setTint(0x8888ff);

        let enemy = this.getEnemy(tower.x, tower.y, tower.range);
        if (enemy) {
            playSound('explosion');
            let angle = Phaser.Math.Angle.Between(tower.x, tower.y, enemy.x, enemy.y);
            this.addBullet(tower.x, tower.y, angle, 300, '💥', 'skill');
            G.statusText.setText('필살기 적중! (300 데미지)');
        } else {
            playSound('error');
            let missText = this.add.text(tower.x, tower.y - 30, '공격 미스!', { fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#ff0000', fontStyle: 'bold' }).setOrigin(0.5);
            this.tweens.add({ targets: missText, y: tower.y - 60, alpha: 0, duration: 1000, onComplete: () => missText.destroy() });
            G.statusText.setText('공격 미스... (기절 5초)');
        }
        setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
        this.updateInfoPanel();
    }

    upgradeSelectedTower() {
        if (!G.selectedPlacedTower || G.gameOver) return;
        let tower = G.selectedPlacedTower;

        const maxLv = tower.isEnhanced ? 6 : 5;
        const upCost = (tower.level === 5 && tower.isEnhanced && tower.typeData?.levels)
            ? (tower.typeData.levels[4].upgradeCost || Math.ceil((tower.typeData.levels[3].upgradeCost || 200) / 2))
            : (tower.typeData?.levels && tower.level <= maxLv - 1)
                ? tower.typeData.levels[tower.level - 1].upgradeCost
                : (tower.typeData?.upgradeCost || 100);
        if (tower.level >= maxLv) {
            playSound('error');
            G.statusText.setText('최대 레벨입니다!');
            setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
            return;
        }
        if (G.silver >= upCost) {
            playSound('build');
            tower.upgrade();
            G.silver -= upCost;
            G.silverText.setText('은화: ' + G.silver);
            G.statusText.setText('업그레이드! (Lv.' + tower.level + ')');
            setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
            this.updateInfoPanel();
            this.drawRange();
        } else {
            playSound('error');
            G.statusText.setText('업그레이드 비용 부족! (' + upCost + ')');
            setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
        }
    }

    prepareWave(stage, waveNum) {
        G.currentWaveQueue = [];
        let waves = STAGE_1_WAVES;
        let waveIdx = (waveNum - 1) % WAVES_PER_STAGE;

        if (stage === 1) {
            const customs = {
                3:  () => { G.currentWaveQueue = ['멧돼지','멧돼지','멧돼지','멧돼지','멧돼지',['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리']]; },
                4:  () => { G.currentWaveQueue = ['멧돼지','멧돼지','멧돼지','멧돼지',['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],'멧돼지','멧돼지']; },
                5:  () => { G.currentWaveQueue = [['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],'멧돼지','멧돼지',['둔한 멧돼지','멧돼지'],['둔한 멧돼지','멧돼지'],['둔한 멧돼지','멧돼지']]; },
                6:  () => { G.currentWaveQueue = ['둔한 멧돼지','둔한 멧돼지','둔한 멧돼지','둔한 멧돼지','둔한 멧돼지','독수리','독수리',['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['멧돼지','독수리'],['둔한 멧돼지','독수리','멧돼지'],['둔한 멧돼지','독수리','멧돼지'],['둔한 멧돼지','독수리','멧돼지'],['둔한 멧돼지','독수리','멧돼지'],['둔한 멧돼지','독수리','멧돼지']]; },
                8:  () => { for(let i=0;i<10;i++) G.currentWaveQueue.push(['멧돼지','독수리']); for(let i=0;i<5;i++) G.currentWaveQueue.push(['버팔로','독수리']); },
                9:  () => { for(let i=0;i<20;i++) G.currentWaveQueue.push('둔한 멧돼지'); for(let i=0;i<10;i++) G.currentWaveQueue.push(['둔한 멧돼지','독수리']); for(let i=0;i<5;i++) G.currentWaveQueue.push('독수리'); for(let i=0;i<10;i++) G.currentWaveQueue.push(['독수리','버팔로']); for(let i=0;i<5;i++) G.currentWaveQueue.push('독수리'); },
                10: () => { for(let i=0;i<30;i++) G.currentWaveQueue.push('버팔로'); },
                11: () => { G.currentWaveQueue=['우두머리 멧돼지(NoUI)','우두머리 멧돼지(NoUI)','우두머리 멧돼지(NoUI)','독수리','독수리','독수리','독수리','독수리']; for(let i=0;i<10;i++) G.currentWaveQueue.push('버팔로'); for(let i=0;i<5;i++) G.currentWaveQueue.push(['버팔로','둔한 멧돼지']); for(let i=0;i<15;i++) G.currentWaveQueue.push('둔한 멧돼지'); },
                12: () => { for(let i=0;i<30;i++) G.currentWaveQueue.push(['독수리','버팔로']); for(let i=0;i<10;i++) G.currentWaveQueue.push('독수리'); },
                13: () => { for(let i=0;i<5;i++) G.currentWaveQueue.push('독수리'); for(let i=0;i<25;i++) G.currentWaveQueue.push('버팔로'); for(let i=0;i<15;i++) G.currentWaveQueue.push('멧돼지'); },
                14: () => { for(let i=0;i<5;i++) G.currentWaveQueue.push('독수리'); for(let i=0;i<10;i++) G.currentWaveQueue.push('멧돼지'); G.currentWaveQueue.push(['버팔로','우두머리 버팔로']); for(let i=0;i<19;i++) G.currentWaveQueue.push('버팔로'); },
                15: () => { for(let i=0;i<16;i++) G.currentWaveQueue.push('버팔로'); for(let i=0;i<2;i++) G.currentWaveQueue.push('우두머리 버팔로(NoUI)'); for(let i=0;i<5;i++) G.currentWaveQueue.push('우두머리 멧돼지(NoUI)'); },
                16: () => { for(let i=0;i<15;i++) G.currentWaveQueue.push(['버팔로','우두머리 멧돼지(NoUI)']); },
                17: () => { for(let i=0;i<5;i++) G.currentWaveQueue.push('우두머리 버팔로(NoUI)'); for(let i=0;i<10;i++) G.currentWaveQueue.push(['버팔로','우두머리 멧돼지(NoUI)']); for(let i=0;i<25;i++) G.currentWaveQueue.push('버팔로'); },
                18: () => { for(let i=0;i<20;i++) G.currentWaveQueue.push('우두머리 버팔로(NoUI)'); },
                19: () => {
                    for(let i=0;i<50;i++) G.currentWaveQueue.push('멧돼지');
                    for(let i=0;i<25;i++) G.currentWaveQueue.push('독수리');
                    for(let i=0;i<20;i++) G.currentWaveQueue.push('둔한 멧돼지');
                    for(let i=0;i<15;i++) G.currentWaveQueue.push('우두머리 멧돼지(NoUI)');
                    for(let i=0;i<20;i++) G.currentWaveQueue.push('버팔로');
                    for(let i=0;i<20;i++) G.currentWaveQueue.push('우두머리 버팔로(NoUI)');
                    for (let i = G.currentWaveQueue.length - 1; i > 0; i--) {
                        const j = Math.floor(Math.random() * (i + 1));
                        [G.currentWaveQueue[i], G.currentWaveQueue[j]] = [G.currentWaveQueue[j], G.currentWaveQueue[i]];
                    }
                },
                20: () => { G.currentWaveQueue = ['메머드']; },
            };
            if (customs[waveNum]) {
                customs[waveNum]();
                G.enemiesToSpawn = G.currentWaveQueue.length;
                G.waveText.setText('웨이브: ' + waveNum);
                return;
            }
        }

        let waveGroups = waves[waveIdx] || [{ template: '멧돼지', count: 10 + waveNum * 2 }];
        let bosses = [];

        for (let g of waveGroups) {
            for (let k = 0; k < g.count; k++) {
                if (ENEMY_TEMPLATES[g.template]?.isBoss) bosses.push(g.template);
                else G.currentWaveQueue.push(g.template);
            }
        }

        for (let i = G.currentWaveQueue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [G.currentWaveQueue[i], G.currentWaveQueue[j]] = [G.currentWaveQueue[j], G.currentWaveQueue[i]];
        }
        for (let b of bosses) G.currentWaveQueue.push(b);

        G.enemiesToSpawn = G.currentWaveQueue.length;
        G.waveText.setText('웨이브: ' + waveNum);
    }

    updateDeckUI() {
        for (let i = 0; i < 5; i++) {
            this.deckUIs[i].bg.setStrokeStyle(2, i === this.selectedTowerIndex ? 0xffff00 : 0xffffff);
        }
    }

    update(time, delta) {
        if (G.gameOver) return;

        if (G.infoPanel?.visible && G.selectedPlacedTower) {
            let t = G.selectedPlacedTower;
            if (t.typeData.id === 'melee_fighter' && t.level >= 5) {
                if (t.skillTimer > 0) {
                    G.infoSkillBtnBg.setFillStyle(0x555555);
                    G.infoSkillBtnText.setText(`필살기 쿨타임 (${Math.ceil(t.skillTimer / 1000)}초)`);
                } else {
                    G.infoSkillBtnBg.setFillStyle(0x0000aa);
                    G.infoSkillBtnText.setText('필살기 (강타) 사용!');
                }
            }
        }

        if (G.enemiesToSpawn > 0) {
            this.skipWaveBtn.setVisible(false);
            if (G.waveTimer > 0) {
                G.waveTimer -= delta * G.gameSpeed;
            } else {
                G.spawnTimer -= delta * G.gameSpeed;
                if (G.spawnTimer <= 0) {
                    let spawnEvent = G.currentWaveQueue.shift();
                    let toSpawn = Array.isArray(spawnEvent) ? spawnEvent : [spawnEvent];

                    for (let templateName of toSpawn) {
                        let enemy = G.enemies.get();
                        if (enemy) {
                            enemy.setActive(true).setVisible(true);
                            let typeData = ENEMY_TEMPLATES[templateName] || ENEMY_TEMPLATES['멧돼지'];
                            let spawnData = { name: templateName, ...typeData };

                            let realName = templateName.replace('(NoUI)', '').trim();
                            if (!window.GAME_DATA.seenEnemies.includes(realName)) window.GAME_DATA.seenEnemies.push(realName);

                            enemy.setupType(spawnData);
                            enemy.startOnPath();

                            if (enemy.isBoss && !typeData.hideHealthBar) {
                                G.activeBoss = enemy;
                                G.bossNameText.setText(enemy.enemyName).setVisible(true);
                                this.updateBossHealthBar();
                            }
                        }
                    }
                    G.spawnTimer = G.spawnInterval;
                    G.enemiesToSpawn--;
                }
            }
        } else if (G.enemiesToSpawn === 0 && G.enemies.countActive(true) > 0) {
            if (G.waveCounter % WAVES_PER_STAGE !== 0) this.skipWaveBtn.setVisible(true);
        } else if (G.enemiesToSpawn === 0 && G.enemies.countActive(true) === 0) {
            this.skipWaveBtn.setVisible(false);
            this.addSilver(WAVE_REWARD);

            let waveIdx = (G.waveCounter - 1) % WAVES_PER_STAGE;
            let coinReward = waveIdx < WAVE_COIN_REWARDS.length ? WAVE_COIN_REWARDS[waveIdx] : 10;
            window.GAME_DATA.coins += coinReward;

            if (G.waveCounter % WAVES_PER_STAGE === 0) {
                if (G.stageCounter === window.GAME_DATA.maxClearedStage) window.GAME_DATA.maxClearedStage++;
                G.statusText.setText('스테이지 ' + G.stageCounter + ' 클리어!');
                G.gameOver = true;
                setTimeout(() => this.scene.start('StageSelect'), 3000);
            } else {
                G.statusText.setText('웨이브 클리어!');
                setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 2000);
                G.waveCounter++;
                this.prepareWave(G.stageCounter, G.waveCounter);
                G.waveTimer = 5000;
                G.spawnTimer = 0;
            }
        }

        if (G.activeBoss) this.updateBossHealthBar();
    }

    updateBossHealthBar() {
        if (!G.activeBoss || !G.activeBoss.active) {
            G.bossHealthBarBg.clear();
            G.bossHealthBarFill.clear();
            G.bossNameText.setVisible(false);
            G.bossHpText.setVisible(false);
            G.activeBoss = null;
            return;
        }
        let w = 400, h = 20, x = 200, y = 50;
        G.bossHealthBarBg.clear().fillStyle(0x000000, 0.8).fillRect(x, y, w, h);
        G.bossHealthBarFill.clear();
        let fillW = Math.max(0, (G.activeBoss.hp / G.activeBoss.maxHp) * w);
        G.bossHealthBarFill.fillStyle(0xff0000, 1).fillRect(x, y, fillW, h);
        G.bossHpText.setText(`${Math.ceil(Math.max(0, G.activeBoss.hp))} / ${G.activeBoss.maxHp}`).setVisible(true);
    }

    drawGrid(graphics, W, H) {
        graphics.lineStyle(1, 0x00ff00, 0.1);
        for (let i = 0; i < W; i += TILE_SIZE) { graphics.moveTo(i, 0); graphics.lineTo(i, H); }
        for (let j = 0; j < H; j += TILE_SIZE) { graphics.moveTo(0, j); graphics.lineTo(W, j); }
        graphics.strokePath();
    }

    placeTower(pointer) {
        if (G.gameOver) return;
        if (pointer.y > 580 || (pointer.y < 100 && pointer.x > 600)) { this.hideInfoPanel(); return; }

        const W = this.sys.game.config.width;
        const H = this.sys.game.config.height;
        let i = Math.floor(pointer.y / TILE_SIZE);
        let j = Math.floor(pointer.x / TILE_SIZE);

        if (i < 0 || i >= H / TILE_SIZE || j < 0 || j >= W / TILE_SIZE) { this.hideInfoPanel(); return; }

        if (this.canPlaceTower(i, j)) {
            this.hideInfoPanel();
            let towerId = window.GAME_DATA.equippedTowers[this.selectedTowerIndex];
            if (!towerId) {
                playSound('error');
                G.statusText.setText('선택된 캐릭터가 없습니다.');
                setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
                return;
            }
            let tType = window.TOWER_TYPES[towerId];

            if (towerId === 'chief_spawner') {
                let count = G.towers.getChildren().filter(t => t.active && t.typeData?.id === 'chief_spawner').length;
                if (count >= 5) {
                    playSound('error');
                    G.statusText.setText('부족장 동굴은 최대 5개까지만 설치 가능합니다!');
                    setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1500);
                    return;
                }
            }

            if (G.silver >= tType.cost) {
                let tower = G.towers.get();
                if (tower) {
                    playSound('build');
                    tower.setActive(true).setVisible(true);
                    tower.setupType(tType);
                    tower.place(i, j);
                    G.silver -= tType.cost;
                    G.silverText.setText('은화: ' + G.silver);
                }
            } else {
                playSound('error');
                G.statusText.setText('은화가 부족합니다!');
                setTimeout(() => { if (!G.gameOver) G.statusText.setText(''); }, 1000);
            }
        } else {
            if (G.towersGrid[i][j] !== null) this.showInfoPanel(G.towersGrid[i][j]);
        }
    }

    canPlaceTower(i, j) { return G.mapGrid[i][j] === 0; }

    markPathOnGrid(W, H) {
        const segments = [
            {x:0,y:80,x2:720,y2:80}, {x:720,y:80,x2:720,y2:200}, {x:720,y:200,x2:80,y2:200},
            {x:80,y:200,x2:80,y2:320}, {x:80,y:320,x2:720,y2:320}, {x:720,y:320,x2:720,y2:440},
            {x:720,y:440,x2:80,y2:440}, {x:80,y:440,x2:80,y2:560}, {x:80,y:560,x2:800,y2:560}
        ];
        segments.forEach(s => {
            let x1 = Math.floor((Math.min(s.x,s.x2)-10)/TILE_SIZE);
            let x2 = Math.floor((Math.max(s.x,s.x2)+10)/TILE_SIZE);
            let y1 = Math.floor((Math.min(s.y,s.y2)-10)/TILE_SIZE);
            let y2 = Math.floor((Math.max(s.y,s.y2)+10)/TILE_SIZE);
            for (let j = Math.max(0,x1); j <= Math.min(W/TILE_SIZE-1,x2); j++) {
                for (let i = Math.max(0,y1); i <= Math.min(H/TILE_SIZE-1,y2); i++) {
                    if (G.mapGrid[i]) G.mapGrid[i][j] = 1;
                }
            }
        });
    }

    getEnemy(x, y, distance) {
        let best = null;
        G.enemies.getChildren().forEach(e => {
            if (!e.active) return;
            if (Phaser.Math.Distance.Between(x, y, e.x, e.y) > distance) return;
            if (!best || e.follower.t > best.follower.t) best = e;
        });
        return best || false;
    }

    addBullet(x, y, angle, damage, bulletEmoji, attackStyle) {
        let bullet = G.bullets.get();
        if (bullet) {
            playSound('throw');
            bullet.setText(bulletEmoji);
            bullet.fire(x, y, angle, damage, attackStyle);
        }
    }

    spawnChief(hp, emoji, level, torchDamage) {
        let chief = G.chiefs.get();
        if (chief) chief.spawn(hp, emoji, level, torchDamage);
    }

    damageEnemy(bullet, enemy) {
        if (enemy.active && bullet.active) {
            bullet.setActive(false).setVisible(false);
            playSound('hit');
            enemy.receiveDamage(bullet.damage, this);
        }
    }

    clashChief(chief, enemy) {
        if (chief.active && enemy.active) {
            let chiefHp = chief.hp;
            let enemyHp = enemy.hp;
            playSound('explosion');
            enemy.receiveDamage(chiefHp, this);
            chief.hp -= enemyHp;
            if (chief.hp <= 0) chief.setActive(false).setVisible(false);
        }
    }

    takeDamage(amount) {
        if (G.gameOver) return;
        playSound('explosion');
        G.baseHealth -= amount || 1;
        if (G.baseHealth < 0) G.baseHealth = 0;
        G.healthText.setText('체력: ' + G.baseHealth);
        if (G.baseHealth <= 0) {
            G.gameOver = true;
            if (this.skipWaveBtn) this.skipWaveBtn.setVisible(false);
            G.statusText.setText('GAME OVER\n클릭하여 메인으로');
            this.input.once('pointerdown', () => this.scene.start('MainMenu'));
        }
    }

    triggerRoarSkill() {
        this.cameras.main.shake(500, 0.01);
        G.chiefs.getChildren().forEach(c => { if (c.active) { c.stunTimer = 2000; c.setTint(0x8888ff); } });
        G.towers.getChildren().forEach(t => { if (t.active) { t.stunTimer = 2000; t.debuffTimer = 12000; } });
        for (let i = 0; i < 10; i++) { G.currentWaveQueue.unshift('우두머리 버팔로(NoUI)'); G.enemiesToSpawn++; }
        if (G.spawnTimer > G.spawnInterval) G.spawnTimer = G.spawnInterval;
    }

    addSilver(amount) {
        playSound('coin');
        G.silver += amount;
        G.silverText.setText('은화: ' + G.silver);
    }
}
