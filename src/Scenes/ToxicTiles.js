class ToxicTiles extends Phaser.Scene {
    constructor() {
        super("toxictilesScene");
    }

    init() {
        // variables and settings
        this.ACCELERATION = 300;
        this.DRAG = 1600;    // DRAG < ACCELERATION = icy slide
        this.physics.world.gravity.y = 1500;
        this.JUMP_VELOCITY = -500;
        this.PARTICLE_VELOCITY = 50;
        this.SCALE = 2.0;

        this.JPU_TIMER = 0;
        this.SPU_TIMER = 0;
        this.ANIM_TIMER = 0;

        this.ACID_SPEED = 2;
        this.ACID_ACCELERATION = 0.1;
        this.ACID_JERK = 0.003;
    }

    preload() {
        this.load.scenePlugin('AnimatedTiles', './lib/AnimatedTiles.js', 'animatedTiles', 'animatedTiles');
    }      

    create() {

        this.physics.world.TILE_BIAS = 36;

        this.bg = this.add.image(game.config.width/2 + 216, game.config.height/2 - 90, "bg");

        // Create a new tilemap game object which uses 18x18 pixel tiles, and is
        // 105 tiles wide and 40 tiles tall.
        this.map = this.add.tilemap("platformer-level-1", 18, 18, 105, 40);
        this.acidMap = this.add.tilemap("platformer-rising-acid", 18, 18, 105, 40);

        this.tileset = this.map.addTilesetImage("tilemap_packed", "tilemap_tiles");
        this.acidTileset = this.acidMap.addTilesetImage("tilemap_packed", "tilemap_tiles")

        this.backgroundLayer = this.map.createLayer("Background", this.tileset, 0, 0);
        this.groundLayer = this.map.createLayer("Ground-n-Platforms", this.tileset, 0, 0);
        this.acidLayer = this.map.createLayer("Acid", this.tileset, 0, 0);
        this.soLayer = this.map.createLayer("StaticObjects", this.tileset, 0, 0);

        this.groundLayer.setCollisionByProperty({
            collides: true
        });

        this.chests = this.map.createFromObjects("Objects", {
            name: "chest",
            key: "tilemap_sheet",
            frame: 61
        });

        this.spawn = this.map.createFromObjects("Objects", {
            name: "spawn",
            key: "tilemap_sheet",
            frame: 74
        });

        this.end = this.map.createFromObjects("Objects", {
            name: "end",
            key: "tilemap_sheet",
            frame: 74
        });

        this.jumpboosts = this.map.createFromObjects("Objects", {
            name: "jumpboost",
            key: "tilemap_sheet",
            frame: 65
        });

        this.speedboosts = this.map.createFromObjects("Objects", {
            name: "speedboost",
            key: "tilemap_sheet",
            frame: 64
        });
        

        this.physics.world.enable(this.chests, Phaser.Physics.Arcade.STATIC_BODY);
        this.physics.world.enable(this.jumpboosts, Phaser.Physics.Arcade.STATIC_BODY);
        this.physics.world.enable(this.speedboosts, Phaser.Physics.Arcade.STATIC_BODY);
        this.physics.world.enable(this.end, Phaser.Physics.Arcade.STATIC_BODY);


        this.chestGroup = this.add.group(this.chests);
        this.jumpboostGroup = this.add.group(this.jumpboosts);
        this.speedboostGroup = this.add.group(this.speedboosts);
        this.endGroup = this.add.group(this.end);

        obj.vfx.chestVFX = this.add.particles(0, 0, "kenny-particles", {
                frame: ["star_06.png", "star_07.png"],
                color: [0xecf542, 0xf5d442, 0xf5ad42],
                x: {min: -5, max: 5},
                y: {min: -5, max: 5},
                speedX: {min: -100, max: 100},
                speedY: {min: -100, max: 100},
                gravityX: 0,
                gravityY: 200,
                scale: {start: 0.05, end: 0.01},
                alpha: {start: 1, end: 0.2},
                duration: 250,
                lifespan: 250,
                frequency: 10,
                quantity: 1,
        });
        obj.vfx.chestVFX.stop();

        obj.sfx.jumpSound = this.sound.add("jumpSound", {volume: 0.6, loop: false});
        obj.sfx.flySound = this.sound.add("flySound", {volume: 0.4, loop: false});
        obj.sfx.chestSound = this.sound.add("chestSound", {volume: 0.7, loop: false});
        obj.sfx.loseSound = this.sound.add("loseSound", {volume: 0.75, loop: false});

        // set up player avatar
        obj.sprite.player = this.physics.add.sprite(this.spawn[0].x, this.spawn[0].y, "platformer_characters", "tile_0025.png");
        obj.sprite.player.setCollideWorldBounds(true);

        this.physics.world.setBounds(0, 0, game.config.width + 450, game.config.height, true, true, false, true)

        // Enable collision handling
        this.physics.add.collider(obj.sprite.player, this.groundLayer);

        // Handle collision detection
        this.physics.add.overlap(obj.sprite.player, this.chestGroup, (obj1, obj2) => {
            obj2.destroy();
            obj.vfx.chestVFX.start();
            obj.vfx.chestVFX.x = obj1.x;
            obj.vfx.chestVFX.y = obj1.y;

            this.collectedChests += 1;
            obj.text.chestsText.setText("CHESTS : " + this.collectedChests);
            obj.sfx.chestSound.play();
        });        

        this.physics.add.overlap(obj.sprite.player, this.jumpboostGroup, (obj1, obj2) => {
            obj2.destroy();
            this.JPU_TIMER += 5;
            this.JUMP_VELOCITY -= 500;
            obj.sfx.chestSound.play();
        });

        this.physics.add.overlap(obj.sprite.player, this.speedboostGroup, (obj1, obj2) => {
            obj2.destroy();
            this.SPU_TIMER += 5;
            this.ACCELERATION += 200;
            obj.sfx.chestSound.play();
        });

        this.physics.add.overlap(obj.sprite.player, this.endGroup, (obj1, obj2) => {
            if (this.chestGroup.countActive() == 0) {
                obj.sfx.flySound.stop();
                this.scene.start("endScene");
                this.scene.stop("toxictilesScene");
            }
        });

        cursors = this.input.keyboard.createCursorKeys();

        this.rKey = this.input.keyboard.addKey('R');
        this.bKey = this.input.keyboard.addKey('B');

        this.physics.world.drawDebug = false;

        this.input.keyboard.on('keydown-D', () => {
            this.physics.world.drawDebug = this.physics.world.drawDebug ? false : true
            this.physics.world.debugGraphic.clear()
        }, this);

        obj.vfx.walking = this.add.particles(0, 0, "kenny-particles", {
            frame: ['smoke_04.png', 'smoke_05.png'],
            random: true,
            scale: {start: 0.01, end: 0.03},
            //maxAliveParticles: 8,
            lifespan: 350,
            gravityY: -400,
            quantity: 1,
            alpha: {start: 1, end: 0.1}, 
        });

        obj.vfx.jumping = this.add.particles(0, 0, "kenny-particles", {
            frame: ['smoke_09.png', 'smoke_10.png'],
            random: true,
            scale: {start: 0.05, end: 0.1},
            //maxAliveParticles: 3,
            lifespan: 500,
            gravityY: -200,
            duration: 50,
            lifespan: 250,
            frequency: 15,
            quantity: 1,
            alpha: {start: 1, end: 0.1}, 
        });

        obj.vfx.walking.stop();    
        obj.vfx.jumping.stop();    

        // total chests camera display stuff

        this.risingAcidLayer = this.acidMap.createLayer("Acid", this.acidTileset, 0, 725);

        obj.text.chestsText = this.add.bitmapText(25,25, "CossetteTexte", "CHESTS: 0");
        obj.text.chestsText.setFontSize(64);
        this.collectedChests = 0;

        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.startFollow(obj.sprite.player, true, 0.25, 0.25);
        this.cameras.main.setDeadzone(200, 200);
        this.cameras.main.setZoom(this.SCALE);
        this.cameras.main.ignore(obj.text.chestsText);

        this.cameras.UICam = this.cameras.add(0, 0, 800, 600)
        this.cameras.UICam.ignore([this.bg, this.backgroundLayer, this.acidLayer, this.chestGroup, this.jumpboosts,
            this.speedboosts, this.spawn, this.groundLayer, this.soLayer, this.end, obj.sprite.player, obj.vfx.chestVFX,
            obj.vfx.walking, obj.vfx.jumping, this.risingAcidLayer]
        );

        this.animatedTiles.init(this.map);
        this.animatedTiles.init(this.acidMap);
    }

    update(t, delta) {

        let dt = delta/1000

        this.risingAcidLayer.y -= this.ACID_SPEED * dt;
        this.ACID_SPEED += this.ACID_ACCELERATION * dt;
        this.ACID_ACCELERATION += this.ACID_JERK * dt;

        if (this.JPU_TIMER > 0) {
            this.JPU_TIMER -= dt;
            console.log(this.JPU_TIMER);
            if (this.JPU_TIMER <= 0) {
                this.JUMP_VELOCITY += 500;
            }
        }

        if (this.SPU_TIMER > 0) {
            this.SPU_TIMER -= dt;
            console.log(this.SPU_TIMER);
            if (this.SPU_TIMER <= 0) {
                this.ACCELERATION -= 200;
            }
        }

        if(cursors.left.isDown) {
            if (obj.sprite.player.body.velocity.x > 0) {
                obj.sprite.player.body.velocity.x = 0;
            }

            obj.sprite.player.setAccelerationX(-this.ACCELERATION);
            obj.sprite.player.resetFlip();
            obj.sprite.player.anims.play('walk', true);
            obj.vfx.walking.startFollow(obj.sprite.player, obj.sprite.player.displayWidth/2-10, obj.sprite.player.displayHeight/2-5, false);

            obj.vfx.walking.setParticleSpeed(this.PARTICLE_VELOCITY, 0);

            if (obj.sprite.player.body.blocked.down) {

                obj.vfx.walking.start();

            }    

            if (obj.sfx.flySound != null && !obj.sfx.flySound.isPlaying) {
                obj.sfx.flySound.play();
            }
        
        } else if(cursors.right.isDown) {
            if (obj.sprite.player.body.velocity.x < 0) {
                obj.sprite.player.body.velocity.x = 0;
            }
            obj.sprite.player.setAccelerationX(this.ACCELERATION);
            obj.sprite.player.setFlip(true, false);
            obj.sprite.player.anims.play('walk', true);
            obj.vfx.walking.startFollow(obj.sprite.player, obj.sprite.player.displayWidth/2-10, obj.sprite.player.displayHeight/2-5, false);

            obj.vfx.walking.setParticleSpeed(this.PARTICLE_VELOCITY, 0);

            if (obj.sprite.player.body.blocked.down) {

                obj.vfx.walking.start();

            }

            if (obj.sfx.flySound != null && !obj.sfx.flySound.isPlaying) {
                obj.sfx.flySound.play();
            }

        } else {
            obj.sprite.player.setAccelerationX(0);
            obj.sprite.player.setDragX(this.DRAG);
            obj.sprite.player.anims.play('idle');
            obj.vfx.walking.stop();
            if (obj.sfx.flySound != null && obj.sfx.flySound.isPlaying) {
                obj.sfx.flySound.stop();
            }
        }

        if(!obj.sprite.player.body.blocked.down) {
            obj.sprite.player.anims.play('jump');
            obj.vfx.walking.stop();
        }
        if(obj.sprite.player.body.blocked.down && Phaser.Input.Keyboard.JustDown(cursors.up)) {
            obj.sprite.player.body.setVelocityY(this.JUMP_VELOCITY);
            obj.vfx.jumping.x = obj.sprite.player.x;
            obj.vfx.jumping.y = obj.sprite.player.y;
            obj.vfx.jumping.start();

            obj.sfx.jumpSound.play();

        }

        if(Phaser.Input.Keyboard.JustDown(this.rKey)) {
            obj.sfx.flySound.stop();
            this.scene.restart();
        }

        if (Phaser.Input.Keyboard.JustDown(this.bKey)) {
            this.chestGroup.clear()
            obj.sprite.player.x = this.end[0].x - 36;
            obj.sprite.player.y = this.end[0].y;
        }

        if (this.risingAcidLayer.y - 9 <= obj.sprite.player.y) {
            obj.sfx.loseSound.play();
            obj.sfx.flySound.stop();
            this.scene.restart();
        }
    }
}