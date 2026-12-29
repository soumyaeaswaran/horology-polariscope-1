"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const world = { width: canvas.width, height: canvas.height };
const keys = new Set();
const player = {
  x: world.width / 2,
  y: world.height / 2 + 70,
  width: 26,
  height: 34,
  vx: 0,
  vy: 0,
  acceleration: 1700,
  friction: 1900,
  maxSpeed: 220,
  jumpSpeed: 520,
  gravity: 1450,
  grounded: false,
  facing: 1,
  walkPhase: 0
};

const platforms = [
  { x: 0, y: 492, width: world.width, height: 48 },
  { x: 285, y: 382, width: 390, height: 18 },
  { x: 92, y: 322, width: 150, height: 16 },
  { x: 718, y: 322, width: 150, height: 16 }
];

const polarizers = [
  { x: 340, y: 235, radius: 43, angle: .18, selected: true, target: 0 },
  { x: 620, y: 235, radius: 43, angle: 2.82, selected: false, target: Math.PI / 2 }
];

let draggingFilter = null;
let pointer = { x: 0, y: 0 };
let alignmentHold = 0;
let levelComplete = false;
let score = 0;
const completionOverlay = document.getElementById("completion");
const continueButton = document.getElementById("continue-button");

const gears = [
  { x: 175, y: 150, r: 92, teeth: 16, speed: .18, color: "#b98734" },
  { x: 785, y: 135, r: 76, teeth: 14, speed: -.24, color: "#d1a04a" },
  { x: 120, y: 430, r: 68, teeth: 12, speed: -.31, color: "#8f6429" },
  { x: 850, y: 425, r: 96, teeth: 18, speed: .14, color: "#ad7c2f" },
  { x: 480, y: 95, r: 48, teeth: 10, speed: -.42, color: "#d8ad5f" }
];

const particles = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 83 + 37) % world.width,
  y: (i * 47 + 19) % world.height,
  r: 1 + (i % 3) * .45,
  drift: .15 + (i % 5) * .04
}));

let lastTime = performance.now();

