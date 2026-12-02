/**
 * Offscreen sprite size in pixels (before high-DPI scaling on the main canvas).
 * @type {number}
 */
export const SPRITE_SIZE = 48;

/**
 * Creates and pre-renders a single 5-petal cloud floret onto an offscreen canvas.
 * Pre-rendering avoids recreating gradients and shadows on every animation frame,
 * keeping hundreds of florets smooth at 60 FPS.
 *
 * @returns {HTMLCanvasElement} Pre-rendered floret sprite canvas.
 */
export function createFloretSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;

  const ctx = sprite.getContext("2d");
  const centerX = SPRITE_SIZE / 2;
  const centerY = SPRITE_SIZE / 2;

  // 1. Soft outer glow so florets blend softly into the night scene
  const outerGlow = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, 22);
  outerGlow.addColorStop(0, "rgba(255, 255, 255, 0.55)");
  outerGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 22, 0, Math.PI * 2);
  ctx.fill();

  // 2. Five rounded petals arranged radially to form a fluffy floret
  const petalCount = 5;
  const petalOrbitRadius = 6.5;
  const petalRadius = 7.5;

  for (let i = 0; i < petalCount; i++) {
    // Start at the top (-PI / 2) and space petals evenly around the circle
    const angle = (i / petalCount) * Math.PI * 2 - Math.PI / 2;
    const petalX = centerX + Math.cos(angle) * petalOrbitRadius;
    const petalY = centerY + Math.sin(angle) * petalOrbitRadius;

    const petalGradient = ctx.createRadialGradient(
      petalX - 1,
      petalY - 1,
      1,
      petalX,
      petalY,
      petalRadius
    );
    petalGradient.addColorStop(0, "#ffffff");
    petalGradient.addColorStop(0.75, "#eef4ff");
    petalGradient.addColorStop(1, "#cfdcf5");

    ctx.fillStyle = petalGradient;
    ctx.beginPath();
    ctx.arc(petalX, petalY, petalRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Tiny warm center for natural contrast
  ctx.fillStyle = "#fff1a8";
  ctx.beginPath();
  ctx.arc(centerX, centerY, 2.6, 0, Math.PI * 2);
  ctx.fill();

  return sprite;
}
