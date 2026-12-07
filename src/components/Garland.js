const WIRE_WIDTH = 1200;
const WIRE_HEIGHT = 72;

// Three gentle quadratic Bezier swags across the top
const SWAGS = [
  { p0: [0, 6], p1: [200, 54], p2: [400, 10] },
  { p0: [400, 10], p1: [600, 54], p2: [800, 10] },
  { p0: [800, 10], p1: [1000, 54], p2: [1200, 6] },
];

const BULBS_PER_SWAG = 6;

function evalQuadBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
    y: mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
  };
}

function buildBulbsMarkup() {
  const items = [];
  let index = 0;

  for (const swag of SWAGS) {
    for (let i = 1; i <= BULBS_PER_SWAG; i++) {
      const t = i / (BULBS_PER_SWAG + 1);
      const { x, y } = evalQuadBezier(swag.p0, swag.p1, swag.p2, t);
      const leftPct = ((x / WIRE_WIDTH) * 100).toFixed(3);
      const topPx = y.toFixed(1);
      const variant = index % 2 === 0 ? 'warm' : 'ice';
      const duration = (2.6 + (index % 4) * 0.55).toFixed(2);
      const delay = ((index * 0.43) % 3.0).toFixed(2);

      items.push(`
        <div
          class="garland-bulb"
          style="left: ${leftPct}%; top: ${topPx}px;"
        >
          <span class="garland-cap"></span>
          <span
            class="garland-orb garland-orb--${variant}"
            style="--twinkle-duration: ${duration}s; --twinkle-delay: ${delay}s;"
          ></span>
        </div>
      `);
      index += 1;
    }
  }

  return items.join('');
}

/**
 * Mounts a minimalistic New Year garland along the top edge of the viewport.
 * @param {HTMLElement} container
 */
export function mountGarland(container) {
  const pathData = SWAGS.map(
    (s, idx) =>
      `${idx === 0 ? `M ${s.p0[0]} ${s.p0[1]} ` : ''}Q ${s.p1[0]} ${s.p1[1]}, ${s.p2[0]} ${s.p2[1]}`,
  ).join(' ');

  container.insertAdjacentHTML(
    'afterbegin',
    `
    <div class="garland" aria-hidden="true">
      <svg
        class="garland-wire"
        viewBox="0 0 ${WIRE_WIDTH} ${WIRE_HEIGHT}"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="${pathData}"
          stroke="rgba(255, 255, 255, 0.22)"
          stroke-width="1.25"
          stroke-linecap="round"
        />
      </svg>
      ${buildBulbsMarkup()}
    </div>
    `,
  );
}
