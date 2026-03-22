import { playSound } from '../sounds.js';

export default class DeckEdit extends Phaser.Scene {
    constructor() {
        super({ key: 'DeckEdit' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#1abc9c');
        this.add.text(400, 40, '정비 (캐릭터 덱 편성)', { fontFamily: 'NeoDunggeunmo', fontSize: '40px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(400, 80, '보유한 캐릭터 목록', { fontFamily: 'NeoDunggeunmo', fontSize: '20px', fill: '#ffffff' }).setOrigin(0.5);

        this.selectedTower = null;
        this.popup = null;
        this.detailPanel = null;
        this.enhancePanel = null;

        this.infoText = this.add.text(400, 110, '보유 캐릭터를 클릭하세요.', {
            fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffff00'
        }).setOrigin(0.5);

        // 타워 카드
        window.GAME_DATA.unlockedTowers.forEach((towerId, index) => {
            let col = index % 5;
            let row = Math.floor(index / 5);
            let cx = 100 + col * 150;
            let cy = 160 + row * 120;
            let tType = window.TOWER_TYPES[towerId];
            let isEnhanced = window.GAME_DATA.enhancedTowers.includes(towerId);

            let box = this.add.rectangle(cx, cy + 20, 130, 100, 0x000000).setInteractive();
            box.setStrokeStyle(2, isEnhanced ? 0xaaff00 : 0xffffff);
            this.add.text(cx, cy, tType.towerEmoji[isEnhanced ? 5 : 0], { fontFamily: 'NeoDunggeunmo', fontSize: '32px' }).setOrigin(0.5);
            this.add.text(cx, cy + 42, tType.name, { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: isEnhanced ? '#aaff00' : '#ffffff' }).setOrigin(0.5);

            box.on('pointerdown', () => this.showTowerPopup(towerId, cx, cy + 70));
        });

        this.add.text(400, 410, '현재 장착된 캐릭터 (게임에 사용할 덱)', { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ffffff' }).setOrigin(0.5);

        this.slotEmojis = [];
        this.slotNames = [];

        for (let i = 0; i < 5; i++) {
            let cx = 160 + i * 120;
            let cy = 480;
            let box = this.add.rectangle(cx, cy, 100, 90, 0x333333).setInteractive();
            box.setStrokeStyle(2, 0xffffff);
            let emoji = this.add.text(cx, cy - 15, '', { fontFamily: 'NeoDunggeunmo', fontSize: '32px' }).setOrigin(0.5);
            let name  = this.add.text(cx, cy + 25, '비어있음', { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#aaaaaa' }).setOrigin(0.5);
            this.slotEmojis.push(emoji);
            this.slotNames.push(name);

            box.on('pointerdown', () => {
                if (this.selectedTower) {
                    playSound('build');
                    window.GAME_DATA.equippedTowers[i] = this.selectedTower;
                    this.updateSlots();
                    this.selectedTower = null;
                    this.infoText.setText('배치 완료! 또 다른 캐릭터를 선택하세요.').setFill('#ffff00');
                } else {
                    playSound('error');
                    window.GAME_DATA.equippedTowers[i] = null;
                    this.updateSlots();
                    this.infoText.setText('슬롯이 비워졌습니다.').setFill('#ffff00');
                }
            });
        }

        this.updateSlots();

        this.add.text(200, 590, '🦷 강화 시스템', {
            fontFamily: 'NeoDunggeunmo', fontSize: '22px', fill: '#ffff44',
            backgroundColor: '#553300', padding: { x: 12, y: 8 }
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.showEnhancePanel());

        this.add.text(600, 590, '뒤로 가기', {
            fontFamily: 'NeoDunggeunmo', fontSize: '22px', fill: '#ffffff',
            backgroundColor: '#000000', padding: { x: 12, y: 8 }
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenu'));
    }

    // ── 타워 클릭 팝업 (장착 / 상세정보) ──────────────────────────
    showTowerPopup(towerId, cx, cy) {
        if (this.popup)       { this.popup.destroy();       this.popup = null; }
        if (this.detailPanel) { this.detailPanel.destroy(); this.detailPanel = null; }

        const tType = window.TOWER_TYPES[towerId];
        let px = Math.max(100, Math.min(700, cx));
        let py = Math.max(100, Math.min(560, cy));

        let container = this.add.container(px, py);
        this.popup = container;

        let bg = this.add.rectangle(0, 0, 190, 70, 0x111111, 0.95).setStrokeStyle(2, 0xffffff);
        container.add(bg);

        // 장착 버튼
        let equipBg = this.add.rectangle(-48, 0, 85, 52, 0x005500).setInteractive().setStrokeStyle(1, 0x00ff00);
        let equipTxt = this.add.text(-48, 0, '장착', { fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffffff' }).setOrigin(0.5);
        container.add([equipBg, equipTxt]);
        equipBg.on('pointerdown', () => {
            this.selectedTower = towerId;
            container.destroy(); this.popup = null;
            this.infoText.setText(`[${tType.name}] 선택됨! 아래 슬롯을 클릭하여 배치하세요.`).setFill('#ffff00');
        });

        // 상세정보 버튼
        let detailBg = this.add.rectangle(48, 0, 85, 52, 0x000066).setInteractive().setStrokeStyle(1, 0x4444ff);
        let detailTxt = this.add.text(48, 0, '상세\n정보', { fontFamily: 'NeoDunggeunmo', fontSize: '15px', fill: '#ffffff', align: 'center' }).setOrigin(0.5);
        container.add([detailBg, detailTxt]);
        detailBg.on('pointerdown', () => {
            container.destroy(); this.popup = null;
            this.showDetailPanel(towerId);
        });
    }

    // ── 상세정보 패널 ──────────────────────────────────────────────
    showDetailPanel(towerId) {
        if (this.detailPanel) { this.detailPanel.destroy(); this.detailPanel = null; }

        const tType          = window.TOWER_TYPES[towerId];
        const isEnhanced     = window.GAME_DATA.enhancedTowers.includes(towerId);
        const isSuperEnhanced = window.GAME_DATA.superEnhancedTowers.includes(towerId);
        const isChief  = tType.id === 'chief_spawner';
        const isMelee  = tType.id.startsWith('melee_') && !isChief;
        const isRanged = tType.id.startsWith('ranged_');

        const getRange = (lv) => {
            let r = tType.range;
            for (let l = 2; l <= lv; l++) {
                if      (isMelee)  r += 5;
                else if (isRanged) r += 10;
            }
            return r;
        };

        let container = this.add.container(400, 340);
        this.detailPanel = container;

        let dim = this.add.rectangle(0, 0, 800, 680, 0x000000, 0.55).setInteractive();
        container.add(dim);
        dim.on('pointerdown', () => { container.destroy(); this.detailPanel = null; });

        let bg = this.add.rectangle(0, 0, 750, 590, 0x001133, 0.97).setStrokeStyle(3, 0x00aaff);
        container.add(bg);

        let closeBtn = this.add.text(357, -278, '✖', { fontFamily: 'NeoDunggeunmo', fontSize: '22px', fill: '#ff4444' })
            .setOrigin(0.5).setInteractive();
        container.add(closeBtn);
        closeBtn.on('pointerdown', () => { container.destroy(); this.detailPanel = null; });

        // 헤더
        let badgeEmoji = isSuperEnhanced ? tType.towerEmoji[5] : (isEnhanced ? tType.towerEmoji[5] : tType.towerEmoji[4]);
        container.add(this.add.text(0, -258, `${badgeEmoji}  ${tType.name}`, {
            fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ffffff'
        }).setOrigin(0.5));

        let badge = isSuperEnhanced ? '⚡ 상급 강화' : (isEnhanced ? '✅ 강화됨' : '');
        if (badge) container.add(this.add.text(310, -258, badge, {
            fontFamily: 'NeoDunggeunmo', fontSize: '15px', fill: isSuperEnhanced ? '#ffaa00' : '#aaff00'
        }).setOrigin(0.5));

        // ── 레벨별 기본 스탯 ──
        container.add(this.add.text(-355, -228, '■ 레벨별 기본 스탯', {
            fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#ffff44'
        }).setOrigin(0, 0.5));

        const colX   = [-340, -195, -60, 80, 220];
        const hStyle = { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#88ccff' };
        const rStyle = { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#ffffff' };
        const dStyle = { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#ffdd44' };

        ['레벨', '공격력', '속도(초)', '사거리', '→ 다음 업그레이드 비용'].forEach((h, i) => {
            container.add(this.add.text(colX[i], -207, h, hStyle).setOrigin(0, 0.5));
        });
        this.addLine(container, -355, -196, 355, -196, 0x4488aa);

        for (let lv = 1; lv <= 5; lv++) {
            let rowY = -180 + (lv - 1) * 30;
            let s    = tType.levels[lv - 1];
            let style = lv === 5 ? dStyle : rStyle;

            container.add(this.add.text(colX[0], rowY, `Lv.${lv}`, style).setOrigin(0, 0.5));
            container.add(this.add.text(colX[1], rowY, `${s.damage}`, style).setOrigin(0, 0.5));
            container.add(this.add.text(colX[2], rowY, `${(s.fireRate / 1000).toFixed(2)}초`, style).setOrigin(0, 0.5));
            container.add(this.add.text(colX[3], rowY, `${getRange(lv)}`, style).setOrigin(0, 0.5));

            if (lv < 5) {
                container.add(this.add.text(colX[4], rowY, `${s.upgradeCost}은화`, rStyle).setOrigin(0, 0.5));
            } else {
                let lv6cost = tType.levels[4].upgradeCost;
                let lv6txt  = isEnhanced ? `${lv6cost}은화 (Lv.6)` : `${lv6cost}은화 🔒강화 필요`;
                container.add(this.add.text(colX[4], rowY, lv6txt, dStyle).setOrigin(0, 0.5));
            }
        }

        // ── 강화 비교 (4열: 기본 / 강화 / 상급강화) ──
        this.addLine(container, -355, -25, 355, -25, 0x4488aa);
        container.add(this.add.text(-355, -12, '■ 강화 단계별 비교 (Lv.5 기준)', {
            fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#ffff44'
        }).setOrigin(0, 0.5));

        const lv5      = tType.levels[4];
        const lv5Range = getRange(5);
        const baseDmg  = lv5.damage,   baseRate = lv5.fireRate;
        const eDmg     = Math.ceil(baseDmg  * 1.5),  eRate = Math.ceil(baseRate * 0.8),  eRange = lv5Range + 20;
        const sDmg     = Math.ceil(baseDmg  * 10),   sRate = Math.ceil(baseRate * 0.5),  sRange = lv5Range + 30;
        const lv6BaseDmg  = baseDmg * 2,    lv6BaseRate  = baseRate * 0.75;
        const lv6EDmg  = Math.ceil(lv6BaseDmg),      lv6ERate = Math.ceil(lv6BaseRate),  lv6ERange = lv5Range + 20 + 15;
        const lv6SDmg  = Math.ceil(lv6BaseDmg * 10), lv6SRate = Math.ceil(lv6BaseRate * 0.5), lv6SRange = lv5Range + 30 + 15;

        const cx4 = [-340, -185, -40, 120];
        const gStyle  = { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#88ff88' };
        const sStyle  = { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#ffaa44' };

        ['', '기본', '강화 후', '상급 강화 후'].forEach((h, i) => {
            let col = i < 2 ? '#88ccff' : (i === 2 ? '#aaff00' : '#ffaa44');
            container.add(this.add.text(cx4[i], 20, h, { fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: col }).setOrigin(0, 0.5));
        });

        const cmpRows = [
            ['공격력', `${baseDmg}`, `${eDmg} (+50%)`, `${sDmg} (×10)`],
            ['속도',   `${(baseRate/1000).toFixed(2)}초`, `${(eRate/1000).toFixed(2)}초`, `${(sRate/1000).toFixed(2)}초`],
            ['사거리', `${lv5Range}`, `${eRange} (+20)`, `${sRange} (+30)`],
        ];
        cmpRows.forEach(([label, base, enh, sup], idx) => {
            let y = 48 + idx * 28;
            container.add(this.add.text(cx4[0], y, label, rStyle).setOrigin(0, 0.5));
            container.add(this.add.text(cx4[1], y, base,  rStyle).setOrigin(0, 0.5));
            container.add(this.add.text(cx4[2], y, enh,   gStyle).setOrigin(0, 0.5));
            container.add(this.add.text(cx4[3], y, sup,   sStyle).setOrigin(0, 0.5));
        });

        // Lv.6 행
        this.addLine(container, -355, 145, 355, 145, 0x4488aa, 0.5);
        container.add(this.add.text(cx4[0], 162, 'Lv.6', dStyle).setOrigin(0, 0.5));
        container.add(this.add.text(cx4[1], 162, '—', rStyle).setOrigin(0, 0.5));
        container.add(this.add.text(cx4[2], 162, `${lv6EDmg} / ${(lv6ERate/1000).toFixed(2)}초 / ${lv6ERange}`, gStyle).setOrigin(0, 0.5));
        container.add(this.add.text(cx4[3], 162, `${lv6SDmg} / ${(lv6SRate/1000).toFixed(2)}초 / ${lv6SRange}`, sStyle).setOrigin(0, 0.5));

        let note = isSuperEnhanced ? '⚡ 상급 강화 완료!'
            : isEnhanced ? '✅ 강화 완료 — [강화 시스템]에서 상급 강화 가능 (뿔 5 + 상아 10)'
            : '강화는 화면 하단 [🦷 강화 시스템]에서 상아 5개로 할 수 있습니다.';
        container.add(this.add.text(0, 210, note, {
            fontFamily: 'NeoDunggeunmo', fontSize: '13px',
            fill: isSuperEnhanced ? '#ffaa44' : (isEnhanced ? '#aaff00' : '#aaaaaa')
        }).setOrigin(0.5));
    }

    addLine(container, x1, y1, x2, y2, color = 0x4488aa, alpha = 0.8) {
        let g = this.add.graphics();
        g.lineStyle(1, color, alpha);
        g.lineBetween(x1, y1, x2, y2);
        container.add(g);
    }

    // ── 강화 시스템 오버레이 ───────────────────────────────────────
    showEnhancePanel() {
        if (this.enhancePanel) { this.enhancePanel.destroy(); this.enhancePanel = null; return; }

        let container = this.add.container(400, 340);
        this.enhancePanel = container;

        let bg = this.add.rectangle(0, 0, 760, 600, 0x001122, 0.96).setStrokeStyle(3, 0xffff44);
        container.add(bg);

        container.add(this.add.text(0, -272, '🦷 강화 시스템', {
            fontFamily: 'NeoDunggeunmo', fontSize: '26px', fill: '#ffff44'
        }).setOrigin(0.5));

        // 재료 현황
        let tuskLabel = this.add.text(-90, -242, `상아: ${window.GAME_DATA.tusks}개`, {
            fontFamily: 'NeoDunggeunmo', fontSize: '17px', fill: '#ff88ff'
        }).setOrigin(0.5);
        let hornLabel = this.add.text(90, -242, `뿔: ${window.GAME_DATA.horns}개`, {
            fontFamily: 'NeoDunggeunmo', fontSize: '17px', fill: '#ffaa44'
        }).setOrigin(0.5);
        container.add([tuskLabel, hornLabel]);

        container.add(this.add.text(-190, -218, '강화: 상아 5개 → 공격력 +50%, 속도 +20%, 사거리 +20, Lv.6 개방', {
            fontFamily: 'NeoDunggeunmo', fontSize: '12px', fill: '#aaddff'
        }).setOrigin(0, 0.5));
        container.add(this.add.text(-190, -200, '상급 강화: 뿔 5 + 상아 10 → 공격력 ×10, 속도 ×2, 사거리 +30  (강화 완료 후 가능)', {
            fontFamily: 'NeoDunggeunmo', fontSize: '12px', fill: '#ffcc88'
        }).setOrigin(0, 0.5));

        this.addLine(container, -360, -187, 360, -187, 0xffffff, 0.4);

        window.GAME_DATA.unlockedTowers.forEach((towerId, index) => {
            let col = index % 3;
            let row = Math.floor(index / 3);
            let bx  = -230 + col * 235;
            let by  = -140 + row * 115;
            let tType         = window.TOWER_TYPES[towerId];
            let isEnhanced    = window.GAME_DATA.enhancedTowers.includes(towerId);
            let isSuperEnhanced = window.GAME_DATA.superEnhancedTowers.includes(towerId);

            // 색상: 미강화=파랑, 강화=초록, 상급=주황
            let fillColor   = isSuperEnhanced ? 0x553300 : (isEnhanced ? 0x225500 : 0x003355);
            let strokeColor = isSuperEnhanced ? 0xffaa44 : (isEnhanced ? 0x88ff00 : 0x0088ff);

            let btnBg = this.add.rectangle(bx, by, 215, 100, fillColor)
                .setStrokeStyle(2, strokeColor).setInteractive();
            container.add(btnBg);

            container.add(this.add.text(bx - 75, by - 22, tType.towerEmoji[isSuperEnhanced ? 5 : (isEnhanced ? 5 : 0)], {
                fontFamily: 'NeoDunggeunmo', fontSize: '24px'
            }).setOrigin(0, 0.5));
            container.add(this.add.text(bx + 5, by - 22, tType.name, {
                fontFamily: 'NeoDunggeunmo', fontSize: '13px', fill: '#ffffff'
            }).setOrigin(0, 0.5));

            let statusText = isSuperEnhanced ? '⚡ 상급 강화 완료'
                : isEnhanced ? '터치 → 상급 강화 (뿔5 + 상아10)'
                : '터치 → 강화 (상아 5개)';
            let statusColor = isSuperEnhanced ? '#ffaa44' : (isEnhanced ? '#ffcc88' : '#88ccff');
            let statusTxt = this.add.text(bx, by + 18, statusText, {
                fontFamily: 'NeoDunggeunmo', fontSize: '12px', fill: statusColor
            }).setOrigin(0.5);
            container.add(statusTxt);

            if (!isEnhanced) {
                // 일반 강화
                btnBg.on('pointerdown', () => {
                    if (window.GAME_DATA.tusks >= 5) {
                        window.GAME_DATA.tusks -= 5;
                        window.GAME_DATA.enhancedTowers.push(towerId);
                        playSound('build');
                        btnBg.setFillStyle(0x225500).setStrokeStyle(2, 0x88ff00);
                        btnBg.removeAllListeners('pointerdown');
                        statusTxt.setText('터치 → 상급 강화 (뿔5 + 상아10)').setFill('#ffcc88');
                        tuskLabel.setText(`상아: ${window.GAME_DATA.tusks}개`);
                        this.infoText.setText(`[${tType.name}] 강화 완료!`).setFill('#aaff00');
                        // 상급 강화 버튼 이벤트 추가
                        btnBg.on('pointerdown', () => this.trySuper(towerId, btnBg, statusTxt, tuskLabel, hornLabel));
                    } else {
                        playSound('error');
                        this.infoText.setText(`상아 부족! (보유 ${window.GAME_DATA.tusks}개 / 필요 5개)`).setFill('#ff4444');
                        this.time.delayedCall(1500, () => this.infoText.setText('보유 캐릭터를 클릭하세요.').setFill('#ffff00'));
                    }
                });
            } else if (!isSuperEnhanced) {
                // 상급 강화
                btnBg.on('pointerdown', () => this.trySuper(towerId, btnBg, statusTxt, tuskLabel, hornLabel));
            }
        });

        let closeBtn = this.add.text(355, -282, '✖', {
            fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: '#ff4444'
        }).setOrigin(0.5).setInteractive();
        container.add(closeBtn);
        closeBtn.on('pointerdown', () => { container.destroy(); this.enhancePanel = null; });
    }

    trySuper(towerId, btnBg, statusTxt, tuskLabel, hornLabel) {
        const tType = window.TOWER_TYPES[towerId];
        if (window.GAME_DATA.horns >= 5 && window.GAME_DATA.tusks >= 10) {
            window.GAME_DATA.horns -= 5;
            window.GAME_DATA.tusks -= 10;
            window.GAME_DATA.superEnhancedTowers.push(towerId);
            playSound('build');
            btnBg.setFillStyle(0x553300).setStrokeStyle(2, 0xffaa44);
            btnBg.removeAllListeners('pointerdown');
            statusTxt.setText('⚡ 상급 강화 완료').setFill('#ffaa44');
            tuskLabel.setText(`상아: ${window.GAME_DATA.tusks}개`);
            hornLabel.setText(`뿔: ${window.GAME_DATA.horns}개`);
            this.infoText.setText(`[${tType.name}] 상급 강화 완료!`).setFill('#ffaa44');
        } else {
            playSound('error');
            let need = [];
            if (window.GAME_DATA.horns < 5)  need.push(`뿔 ${5 - window.GAME_DATA.horns}개 부족`);
            if (window.GAME_DATA.tusks < 10) need.push(`상아 ${10 - window.GAME_DATA.tusks}개 부족`);
            this.infoText.setText(`상급 강화 실패: ${need.join(', ')}`).setFill('#ff4444');
            this.time.delayedCall(2000, () => this.infoText.setText('보유 캐릭터를 클릭하세요.').setFill('#ffff00'));
        }
    }

    updateSlots() {
        for (let i = 0; i < 5; i++) {
            let towerId = window.GAME_DATA.equippedTowers[i];
            if (towerId && window.TOWER_TYPES[towerId]) {
                let tType = window.TOWER_TYPES[towerId];
                let isEnhanced = window.GAME_DATA.enhancedTowers.includes(towerId);
                this.slotEmojis[i].setText(tType.towerEmoji[isEnhanced ? 5 : 4]);
                this.slotNames[i].setText(tType.name).setFill(isEnhanced ? '#aaff00' : '#ffffff');
            } else {
                this.slotEmojis[i].setText('');
                this.slotNames[i].setText('비어있음').setFill('#aaaaaa');
            }
        }
    }
}
