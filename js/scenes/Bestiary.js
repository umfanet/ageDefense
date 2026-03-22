import { ENEMY_TEMPLATES } from '../gamestate.js';

export default class Bestiary extends Phaser.Scene {
    constructor() {
        super({ key: 'Bestiary' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#2c3e50');
        this.add.text(400, 50, '적 도감', { fontFamily: 'NeoDunggeunmo', fontSize: '48px', fill: '#ffffff' }).setOrigin(0.5);
        this.add.text(400, 90, '게임에서 만난 적들의 정보가 기록됩니다.', { fontFamily: 'NeoDunggeunmo', fontSize: '16px', fill: '#aaaaaa' }).setOrigin(0.5);

        let allEnemies = Object.keys(ENEMY_TEMPLATES).filter(e => !e.includes('(NoUI)'));

        allEnemies.forEach((eName, index) => {
            let col = index % 3;
            let row = Math.floor(index / 3);
            let cx = 140 + (col * 260);
            let cy = 180 + (row * 130);

            let bg = this.add.rectangle(cx, cy, 240, 110, 0x333333);
            bg.setStrokeStyle(2, 0xffffff);

            if (window.GAME_DATA.seenEnemies.includes(eName)) {
                let eData = ENEMY_TEMPLATES[eName];
                let isBossStr = eData.isBoss ? ' (보스)' : '';
                this.add.text(cx, cy - 25, eData.emoji, { fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", sans-serif', fontSize: '32px' }).setOrigin(0.5);
                this.add.text(cx, cy + 15, eName + isBossStr, { fontFamily: 'NeoDunggeunmo', fontSize: '18px', fill: '#ffff00' }).setOrigin(0.5);
                this.add.text(cx, cy + 35, `체력:${eData.hp} / 보상:${eData.reward}`, { fontFamily: 'NeoDunggeunmo', fontSize: '14px', fill: '#cccccc' }).setOrigin(0.5);
            } else {
                this.add.text(cx, cy, '???', { fontFamily: 'NeoDunggeunmo', fontSize: '48px', fill: '#555555' }).setOrigin(0.5);
            }
        });

        this.add.text(400, 560, '뒤로 가기', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#ffffff', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenu'));
    }
}
