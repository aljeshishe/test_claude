export const GameState = {
    score:      0,
    highScore:  0,
    level:      1,
    wave:       1,
    lives:      3,
    levelScore: 0,
    playerHp:   100,
    playerMaxHp: 100,

    reset() {
        this.score      = 0;
        this.level      = 1;
        this.wave       = 1;
        this.lives      = 3;
        this.levelScore = 0;
        this.playerHp   = this.playerMaxHp;
    },

    addScore(points) {
        const multiplier = this._getMultiplier();
        const earned = Math.round(points * multiplier);
        this.score      += earned;
        this.levelScore += earned;
        return earned;
    },

    _getMultiplier() {
        // 1x at wave 1, +0.25 per wave
        return 1 + (this.wave - 1) * 0.25;
    },

    advanceWave() {
        this.wave++;
    },

    advanceLevel() {
        this.level++;
        this.wave       = 1;
        this.levelScore = 0;
    },

    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            try {
                localStorage.setItem('sector_breach_hs', String(this.highScore));
            } catch(e) {}
        }
    },

    loadHighScore() {
        try {
            this.highScore = parseInt(localStorage.getItem('sector_breach_hs') || '0', 10);
        } catch(e) {
            this.highScore = 0;
        }
    }
};
