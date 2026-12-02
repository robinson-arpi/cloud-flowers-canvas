import { createFloretSprite, SPRITE_SIZE } from "./floretSprite.js";
import { buildSceneData } from "./branchBuilder.js";
import { FireworksSystem } from "./fireworks.js";

const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");

// Pre-render the floret sprite once at startup
const floretSprite = createFloretSprite();
const fireworks = new FireworksSystem();

let width = 0;
let height = 0;
let scene = { branches: [], stars: [], fireflies: [] };
let startTime = null;
let lastTimestamp = null;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function handleResize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  scene = buildSceneData(width, height);
}

function handlePointerDown(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  fireworks.spawnBurst(x, y);
}

function drawStars(elapsed) {
  for (const star of scene.stars) {
    const twinkle = 0.5 + 0.5 * Math.sin(elapsed * 1.8 + star.phase);
    const alpha = 0.25 + 0.55 * twinkle;

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBranch(branch, elapsed) {
  ctx.save();

  const swayAngle = Math.sin(elapsed * 1.1 + branch.swayOffset) * 0.028;
  ctx.translate(branch.rootX, branch.rootY);
  ctx.rotate(swayAngle);
  ctx.translate(-branch.rootX, -branch.rootY);

  ctx.lineCap = "round";
  for (const seg of branch.segments) {
    const progress = clamp((elapsed - seg.delay) / 0.65, 0, 1);
    if (progress <= 0) continue;

    const eased = easeOutCubic(progress);
    const curX = seg.x1 + (seg.x2 - seg.x1) * eased;
    const curY = seg.y1 + (seg.y2 - seg.y1) * eased;
    const curCpx = seg.x1 + (seg.cpx - seg.x1) * eased;
    const curCpy = seg.y1 + (seg.cpy - seg.y1) * eased;

    ctx.strokeStyle = seg.depth < 2 ? "#2d6a4f" : "#52b788";
    ctx.lineWidth = seg.width;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.quadraticCurveTo(curCpx, curCpy, curX, curY);
    ctx.stroke();
  }

  for (const leaf of branch.leaves) {
    const progress = clamp((elapsed - leaf.delay) / 0.45, 0, 1);
    if (progress <= 0) continue;

    const scale = easeOutCubic(progress);
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#40916c";
    ctx.beginPath();
    ctx.ellipse(leaf.size * 0.5, 0, leaf.size * 0.5, leaf.size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const floret of branch.florets) {
    const progress = clamp((elapsed - floret.delay) / 0.5, 0, 1);
    if (progress <= 0) continue;

    const bloomScale = easeOutCubic(progress);
    const breatheScale = 1 + Math.sin(elapsed * 2.2 + floret.phase) * 0.05;
    const drawSize = SPRITE_SIZE * floret.scale * bloomScale * breatheScale;

    ctx.drawImage(
      floretSprite,
      floret.x - drawSize / 2,
      floret.y - drawSize / 2,
      drawSize,
      drawSize
    );
  }

  ctx.restore();
}

function drawFireflies(elapsed) {
  for (const firefly of scene.fireflies) {
    firefly.y -= firefly.speedY;
    const horizontalOffset = Math.sin(elapsed * 1.5 + firefly.drift) * 18;

    if (firefly.y < height * 0.1) {
      firefly.y = height * 0.8;
    }

    const alpha = clamp(0.25 + 0.5 * Math.sin(elapsed * 2 + firefly.drift), 0, 1);
    ctx.fillStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(firefly.x + horizontalOffset, firefly.y, firefly.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function animate(timestamp) {
  if (startTime === null) {
    startTime = timestamp;
    lastTimestamp = timestamp;
  }

  const elapsed = (timestamp - startTime) / 1000;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;

  fireworks.update(dt);

  ctx.clearRect(0, 0, width, height);

  drawStars(elapsed);

  for (const branch of scene.branches) {
    drawBranch(branch, elapsed);
  }

  drawFireflies(elapsed);
  fireworks.draw(ctx);

  requestAnimationFrame(animate);
}

canvas.addEventListener("pointerdown", handlePointerDown);
window.addEventListener("resize", handleResize);
handleResize();
requestAnimationFrame(animate);