const SPRITE_SIZE = 32;
const FADE_SPEED = 0.028; // ~0.6s at 60fps

/**
 * Pre-renders a soft radial-gradient snowflake sprite once
 * to avoid per-frame gradient allocations.
 */
function createSnowflakeSprite() {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const sCtx = sprite.getContext('2d');
  const half = SPRITE_SIZE / 2;

  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  sCtx.fillStyle = grad;
  sCtx.beginPath();
  sCtx.arc(half, half, half, 0, Math.PI * 2);
  sCtx.fill();

  return sprite;
}

class Snowflake {
  constructor(width, height, initial = false) {
    this.reset(width, height, initial);
  }

  reset(width, height, initial = false) {
    this.depth = Math.random() * 0.85 + 0.15;
    this.x = Math.random() * width;
    this.y = initial ? Math.random() * height : -15;

    this.radius = this.depth * 2.8 + 0.8;
    this.speedY = this.depth * 1.15 + 0.35;
    this.driftAmp = this.depth * 0.65 + 0.2;
    this.driftFreq = Math.random() * 0.015 + 0.005;
    this.phase = Math.random() * Math.PI * 2;
    this.opacity = Math.min(0.92, this.depth * 0.78 + 0.15);
  }

  update(time, width, height) {
    this.y += this.speedY;
    this.x += Math.sin(time * this.driftFreq + this.phase) * this.driftAmp + 0.12 * this.depth;

    if (this.y > height + 12) {
      this.reset(width, height, false);
    }
    if (this.x > width + 15) {
      this.x = -15;
    } else if (this.x < -15) {
      this.x = width + 15;
    }
  }
}

/**
 * Multi-layer soft Canvas snowfall with smooth fade-in / fade-out.
 */
export class Snowfall {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprite = createSnowflakeSprite();
    this.width = 0;
    this.height = 0;
    this.enabled = true;
    this.masterAlpha = 1;
    this.snowflakes = [];
    this.frameTime = 0;
    this.rafId = null;

    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);
  }

  getTargetCount() {
    return Math.min(180, Math.floor((this.width * this.height) / 8500));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  populate(initial = true) {
    const targetCount = this.getTargetCount();
    if (initial) {
      this.snowflakes = Array.from(
        { length: targetCount },
        () => new Snowflake(this.width, this.height, true),
      );
      return;
    }

    if (this.snowflakes.length < targetCount) {
      const toAdd = targetCount - this.snowflakes.length;
      for (let i = 0; i < toAdd; i++) {
        this.snowflakes.push(new Snowflake(this.width, this.height, true));
      }
    } else if (this.snowflakes.length > targetCount) {
      this.snowflakes.length = targetCount;
    }
  }

  handleResize() {
    this.resize();
    this.populate(false);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled && this.rafId === null) {
      if (this.masterAlpha <= 0.001) {
        this.populate(true);
      }
      this.animate();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  animate() {
    if (this.enabled && this.masterAlpha < 1) {
      this.masterAlpha = Math.min(1, this.masterAlpha + FADE_SPEED);
    } else if (!this.enabled && this.masterAlpha > 0) {
      this.masterAlpha = Math.max(0, this.masterAlpha - FADE_SPEED);
    }

    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.masterAlpha <= 0.001 && !this.enabled) {
      this.masterAlpha = 0;
      this.rafId = null;
      return;
    }

    this.frameTime += 1;
    for (let i = 0; i < this.snowflakes.length; i++) {
      const flake = this.snowflakes[i];
      flake.update(this.frameTime, this.width, this.height);
      const size = flake.radius * 2;
      this.ctx.globalAlpha = flake.opacity * this.masterAlpha;
      this.ctx.drawImage(this.sprite, flake.x - flake.radius, flake.y - flake.radius, size, size);
    }

    this.ctx.globalAlpha = 1;
    this.rafId = requestAnimationFrame(this.animate);
  }

  start() {
    this.resize();
    this.populate(true);
    window.addEventListener('resize', this.handleResize);
    this.animate();
  }

  destroy() {
    window.removeEventListener('resize', this.handleResize);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
