export default class StageSelect extends Phaser.Scene {
    constructor() {
        super({ key: 'StageSelect' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#34495e');
        this.add.text(400, 100, '스테이지 선택', { fontFamily: 'NeoDunggeunmo', fontSize: '48px', fill: '#ffffff' }).setOrigin(0.5);

        for (let i = 1; i <= 6; i++) {
            let isUnlocked = i <= window.GAME_DATA.maxClearedStage;
            let btn = this.add.text(400, 150 + (i * 50),
                isUnlocked ? `스테이지 ${i}` : `스테이지 ${i} (잠김)`,
                { fontFamily: 'NeoDunggeunmo', fontSize: '24px', fill: isUnlocked ? '#00ff00' : '#888888', backgroundColor: isUnlocked ? '#000000' : '#444444', padding: 5 }
            ).setOrigin(0.5);

            if (isUnlocked) {
                btn.setInteractive().on('pointerdown', () => {
                    window.selectedStage = i;
                    this.scene.start('GameScene');
                });
            }
        }

        this.add.text(400, 550, '뒤로 가기', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#ffffff', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenu'));
    }
}
