/**
 * Recursively builds a branching stem with curved segments, leaves, and cloud floret clusters.
 *
 * @param {number} startX - Base X coordinate in canvas logical pixels.
 * @param {number} startY - Base Y coordinate in canvas logical pixels.
 * @param {number} length - Initial stem length in pixels.
 * @param {number} angle - Initial growth angle in radians (0 points straight up).
 * @param {number} depth - Current recursion depth.
 * @param {number} maxDepth - Maximum branching depth.
 * @param {number} delayOffset - Initial animation delay in seconds.
 * @returns {{
 *   segments: Array<Object>,
 *   florets: Array<Object>,
 *   leaves: Array<Object>,
 *   swayOffset: number,
 *   rootX: number,
 *   rootY: number
 * }}
 */
export function createBranchStructure(startX, startY, length, angle, depth, maxDepth, delayOffset) {
  const segments = [];
  const florets = [];
  const leaves = [];

  /**
   * Recursive helper that grows one stem segment and spawns child branches/florets.
   */
  function grow(x, y, len, ang, d, delay) {
    const endX = x + Math.sin(ang) * len;
    const endY = y - Math.cos(ang) * len;

    // Quadratic Bezier control point for a natural organic curve
    const cpX = x + Math.sin(ang - 0.12) * (len * 0.5);
    const cpY = y - Math.cos(ang - 0.12) * (len * 0.5);

    segments.push({
      x1: x,
      y1: y,
      cpx: cpX,
      cpy: cpY,
      x2: endX,
      y2: endY,
      width: Math.max(1.1, (maxDepth - d + 1) * 1.15),
      depth: d,
      delay
    });

    // Add slender leaves along lower and mid-level branches
    if (d <= 2 && Math.random() > 0.35) {
      const t = 0.45 + Math.random() * 0.35;
      const leafX = x + (endX - x) * t;
      const leafY = y + (endY - y) * t;
      const sideSign = Math.random() > 0.5 ? 1 : -1;

      leaves.push({
        x: leafX,
        y: leafY,
        angle: ang + sideSign * 0.75,
        size: 16 - d * 3,
        delay: delay + 0.25
      });
    }

    // Populate outer twigs with dense clusters of cloud florets
    if (d >= maxDepth - 1) {
      const clusterCount = d === maxDepth ? 5 : 3;
      for (let c = 0; c < clusterCount; c++) {
        const spread = d === maxDepth ? 22 : 14;
        const floretX = endX + (Math.random() - 0.5) * spread * 2;
        const floretY = endY + (Math.random() - 0.5) * spread * 1.6;

        florets.push({
          x: floretX,
          y: floretY,
          scale: 0.32 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          delay: delay + 0.35 + Math.random() * 0.4
        });
      }
    }

    // Spawn child branches until maxDepth is reached
    if (d < maxDepth) {
      const childCount = d === 0 ? 3 : d === 1 ? 3 : 2;
      for (let i = 0; i < childCount; i++) {
        const spreadAngle = d === 0 ? 0.42 : 0.55;
        const normalizedPos = childCount > 1 ? i / (childCount - 1) - 0.5 : 0;
        const angleOffset = normalizedPos * spreadAngle * 2 + (Math.random() - 0.5) * 0.18;

        const spawnRatio = d === 0 ? 0.55 + i * 0.18 : 0.75 + Math.random() * 0.25;
        const branchX = x + (endX - x) * spawnRatio;
        const branchY = y + (endY - y) * spawnRatio;
        const nextLength = len * (0.62 + Math.random() * 0.14);

        grow(branchX, branchY, nextLength, ang + angleOffset, d + 1, delay + 0.22);
      }
    }
  }

  grow(startX, startY, length, angle, depth, delayOffset);

  return {
    segments,
    florets,
    leaves,
    swayOffset: Math.random() * Math.PI * 2,
    rootX: startX,
    rootY: startY
  };
}

/**
 * Generates all scene entities (branches, stars, and fireflies) scaled to viewport size.
 *
 * @param {number} width - Viewport width in logical pixels.
 * @param {number} height - Viewport height in logical pixels.
 * @returns {{
 *   branches: Array<Object>,
 *   stars: Array<Object>,
 *   fireflies: Array<Object>
 * }}
 */
export function buildSceneData(width, height) {
  const branches = [];
  const stars = [];
  const fireflies = [];

  // Background twinkling stars
  const starCount = 60;
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      radius: Math.random() * 1.5 + 0.5,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Drifting warm fireflies around the bouquet
  const fireflyCount = 22;
  const spreadWidth = Math.min(width * 0.7, 500);
  for (let i = 0; i < fireflyCount; i++) {
    fireflies.push({
      x: width * 0.5 + (Math.random() - 0.5) * spreadWidth,
      y: height * (0.25 + Math.random() * 0.55),
      radius: Math.random() * 2 + 1,
      speedY: 0.15 + Math.random() * 0.25,
      drift: Math.random() * Math.PI * 2
    });
  }

  // Main bouquet stems fanned out from the bottom center
  const isMobile = width < 600;
  const baseHeight = Math.min(height * (isMobile ? 0.28 : 0.31), width * 0.38, 225);
  const centerX = width / 2;
  const baseY = height + 10;
  const maxBranchDepth = 4;

  const spreadFactor = isMobile ? 0.65 : 1;
  const stemConfigs = [
    { dx: 0, lenScale: 1.0, angle: 0, delay: 0.0 },
    { dx: -20 * spreadFactor, lenScale: 0.92, angle: -0.2, delay: 0.15 },
    { dx: 20 * spreadFactor, lenScale: 0.92, angle: 0.2, delay: 0.2 },
    { dx: -38 * spreadFactor, lenScale: 0.82, angle: -0.36, delay: 0.3 },
    { dx: 38 * spreadFactor, lenScale: 0.82, angle: 0.36, delay: 0.35 },
    { dx: -54 * spreadFactor, lenScale: 0.7, angle: -0.5, delay: 0.45 },
    { dx: 54 * spreadFactor, lenScale: 0.7, angle: 0.5, delay: 0.5 }
  ];

  for (const config of stemConfigs) {
    branches.push(
      createBranchStructure(
        centerX + config.dx,
        baseY,
        baseHeight * config.lenScale,
        config.angle,
        0,
        maxBranchDepth,
        config.delay
      )
    );
  }

  return { branches, stars, fireflies };
}
