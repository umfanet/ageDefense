export default class MainMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenu' });
    }

    preload() {
        this.load.image('stage1_warrior_1', 'images/s1_warrio_1.jpg');
        this.load.image('stage1_warrior_2', 'images/s1_warrio_2.jpg');
        this.load.image('stage1_warrior_3', 'images/s1_warrio_3.jpg');
        this.load.image('stage1_warrior_4', 'images/s1_warrio_4.jpg');
        this.load.image('stage1_warrior_5', 'images/s1_warrio_5.jpg');
        this.load.image('stage1_warrior_6', 'images/s1_warrio_6.jpg');
        this.load.image('stage1_warrior_7', 'images/s1_warrio_7.jpg');

        this.load.on('complete', () => {
            if (!this.anims.exists('attack_stone')) {
                this.anims.create({
                    key: 'attack_stone',
                    frames: [
                        { key: 'stage1_warrior_6' }, { key: 'stage1_warrior_7' },
                        { key: 'stage1_warrior_2' }, { key: 'stage1_warrior_4' },
                        { key: 'stage1_warrior_3' }, { key: 'stage1_warrior_5' },
                        { key: 'stage1_warrior_1' }, { key: 'stage1_warrior_1' }
                    ],
                    frameRate: 15, repeat: 0
                });
            }
        });
    }

    create() {
        this.cameras.main.setBackgroundColor('#2c3e50');
        this.add.text(400, 100, 'Age Defense', { fontFamily: 'NeoDunggeunmo', fontSize: '64px', fill: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);

        this.add.text(400, 250, '스테이지 선택', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#00ff00', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('StageSelect'));

        this.add.text(400, 350, '정비 (캐릭터 편성)', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#ff00ff', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('DeckEdit'));

        this.add.text(400, 430, '상점', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#ffff00', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('Shop'));

        this.add.text(400, 510, '적 도감', { fontFamily: 'NeoDunggeunmo', fontSize: '32px', fill: '#00ffff', backgroundColor: '#000000', padding: 10 })
            .setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('Bestiary'));
    }
}
