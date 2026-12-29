"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const world = { width: canvas.width, height: canvas.height };
const keys = new Set();
const player = {
  x: world.width / 2,
  y: world.height / 2 + 70,
  radius: 15,
  speed: 220,
  facing: 1,
  walkPhase: 0
};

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
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(event.key)) {
    event.preventDefault();
  }
  keys.add(event.key.toLower());
});

window.addEventListener("keyup", event => keys.delete(event.key.toLower()));
window.addEventListener("blur", () => keys.clear());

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

function update(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.has("arrowleft") || keys.has("a")) dx--;
  if (keys.has("arrowright") || keys.has("d")) dx++;
  if (keys.has("arrowup") || keys.has("w")) dy--;
  if (keys.has("arrowdown") || keys.has("s")) dy++;

  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
    player.x = Math.max(player.radius + 20, Math.min(world.width - player.radius - 20, player.x + dx * player.speed * dt));
    player.y = Math.max(player.radius + 20, Math.min(world.height - player.radius - 20, player.y + dy * player.speed * dt));
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
    player.walkPhase += dt * 12;
  }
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
  drawPlayer();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
