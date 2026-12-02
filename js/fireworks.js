/**
 * Represents a single spark particle in a small firework burst.
 */
class Spark {
    constructor(x, y, vx, vy, color, life, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.age = 0;
        this.life = life;
        this.size = size;
    }

    /**
     * Updates spark position, gravity, and lifetime.
     *
     * @param {number} dt - Delta time in seconds since the previous frame.
     */
    update(dt) {
        this.age += dt;
        const gravity = 85;
        const drag = 0.985;

        this.vx *= drag;
        this.vy = this.vy * drag + gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    /**
     * Draws the spark onto the main 2D canvas context.
     *
     * @param {CanvasRenderingContext2D} ctx - Target 2D rendering context.
     */
    draw(ctx) {
        const progress = this.age / this.life;
        if (progress >= 1) return;

        const alpha = Math.max(0, 1 - progress);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

/**
 * Manages small, lightweight firework bursts triggered on click or tap.
 */
export class FireworksSystem {
    constructor() {
        this.sparks = [];
        this.palettes = [
            ["#ffffff", "#eef4ff", "#fff1a8"],
            ["#ffd6a5", "#fdffb6", "#ffffff"],
            ["#caffbf", "#9bf6ff", "#ffffff"],
            ["#bdb2ff", "#ffc6ff", "#ffffff"]
        ];
    }

    /**
     * Spawns a small firework burst at the given logical canvas coordinates.
     *
     * @param {number} x - Burst origin X in logical pixels.
     * @param {number} y - Burst origin Y in logical pixels.
     */
    spawnBurst(x, y) {
        const sparkCount = 24;
        const palette = this.palettes[Math.floor(Math.random() * this.palettes.length)];

        for (let i = 0; i < sparkCount; i++) {
            const angle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
            const speed = 35 + Math.random() * 85;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 15;
            const color = palette[i % palette.length];
            const life = 0.65 + Math.random() * 0.45;
            const size = 1.6 + Math.random() * 1.6;

            this.sparks.push(new Spark(x, y, vx, vy, color, life, size));
        }
    }

    /**
     * Updates all active sparks and removes expired ones.
     *
     * @param {number} dt - Delta time in seconds since the previous frame.
     */
    update(dt) {
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const spark = this.sparks[i];
            spark.update(dt);
            if (spark.age >= spark.life) {
                this.sparks.splice(i, 1);
            }
        }
    }

    /**
     * Renders all active firework sparks.
     *
     * @param {CanvasRenderingContext2D} ctx - Target 2D rendering context.
     */
    draw(ctx) {
        for (const spark of this.sparks) {
            spark.draw(ctx);
        }
    }
}