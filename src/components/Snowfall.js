const SPRITE_SIZE = 32;
const FADE_SPEED = 0.028; // ~0.6s at 60fps

const CONFETTI_COLORS = [
  '#FFFFFF',
  '#FFD97D',
  '#FFF0C2',
  '#8CD6FF',
  '#4CB4FF',
  '#FF8FA3',
];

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
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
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

class ConfettiPiece {
  constructor(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.gravity = 0.09 + Math.random() * 0.06;
    this.drag = 0.986;
    this.w = 9 + Math.random() * 6;
    this.h = 5 + Math.random() * 4;
    this.rotation = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.16;
    this.tilt = Math.random() * Math.PI * 2;
    this.tiltSpeed = 0.07 + Math.random() * 0.09;
    this.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    this.opacity = 1;
  }

  update(height) {
    this.vx *= this.drag;
    this.vy = Math.min(this.vy * this.drag + this.gravity, 4.2);
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.spin;
    this.tilt += this.tiltSpeed;

    if (this.y > height * 0.85) {
      this.opacity = Math.max(0, this.opacity - 0.02);
    }
  }

  draw(ctx) {
    const scaleY = Math.cos(this.tilt);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.scale(1, scaleY);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.restore();
  }
}

/**
 * Multi-layer soft Canvas snowfall with smooth fade-in / fade-out,
 * icon landing detection, shake-off burst particles, and New Year confetti.
 */
export class Snowfall {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ getLandingRect?: () => DOMRect | null, onFlakeLand?: () => void, onToggle?: (enabled: boolean) => void }} [options]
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
    this.confettiPieces = [];
    this.confettiTimer = null;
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

  /**
   * Launches festive New Year confetti directly on the main canvas.
   */
  launchConfetti() {
    const spawnSideCannon = (fromLeft) => {
      const startX = fromLeft ? this.width * 0.1 : this.width * 0.9;
      const startY = this.height * 0.82;
      const baseAngle = fromLeft ? -Math.PI * 0.35 : -Math.PI * 0.65;

      for (let i = 0; i < 70; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * 0.6;
        const speed = 8 + Math.random() * 9;
        this.confettiPieces.push(
          new ConfettiPiece(
            startX + (Math.random() - 0.5) * 24,
            startY + (Math.random() - 0.5) * 24,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
          ),
        );
      }
    };

    const spawnCenterBurst = (count, originYRatio) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = 5 + Math.random() * 8;
        this.confettiPieces.push(
          new ConfettiPiece(
            this.width * 0.5 + (Math.random() - 0.5) * 120,
            this.height * originYRatio,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
          ),
        );
      }
    };

    spawnCenterBurst(75, 0.52);
    spawnSideCannon(true);
    spawnSideCannon(false);

    clearTimeout(this.confettiTimer);
    this.confettiTimer = setTimeout(() => {
      spawnCenterBurst(65, 0.38);
      if (this.rafId === null) {
        this.animate();
      }
    }, 480);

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
    const hasConfetti = this.confettiPieces.length > 0;

    if (!hasMainSnow && !hasBurst && !hasConfetti) {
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

    if (hasConfetti) {
      for (let i = this.confettiPieces.length - 1; i >= 0; i--) {
        const p = this.confettiPieces[i];
        p.update(this.height);
        if (p.opacity <= 0.01 || p.y > this.height + 30) {
          this.confettiPieces.splice(i, 1);
          continue;
        }
        p.draw(this.ctx);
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
    clearTimeout(this.confettiTimer);
    window.removeEventListener('resize', this.handleResize);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
