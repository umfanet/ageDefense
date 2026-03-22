import './data.js';
import MainMenu from './scenes/MainMenu.js';
import Shop from './scenes/Shop.js';
import DeckEdit from './scenes/DeckEdit.js';
import StageSelect from './scenes/StageSelect.js';
import Bestiary from './scenes/Bestiary.js';
import GameScene from './scenes/GameScene.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 680,
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: [MainMenu, Shop, DeckEdit, StageSelect, Bestiary, GameScene]
};

const game = new Phaser.Game(config);
