/**
 * Initializes a lightweight, self-pausing pointer parallax effect
 * using CSS custom properties (--px, --py) on the target element.
 * @param {HTMLElement} targetEl
 */
export function initParallax(targetEl = document.documentElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  function step() {
    const dx = targetX - currentX;
    const dy = targetY - currentY;

    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
      currentX = targetX;
      currentY = targetY;
      targetEl.style.setProperty('--px', currentX.toFixed(4));
      targetEl.style.setProperty('--py', currentY.toFixed(4));
      rafId = null;
      return;
    }

    currentX += dx * 0.08;
    currentY += dy * 0.08;
    targetEl.style.setProperty('--px', currentX.toFixed(4));
    targetEl.style.setProperty('--py', currentY.toFixed(4));
    rafId = requestAnimationFrame(step);
  }

  function wake() {
    if (rafId === null) {
      rafId = requestAnimationFrame(step);
    }
  }

  function handlePointerMove(e) {
    if (e.pointerType === 'touch') {
      return;
    }
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    targetX = (e.clientX / w - 0.5) * 2;
    targetY = (e.clientY / h - 0.5) * 2;
    wake();
  }

  function handlePointerLeave() {
    targetX = 0;
    targetY = 0;
    wake();
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('mouseleave', handlePointerLeave);

  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('mouseleave', handlePointerLeave);
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  };
}
