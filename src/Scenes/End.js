class End extends Phaser.Scene {
    constructor() {
        super("endScene");
    }

    create() {
        this.endGameImage = this.add.image(400, 300, "end");

        this.rKey = this.input.keyboard.addKey('R');

        obj.sfx.winSound = this.sound.add("winSound", {volume: 0.75, loop: false});

        obj.sfx.winSound.play();
    }

    update() {
        if(Phaser.Input.Keyboard.JustDown(this.rKey)) {
            this.scene.start("toxictilesScene");
            this.scene.stop("endScene");
        }
    }


}