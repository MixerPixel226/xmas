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

class BurstFlake {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7; // upward-sideways arc
    const speed = 1.2 + Math.random() * 2.6;
    this.vx = Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : 1.15);
    this.vy = Math.sin(angle) * speed * 0.75 + (Math.random() - 0.3) * 1.2;
    this.gravity = 0.065 + Math.random() * 0.035;
    this.radius = 1.4 + Math.random() * 2.3;
    this.opacity = 0.65 + Math.random() * 0.3;
  }

  update() {
    this.vy = Math.min(this.vy + this.gravity, 4.2);
    this.vx *= 0.985;
    this.x += this.vx;
    this.y += this.vy;
    this.opacity -= 0.0045;
  }
}

/**
 * Multi-layer soft Canvas snowfall with smooth fade-in / fade-out,
 * icon landing detection, and shake-off burst particles.
 */
export class Snowfall {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ getLandingRect?: () => DOMRect | null, onFlakeLand?: () => void }} [options]
   */
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprite = createSnowflakeSprite();
    this.width = 0;
    this.height = 0;
    this.enabled = true;
    this.masterAlpha = 1;
    this.snowflakes = [];
    this.burstFlakes = [];
    this.frameTime = 0;
    this.rafId = null;

    this.getLandingRect = options.getLandingRect || null;
    this.onFlakeLand = options.onFlakeLand || null;
    this.onToggle = options.onToggle || null;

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
    if (this.onToggle) {
      this.onToggle(enabled);
    }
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

  /**
   * Spawns a burst of falling snowflakes along the top edge of the given rect.
   * @param {DOMRect} rect
   * @param {number} count
   */
  burstFrom(rect, count = 28) {
    const pad = 10;
    const minX = rect.left + pad;
    const spanX = Math.max(10, rect.width - pad * 2);

    for (let i = 0; i < count; i++) {
      const x = minX + Math.random() * spanX;
      const y = rect.top + (Math.random() - 0.5) * 10;
      this.burstFlakes.push(new BurstFlake(x, y));
    }

    if (this.rafId === null) {
      this.animate();
    }
  }

  animate() {
    if (this.enabled && this.masterAlpha < 1) {
      this.masterAlpha = Math.min(1, this.masterAlpha + FADE_SPEED);
    } else if (!this.enabled && this.masterAlpha > 0) {
      this.masterAlpha = Math.max(0, this.masterAlpha - FADE_SPEED);
    }

    this.ctx.clearRect(0, 0, this.width, this.height);

    const hasMainSnow = this.masterAlpha > 0.001 || this.enabled;
    const hasBurst = this.burstFlakes.length > 0;

    if (!hasMainSnow && !hasBurst) {
      this.masterAlpha = 0;
      this.rafId = null;
      return;
    }

    this.frameTime += 1;

    if (hasMainSnow) {
      const landingRect = this.enabled && this.getLandingRect ? this.getLandingRect() : null;

      for (let i = 0; i < this.snowflakes.length; i++) {
        const flake = this.snowflakes[i];
        flake.update(this.frameTime, this.width, this.height);

        // Check if flake lands on top of the floating icon
        if (
          landingRect &&
          flake.x >= landingRect.left - 4 &&
          flake.x <= landingRect.right + 4 &&
          flake.y >= landingRect.top - 10 &&
          flake.y <= landingRect.top + 12
        ) {
          flake.reset(this.width, this.height, false);
          if (this.onFlakeLand) {
            this.onFlakeLand();
          }
          continue;
        }

        const size = flake.radius * 2;
        this.ctx.globalAlpha = flake.opacity * this.masterAlpha;
        this.ctx.drawImage(this.sprite, flake.x - flake.radius, flake.y - flake.radius, size, size);
      }
    }

    if (hasBurst) {
      for (let i = this.burstFlakes.length - 1; i >= 0; i--) {
        const b = this.burstFlakes[i];
        b.update();
        if (b.opacity <= 0.01 || b.y > this.height + 16) {
          this.burstFlakes.splice(i, 1);
          continue;
        }
        const size = b.radius * 2;
        this.ctx.globalAlpha = b.opacity;
        this.ctx.drawImage(this.sprite, b.x - b.radius, b.y - b.radius, size, size);
      }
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