window.addEventListener("keydown", event => {
  const key = event.key.toLower();
  if (["arrowleft", "arrowright", "arrowup", "w", "a", "d", " ", "q", "e", "1", "2"].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
  if (!event.repeat && ["arrowup", "w", " "].includes(key) && player.grounded) {
    player.vy = -player.jumpSpeed;
    player.grounded = false;
  }
  if (!event.repeat && (key === "1" || key === "2")) selectFilter(Number(key) - 1);
});

window.addEventListener("keyup", event => keys.delete(event.key.toLower()));
window.addEventListener("blur", () => keys.clear());

continueButton.addEventListener("click", () => {
  completionOverlay.hidden = true;
  levelComplete = false;
  alignmentHold = 0;
  score = 0;
  polarizers[0].angle = .18;
  polarizers[1].angle = 2.82;
  polarizers[0].selected = true;
  polarizers[1].selected = false;
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}

function selectFilter(index) {
  polarizers.forEach((filter, i) => { filter.selected = i === index; });
}

canvas.addEventListener("pointerdown", event => {
  pointer = canvasPoint(event);
  const filter = polarizers.find(item => Math.hypot(pointer.x - item.x, pointer.y - item.y) <= item.radius + 12);
  if (filter) {
    draggingFilter = filter;
    selectFilter(polarizers.indexOf(filter));
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", event => {
  if (!draggingFilter) return;
  pointer = canvasPoint(event);
  draggingFilter.angle = Math.atan2(pointer.y - draggingFilter.y, pointer.x - draggingFilter.x);
});

canvas.addEventListener("pointerup", event => {
  draggingFilter = null;
  canvas.releasePointerCapture(event.pointerId);
});

canvas.addEventListener("pointercancel", () => { draggingFilter = null; });

function drawGear(gear, time) {
  const angle = time * gear.speed;
  ctx.save();
  ctx.translate(gear.x, gear.y);
  ctx.rotate(angle);

  ctx.shadowBlur = 18;
  ctx.shadowColor = "rgba(226, 169, 72, .28)";
  ctx.fillStyle = gear.color;
  ctx.strokeStyle = "#f2ca78";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < gear.teeth * 2; i++) {
    const a = (i / (gear.teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? gear.r : gear.r * .84;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#17130f";
  ctx.beginPath();
  ctx.arc(0, 0, gear.r * .58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#6f5225";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i * Math.PI / 3) * gear.r * .53, Math.sin(i * Math.PI / 3) * gear.r * .53);
    ctx.stroke();
  }

  ctx.fillStyle = "#e0b75f";
  ctx.beginPath();
  ctx.arc(0, 0, gear.r * .15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground(time) {
  const gradient = ctx.createRadialGradient(480, 270, 20, 480, 270, 560);
  gradient.addColorStop(0, "#30281f");
  gradient.addColorStop(.38, "#151416");
  gradient.addColorStop(1, "#040608");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, world.width, world.height);

  ctx.strokeStyle = "rgba(210, 167, 90, .12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    const y = 35 + i * 22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(world.width, y + Math.sin(i + time * .0002) * 3);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(229, 187, 105, .22)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(480, 270, 232, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(480, 270, 219, 0, Math.PI * 2);
  ctx.stroke();

  gears.forEach(gear => drawGear(gear, time));

  particles.forEach(p => {
    const y = (p.y + time * p.drift * .01) % world.height;
    ctx.fillStyle = "rgba(245, 205, 124, .28)";
    ctx.beginPath();
    ctx.arc(p.x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlatforms() {
  platforms.forEach(platform => {
    ctx.fillStyle = "#241b14";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.strokeStyle = "#d2a357";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(platform.x, platform.y + 1);
    ctx.lineTo(platform.x + platform.width, platform.y + 1);
    ctx.stroke();
  });
}

function normalizedAngle(angle) {
  return ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

function filterAlignment() {
  const difference = Math.abs(normalizedAngle(polarizers[0].angle) - normalizedAngle(polarizers[1].angle));
  const shortest = Math.min(difference, Math.PI * 2 - difference);
  return Math.abs(shortest - Math.PI / 2);
}

function getAlignmentStrength() {
  return Math.max(0, 1 - filterAlignment() / .16);
}

function drawStressLines(time) {
  const strength = getAlignmentStrength();
  if (strength <= 0) return;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineWidth = 1.5 + strength * 2;
  ctx.shadowBlur = 18;
  ctx.shadowColor = "#72eaff";
  for (let i = -7; i <= 7; i++) {
    ctx.strokeStyle = `rgba(${80 + i * 3}, ${220 + i * 2}, 255, ${.12 + strength * .42})`;
    ctx.beginPath();
    ctx.moveTo(390, 235 + i * 8);
    ctx.bezierCurveTo(445, 175 + i * 11, 515, 295 - i * 9, 570, 235 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLevelHud() {
  const strength = getAlignmentStrength();
  const progress = Math.min(100, Math.round(strength * 100));
  ctx.save();
  ctx.fillStyle = "rgba(5, 8, 12, .82)";
  ctx.strokeStyle = "rgba(210, 167, 90, .65)";
  ctx.lineWidth = 1;
  ctx.fillRect(18, 18, 285, 76);
  ctx.strokeRect(18, 18, 285, 76);

  ctx.fillStyle = "#f1d18a";
  ctx.font = "bold 14px system-ui";
  ctx.textAlign = "left";
  ctx.fillText("LEVEL 1  •  ALIGN THE CROSS-FILTERS", 32, 41);
  ctx.fillStyle = "#76efff";
  ctx.fillText(`ALIGNMENT  ${progress}%`, 32, 62);
  ctx.fillStyle = "#d2a357";
  ctx.fillRect(32, 72, 230, 8);
  ctx.fillStyle = "#76efff";
  ctx.fillRect(32, 72, 230 * progress / 100, 8);

  ctx.fillStyle = "#f1d18a";
  ctx.textAlign = "right";
  ctx.fillText(`SCORE ${score.toString().padStart(5, "0")}`, 942, 41);
  ctx.fillStyle = "#bfb49f";
  ctx.font = "12px system-ui";
  ctx.fillText("Rotate both filters to a 90° cross.", 942, 61);
  ctx.restore();
}

function drawPolarizers(time) {
  drawStressLines(time);
  polarizers.forEach((filter, index) => {
    ctx.save();
    ctx.translate(filter.x, filter.y);

    ctx.fillStyle = "rgba(5, 8, 12, .88)";
    ctx.strokeStyle = filter.selected ? "#76efff" : "#d2a357";
    ctx.lineWidth = filter.selected ? 4 : 2;
    ctx.shadowBlur = filter.selected ? 18 : 8;
    ctx.shadowColor = filter.selected ? "#76efff" : "#d2a357";
    ctx.beginPath();
    ctx.arc(0, 0, filter.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(filter.angle);
    ctx.shadowBlur = 0;
    const cross = ctx.createLinearGradient(-filter.radius, 0, filter.radius, 0);
    cross.addColorStop(0, "rgba(91, 196, 219, .12)");
    cross.addColorStop(.5, "rgba(220, 250, 255, .78)");
    cross.addColorStop(1, "rgba(91, 196, 219, .12)");
    ctx.fillStyle = cross;
    ctx.fillRect(-filter.radius + 7, -4, filter.radius * 2 - 14, 8);
    ctx.strokeStyle = "#f5d49a";
    ctx.beginPath();
    ctx.moveTo(-filter.radius + 10, 0);
    ctx.lineTo(filter.radius - 10, 0);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = filter.selected ? "#76efff" : "#d2a357";
    ctx.font = "bold 14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`FILTER ${index + 1}`, filter.x, filter.y + filter.radius + 20);
  });
}

function overlaps(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

function update(dt) {
  if (levelComplete) return;

  const strength = getAlignmentStrength();
  if (strength > 0) {
    alignmentHold += dt;
    score = Math.min(1000, Math.round(alignmentHold * 300 + strength * 100));
  } else {
    alignmentHold = Math.max(0, alignmentHold - dt * 1.5);
  }
  if (alignmentHold >= 1.2) {
    levelComplete = true;
    score = 1000;
    completionOverlay.hidden = false;
    continueButton.focus();
  }

  const selectedFilter = polarizers.find(item => item.selected);
  if (selectedFilter) {
    const rotateDirection = (keys.has("e") ? 1 : 0) - (keys.has("q") ? 1 : 0);
    selectedFilter.angle += rotateDirection * 1.8 * dt;
  }

  const moveLeft = keys.has("arrowleft") || keys.has("a");
  const moveRight = keys.has("arrowright") || keys.has("d");
  const direction = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

  if (direction !== 0) {
    player.vx += direction * player.acceleration * dt;
    player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));
    player.facing = direction;
  } else {
    const friction = player.friction * dt;
    if (Math.abs(player.vx) <= friction) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * friction;
  }

  player.vy = Math.min(player.vy + player.gravity * dt, 900);
  player.grounded = false;

  player.x += player.vx * dt;
  const horizontalBox = {
    x: player.x - player.width / 2,
    y: player.y - player.height / 2,
    width: player.width,
    height: player.height
  };
  for (const platform of platforms) {
    if (overlaps(horizontalBox, platform)) {
      if (player.vx > 0) player.x = platform.x - player.width / 2;
      else if (player.vx < 0) player.x = platform.x + platform.width + player.width / 2;
      player.vx = 0;
    }
  }
  if (player.x < player.width / 2) {
    player.x = player.width / 2;
    player.vx = 0;
  } else if (player.x > world.width - player.width / 2) {
    player.x = world.width - player.width / 2;
    player.vx = 0;
  }

  const previousY = player.y;
  player.y += player.vy * dt;
  const verticalBox = {
    x: player.x - player.width / 2,
    y: player.y - player.height / 2,
    width: player.width,
    height: player.height
  };
  for (const platform of platforms) {
    if (overlaps(verticalBox, platform)) {
      if (player.vy > 0 && previousY + player.height / 2 <= platform.y) {
        player.y = platform.y - player.height / 2;
        player.vy = 0;
        player.grounded = true;
      } else if (player.vy < 0 && previousY - player.height / 2 >= platform.y + platform.height) {
        player.y = platform.y + platform.height + player.height / 2;
        player.vy = 0;
      }
    }
  }

  if (Math.abs(player.vx) > 5) player.walkPhase += dt * Math.abs(player.vx) * .055;
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.scale(player.facing, 1);

  ctx.fillStyle = "rgba(0, 0, 0, .45)";
  ctx.beginPath();
  ctx.ellipse(0, 17, 21, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(player.walkPhase) * 2;
  ctx.translate(0, bob);
  ctx.fillStyle = "#d0a05a";
  ctx.strokeStyle = "#f1d18a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(12, 2);
  ctx.lineTo(9, 16);
  ctx.lineTo(-9, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e5c89a";
  ctx.beginPath();
  ctx.arc(0, -7, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#241912";
  ctx.beginPath();
  ctx.arc(4, -8, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9b6a2d";
  ctx.fillRect(-13, 3, 26, 5);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, .033);
  lastTime = now;
  update(dt);
  drawBackground(now);
  drawPlatforms();
  drawPolarizers(now);
  drawPlayer();
  drawLevelHud();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
