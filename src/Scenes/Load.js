class Load extends Phaser.Scene {
    constructor() {
        super("loadScene");
    }

    preload() {
        this.load.setPath("./assets/");

        // Load characters spritesheet
        this.load.atlas("platformer_characters", "tilemap-characters-packed.png", "tilemap-characters-packed.json");

        // Load tilemap information
        this.load.image("tilemap_tiles", "tilemap_packed.png");                         // Packed tilemap
        this.load.tilemapTiledJSON("platformer-level-1", "platformer-level-1.tmj");
        this.load.tilemapTiledJSON("platformer-rising-acid", "platformer-rising-acid.tmj");   // Tilemap in JSON

        // Load the tilemap as a spritesheet
        this.load.spritesheet("tilemap_sheet", "tilemap_packed.png", {
            frameWidth: 18,
            frameHeight: 18
        });

        // The multiatlas was created using TexturePacker and the Kenny
        // Particle Pack asset pack.
        this.load.multiatlas("kenny-particles", "kenny-particles.json");
        
        this.load.bitmapFont('CossetteTexte', "CossetteTexte-Bitmap_0.png", "CossetteTexte-Bitmap.fnt");

        this.load.image("bg", "bg.png");
        this.load.image("end", "endscreen.png");

        this.load.audio("jumpSound", "jumpsound.wav");
        this.load.audio("flySound", "flyingsound.wav");
        this.load.audio("chestSound", "chestcollectsound.wav");
        this.load.audio("loseSound", "losesound.wav");
        this.load.audio("winSound", "winsound.wav");

    }

    create() {
        this.anims.create({
            key: 'walk',
            frames: this.anims.generateFrameNames('platformer_characters', {
                prefix: "tile_",
                start: 24,
                end: 26,
                suffix: ".png",
                zeroPad: 4
            }),
            frameRate: 15,
            repeat: -1
        });

        this.anims.create({
            key: 'idle',
            defaultTextureKey: "platformer_characters",
            frames: [
                { frame: "tile_0025.png" }
            ],
            repeat: -1
        });

        this.anims.create({
            key: 'jump',
            defaultTextureKey: "platformer_characters",
            frames: [
                { frame: "tile_0024.png" }
            ],
        });

         // ...and pass to the next Scene
         this.scene.start("toxictilesScene");
    }

    // Never get here since a new scene is started in create()
    update() {
    }
}