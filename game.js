"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const world = { width: canvas.width, height: canvas.height };
const keys = new Set();
let currentLevel = 1;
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

const levelOnePlatforms = [
  { x: 0, y: 492, width: world.width, height: 48 },
  { x: 285, y: 382, width: 390, height: 18 },
  { x: 92, y: 322, width: 150, height: 16 },
  { x: 718, y: 322, width: 150, height: 16 }
];

const levelTwoPlatforms = [
  { x: 0, y: 492, width: 170, height: 48 },
  { x: 790, y: 492, width: 170, height: 48 },
  { x: 250, y: 402, width: 150, height: 18, conveyor: true, range: 72, speed: 64 },
  { x: 520, y: 342, width: 150, height: 18, conveyor: true, range: 90, speed: 82 },
  { x: 270, y: 270, width: 130, height: 18, conveyor: true, range: 55, speed: 70 },
  { x: 580, y: 205, width: 135, height: 18, conveyor: true, range: 65, speed: 90 }
];

const levelThreePlatforms = [
  { x: 0, y: 492, width: 145, height: 48 },
  { x: 815, y: 492, width: 145, height: 48 },
  { x: 105, y: 410, width: 120, height: 16, conveyor: true, range: 44, speed: 76 },
  { x: 300, y: 354, width: 112, height: 16, conveyor: true, range: 58, speed: 96 },
  { x: 500, y: 402, width: 125, height: 16, conveyor: true, range: 52, speed: 88 },
  { x: 690, y: 330, width: 112, height: 16, conveyor: true, range: 48, speed: 104 },
  { x: 180, y: 275, width: 105, height: 16, conveyor: true, range: 38, speed: 112 },
  { x: 380, y: 224, width: 120, height: 16, conveyor: true, range: 60, speed: 124 },
  { x: 585, y: 154, width: 108, height: 16, conveyor: true, range: 42, speed: 132 }
];

const levelFourPlatforms = [
  { x: 0, y: 492, width: 135, height: 48 },
  { x: 825, y: 492, width: 135, height: 48 },
  { x: 155, y: 418, width: 112, height: 18, conveyor: true, range: 34, speed: 82 },
  { x: 330, y: 365, width: 118, height: 18, conveyor: true, range: 46, speed: 98 },
  { x: 520, y: 414, width: 118, height: 18, conveyor: true, range: 42, speed: 110 },
  { x: 705, y: 352, width: 108, height: 18, conveyor: true, range: 38, speed: 118 },
  { x: 205, y: 290, width: 105, height: 18, conveyor: true, range: 32, speed: 128 },
  { x: 410, y: 238, width: 116, height: 18, conveyor: true, range: 50, speed: 136 },
  { x: 645, y: 205, width: 105, height: 18, conveyor: true, range: 36, speed: 142 },
  { x: 360, y: 145, width: 120, height: 18, conveyor: true, range: 44, speed: 150 },
  { x: 670, y: 92, width: 110, height: 18, conveyor: true, range: 30, speed: 158 }
];

const levelFivePlatforms = [
  { x: 0, y: 492, width: 155, height: 48 },
  { x: 805, y: 492, width: 155, height: 48 },
  { x: 170, y: 420, width: 118, height: 17, conveyor: true, range: 32, speed: 92 },
  { x: 355, y: 360, width: 108, height: 17, conveyor: true, range: 46, speed: 108 },
  { x: 535, y: 405, width: 118, height: 17, conveyor: true, range: 38, speed: 120 },
  { x: 710, y: 338, width: 110, height: 17, conveyor: true, range: 34, speed: 128 },
  { x: 205, y: 288, width: 104, height: 17, conveyor: true, range: 28, speed: 138 },
  { x: 420, y: 232, width: 112, height: 17, conveyor: true, range: 44, speed: 148 },
  { x: 650, y: 188, width: 104, height: 17, conveyor: true, range: 30, speed: 156 },
  { x: 300, y: 130, width: 118, height: 17, conveyor: true, range: 42, speed: 164 },
  { x: 590, y: 78, width: 118, height: 17, conveyor: true, range: 36, speed: 172 }
];

levelTwoPlatforms.forEach(platform => {
  platform.startX = platform.x;
  if (platform.conveyor) platform.direction = 1;
});
levelThreePlatforms.forEach(platform => {
  platform.startX = platform.x;
  if (platform.conveyor) platform.direction = 1;
});
levelThreePlatforms.forEach((platform, index) => {
  if (platform.conveyor) {
    platform.rotating = index % 2 === 1;
    platform.phase = index * .8;
    platform.baseY = platform.y;
  }
});
levelFourPlatforms.forEach(platform => {
  platform.startX = platform.x;
  if (platform.conveyor) {
    platform.direction = 1;
    platform.phase = platform.x * .013;
    platform.baseY = platform.y;
  }
});
levelFourPlatforms.forEach((platform, index) => {
  if (index > 2 && index % 2 === 0) {
    platform.disappearing = true;
    platform.phase = index * .53;
    platform.cycle = 4.8 + index * .12;
    platform.visibleTime = 3.2;
  }
});
levelFivePlatforms.forEach((platform, index) => {
  platform.startX = platform.x;
  if (platform.conveyor) {
    platform.direction = 1;
    platform.phase = index * .61;
    platform.baseY = platform.y;
  }
  if (index > 2 && index % 2 === 0) {
    platform.disappearing = true;
    platform.phase = index * .47;
    platform.cycle = 4.2 + index * .08;
    platform.visibleTime = 2.7;
  }
});
let platforms = levelOnePlatforms;

const polarizers = [
  { x: 340, y: 235, radius: 43, angle: .18, selected: true, target: 0 },
  { x: 620, y: 235, radius: 43, angle: 2.82, selected: false, target: Math.PI / 2 }
];
const polariscopeNodes = [
  { x: 260, y: 150, radius: 24, status: "active" },
  { x: 480, y: 140, radius: 24, status: "locked" },
  { x: 700, y: 150, radius: 24, status: "locked" },
  { x: 480, y: 295, radius: 24, status: "locked" },
  { x: 180, y: 235, radius: 24, status: "locked" },
  { x: 780, y: 235, radius: 24, status: "locked" }
];

let draggingFilter = null;
let pointer = { x: 0, y: 0 };
let alignmentHold = 0;
let levelComplete = false;
let score = 0;
let lives = 3;
let checkpoint = { x: world.width / 2, y: world.height / 2 + 70 };
let invulnerableUntil = 0;
let polariscopeActivations = 0;
let reversalWarningUntil = 0;
let levelTimeRemaining = 75;
let levelTwoPuzzle = 0;
let audioContext = null;
let crystalCount = 0;
let totalScore = 0;
let levelStartedAt = performance.now();
let difficulty = 1;
let lastRating = 0;
let advancedPuzzleComplete = false;
let combinedCrystalRequirement = 2;
let chronometerStage = 1;
let chronometerPulse = 0;
let gamePaused = true;
let gameOver = false;
let musicTimer = null;
let musicNote = 0;
const stressLineStages = [false, false, false, false, false, false];
const advancedGearHazards = [
  { x: 430, y: 455, radius: 34, startX: 320, endX: 620, speed: 54, phase: .4 },
  { x: 720, y: 295, radius: 28, startX: 610, endX: 760, speed: -68, phase: 1.8 }
];
const crystals = [
  { x: 130, y: 285, collected: false },
  { x: 300, y: 350, collected: false },
  { x: 560, y: 315, collected: false },
  { x: 760, y: 285, collected: false },
  { x: 600, y: 120, collected: false },
  { x: 205, y: 235, collected: false }
];
const checkpoints = [
  { x: 85, y: 445, active: true },
  { x: 480, y: 335, active: false },
  { x: 760, y: 445, active: false }
];
const mainspringObstacles = [
  { x: 180, y: 475, radius: 18, startX: 180, endX: 390, speed: 72, phase: 0, yAmplitude: 0 },
  { x: 610, y: 475, radius: 18, startX: 610, endX: 760, speed: -58, phase: 1.4, yAmplitude: 0 },
  { x: 390, y: 365, radius: 16, startX: 310, endX: 650, speed: 66, phase: 2.2, yAmplitude: 0 },
  { x: 455, y: 275, radius: 15, startX: 255, endX: 690, speed: 98, phase: .7, yAmplitude: 22 },
  { x: 530, y: 190, radius: 14, startX: 390, endX: 720, speed: -112, phase: 2.6, yAmplitude: 16 }
];
let disappearingPlatformWarning = 0;
const completionOverlay = document.getElementById("completion");
const continueButton = document.getElementById("continue-button");
const restartButton = document.getElementById("restart-button");
const pauseButton = document.getElementById("pause-button");
const resumeButton = document.getElementById("resume-button");
const restartToolbar = document.getElementById("restart-toolbar");
const menuButton = document.getElementById("menu-button");
const startButton = document.getElementById("start-button");
const mainMenu = document.getElementById("main-menu");
const pauseScreen = document.getElementById("pause-screen");
const ratingElement = document.createElement("p");
ratingElement.id = "level-rating";
ratingElement.setAttribute("aria-live", "polite");
completionOverlay.querySelector(".completion-card").insertBefore(ratingElement, continueButton);

function beginMusic() {
  if (musicTimer) return;
  const notes = [110, 130.81, 146.83, 164.81];
  musicTimer = window.setInterval(() => {
    if (gamePaused || gameOver || levelComplete) return;
    playTone(notes[musicNote % notes.length], .8, "triangle", .012);
    musicNote++;
  }, 900);
}

function setPaused(paused) {
  gamePaused = paused;
  pauseScreen.hidden = !paused;
  pauseButton.textContent = paused ? "Resume" : "Pause";
  keys.clear();
}

startButton.addEventListener("click", () => {
  mainMenu.hidden = true;
  gamePaused = false;
  startLevel(1);
  beginMusic();
});

document.querySelectorAll("[data-level]").forEach(button => {
  button.addEventListener("click", () => {
    mainMenu.hidden = true;
    gamePaused = false;
    startLevel(Number(button.dataset.level));
    beginMusic();
  });
});

pauseButton.addEventListener("click", () => setPaused(!gamePaused));
resumeButton.addEventListener("click", () => setPaused(false));
restartToolbar.addEventListener("click", () => startLevel(currentLevel));
restartButton.addEventListener("click", () => {
  completionOverlay.hidden = true;
  startLevel(currentLevel);
});
menuButton.addEventListener("click", () => {
  gamePaused = true;
  mainMenu.hidden = false;
  completionOverlay.hidden = true;
  pauseScreen.hidden = true;
  keys.clear();
});

function playTone(frequency, duration = .12, type = "sine", volume = .035) {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (_) {
    // Audio is optional; gameplay remains available if Web Audio is blocked.
  }
}

const levelOneGears = [
  { x: 175, y: 150, r: 92, teeth: 16, speed: .18, color: "#b98734" },
  { x: 785, y: 135, r: 76, teeth: 14, speed: -.24, color: "#d1a04a" },
  { x: 120, y: 430, r: 68, teeth: 12, speed: -.31, color: "#8f6429" },
  { x: 850, y: 425, r: 96, teeth: 18, speed: .14, color: "#ad7c2f" },
  { x: 480, y: 95, r: 48, teeth: 10, speed: -.42, color: "#d8ad5f" }
];
const levelTwoGears = [
  { x: 105, y: 145, r: 82, teeth: 18, speed: .22, color: "#d7a751" },
  { x: 245, y: 155, r: 58, teeth: 12, speed: -.34, color: "#806029" },
  { x: 850, y: 120, r: 102, teeth: 20, speed: -.16, color: "#be8a35" },
  { x: 735, y: 315, r: 54, teeth: 11, speed: .38, color: "#d1a14a" },
  { x: 480, y: 92, r: 38, teeth: 9, speed: -.48, color: "#f0cc78" },
  { x: 160, y: 390, r: 44, teeth: 10, speed: .44, color: "#a97830" }
];
const levelThreeGears = [
  { x: 95, y: 115, r: 74, teeth: 16, speed: .28, color: "#58d4d4" },
  { x: 205, y: 175, r: 48, teeth: 11, speed: -.38, color: "#2f929a" },
  { x: 360, y: 105, r: 82, teeth: 18, speed: -.19, color: "#66e0db" },
  { x: 520, y: 120, r: 58, teeth: 13, speed: .41, color: "#397f89" },
  { x: 690, y: 95, r: 88, teeth: 20, speed: .22, color: "#52c3c7" },
  { x: 835, y: 175, r: 64, teeth: 14, speed: -.34, color: "#2a7f88" },
  { x: 445, y: 290, r: 52, teeth: 12, speed: -.46, color: "#75eded" },
  { x: 755, y: 390, r: 70, teeth: 16, speed: .31, color: "#3fa2aa" }
];
const levelFourGears = [
  { x: 80, y: 120, r: 70, teeth: 18, speed: .30, color: "#d46f27" },
  { x: 190, y: 205, r: 54, teeth: 14, speed: -.42, color: "#f1a34d" },
  { x: 330, y: 95, r: 82, teeth: 20, speed: .22, color: "#bd4f1f" },
  { x: 485, y: 180, r: 46, teeth: 12, speed: -.50, color: "#ffbd63" },
  { x: 635, y: 105, r: 72, teeth: 17, speed: .34, color: "#d45d20" },
  { x: 820, y: 220, r: 88, teeth: 22, speed: -.18, color: "#f08d3b" },
  { x: 765, y: 420, r: 58, teeth: 15, speed: .46, color: "#bf4f23" },
  { x: 245, y: 455, r: 48, teeth: 13, speed: -.39, color: "#ff9f48" },
  { x: 470, y: 445, r: 62, teeth: 16, speed: .28, color: "#dc6427" }
];
const levelFiveGears = [
  { x: 88, y: 118, r: 76, teeth: 20, speed: .34, color: "#f6c75f" },
  { x: 215, y: 190, r: 52, teeth: 14, speed: -.46, color: "#bd7a26" },
  { x: 350, y: 78, r: 92, teeth: 24, speed: .21, color: "#ffe07d" },
  { x: 505, y: 145, r: 58, teeth: 16, speed: -.38, color: "#dca84b" },
  { x: 650, y: 78, r: 84, teeth: 22, speed: .28, color: "#ffd36b" },
  { x: 810, y: 175, r: 72, teeth: 18, speed: -.31, color: "#bb7926" },
  { x: 865, y: 385, r: 96, teeth: 25, speed: .18, color: "#f2c458" },
  { x: 720, y: 430, r: 54, teeth: 14, speed: -.44, color: "#dba23f" },
  { x: 485, y: 452, r: 68, teeth: 18, speed: .36, color: "#ffe17e" },
  { x: 245, y: 420, r: 58, teeth: 15, speed: -.40, color: "#cf8b29" },
  { x: 465, y: 285, r: 44, teeth: 12, speed: -.52, color: "#ffe28a" }
];
const gears = levelOneGears.map(gear => ({ ...gear }));

const particles = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 83 + 37) % world.width,
  y: (i * 47 + 19) % world.height,
  r: 1 + (i % 3) * .45,
  drift: .15 + (i % 5) * .04
}));

let lastTime = performance.now();

window.addEventListener("keydown", event => {
  const key = event.key.toLower();
  if (key === "escape" && mainMenu.hidden) {
    setPaused(!gamePaused);
    return;
  }
  if (["arrowleft", "arrowright", "arrowup", "w", "a", "d", " ", "q", "e", "1", "2", "3", "4", "enter"].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
  if (!event.repeat && ["arrowup", "w", " "].includes(key) && player.grounded) {
    player.vy = -player.jumpSpeed;
    player.grounded = false;
    playTone(240, .08, "triangle", .025);
  }
  if (!event.repeat && (key === "1" || key === "2")) {
    selectFilter(Number(key) - 1);
    activatePolariscope();
  }
  if (!event.repeat && key === "enter" && (currentLevel === 3 || currentLevel === 4 || currentLevel === 5)) activateNodeSequence();
  if (!event.repeat && (key === "q" || key === "e")) activatePolariscope();
});

window.addEventListener("keyup", event => keys.delete(event.key.toLower()));
window.addEventListener("blur", () => keys.clear());

continueButton.addEventListener("click", () => {
  completionOverlay.hidden = true;
  gameOver = false;
  if (document.getElementById("completion-title").textContent === "Game Over") {
    startLevel(currentLevel);
    return;
  }
  if (document.getElementById("completion-title").textContent === "Time Expired") {
    startLevel(currentLevel);
  } else if (document.getElementById("completion-title").textContent === "Victory") {
    totalScore = 0;
    startLevel(1);
  } else if (currentLevel === 1) {
    startLevel(2);
  } else if (currentLevel === 2) {
    startLevel(3);
  } else if (currentLevel === 3) {
    startLevel(4);
  } else if (currentLevel === 4) {
    startLevel(5);
  } else {
    startLevel(1);
  }
});

function startLevel(level) {
  currentLevel = level;
  levelComplete = false;
  gameOver = false;
  gamePaused = false;
  levelStartedAt = performance.now();
  difficulty = level;
  alignmentHold = 0;
  score = 0;
  lives = 3;
  invulnerableUntil = 0;
  polariscopeActivations = 0;
  reversalWarningUntil = 0;
  levelTimeRemaining = level === 2 ? 75 : level === 3 ? 45 : level === 4 ? 40 : level === 5 ? 35 : 0;
  levelTwoPuzzle = 0;
  combinedCrystalRequirement = 2;
  chronometerStage = 1;
  chronometerPulse = 0;
  advancedPuzzleComplete = false;
  stressLineStages.fill(false);
  crystalCount = 0;
  crystals.forEach(crystal => { crystal.collected = false; });
  checkpoints.forEach((point, index) => { point.active = index === 0; });
  platforms = level === 1 ? levelOnePlatforms : level === 2 ? levelTwoPlatforms : level === 3 ? levelThreePlatforms : level === 4 ? levelFourPlatforms : levelFivePlatforms;
  platforms.forEach(platform => {
    if (platform.conveyor) {
      platform.x = platform.startX;
      platform.direction = 1;
      if (platform.rotating) platform.y = platform.baseY;
    }
  });
  polarizers[0].angle = level === 1 ? .18 : level === 2 ? .35 : level === 3 ? .62 : .74;
  polarizers[1].angle = level === 1 ? 2.82 : level === 2 ? 2.58 : level === 3 ? 2.31 : 2.18;
  polarizers[0].selected = true;
  polarizers[1].selected = false;
  const nodeCount = level === 5 ? polariscopeNodes.length : 4;
  polariscopeNodes.forEach((node, index) => {
    node.status = index < nodeCount ? (index === 0 ? "active" : "locked") : "hidden";
  });
  player.x = level === 1 ? world.width / 2 : level === 2 ? 85 : level === 3 ? 75 : 70;
  player.y = level === 1 ? world.height / 2 + 70 : level === 2 ? 445 : 445;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  checkpoint = level === 1
    ? { x: world.width / 2, y: world.height / 2 + 70 }
    : level === 2 ? { x: 85, y: 445 } : { x: 75, y: 445 };
  mainspringObstacles.forEach(obstacle => {
    obstacle.x = obstacle.startX;
  });
  document.getElementById("completion-title").textContent = `Level ${level} Complete`;
  document.querySelector(".completion-card p").textContent = level === 1
    ? "Stress pattern resolved. The pocketwatch mechanism is aligned."
    : "The advanced mechanism is aligned.";
  continueButton.textContent = level === 1 ? "Continue to Level 2" : level === 2 ? "Continue to Level 3" : level === 3 ? "Continue to Level 4" : level === 4 ? "Continue to Level 5" : "Play Level 1";
  document.getElementById("objective").textContent = level === 1
    ? "Objective: cross the two filters at 90° to reveal and highlight the glowing stress lines."
    : level === 2
      ? "Level 2: solve three 90° stress puzzles before time expires, avoiding coils and conveyor reversals."
      : level === 3
        ? "Level 3: navigate the gear lattice and solve all stress puzzles before time expires."
        : level === 4
          ? "Level 4: traverse the moving factory machinery and synchronize the final stress sequence."
          : "Level 5: synchronize the chronometer inside the grand pocketwatch core.";
  ratingElement.textContent = "";
  gears.splice(0, gears.length, ...(level === 1 ? levelOneGears : level === 2 ? levelTwoGears : level === 3 ? levelThreeGears : level === 4 ? levelFourGears : levelFiveGears));
}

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

function activatePolariscope() {
  playTone(520, .07, "square", .018);
  polariscopeActivations++;
  if (polariscopeActivations % 3 !== 0) return;
  platforms.forEach(platform => {
    if (platform.conveyor) platform.direction *= -1;
  });
  reversalWarningUntil = performance.now() + 2200;
  playTone(110, .28, "sawtooth", .04);
}

function activateNodeSequence() {
  const activeIndex = polariscopeNodes.findIndex(node => node.status === "active");
  if (activeIndex === -1) return;
  if (getAlignmentStrength() < .92) {
    playTone(95, .16, "square", .035);
    return;
  }
  if ((currentLevel === 4 || currentLevel === 5) && crystalCount < combinedCrystalRequirement) {
    playTone(95, .16, "square", .035);
    reversalWarningUntil = performance.now() + 1400;
    return;
  }
  polariscopeNodes[activeIndex].status = "completed";
  stressLineStages[activeIndex] = true;
  advancedPuzzleComplete = stressLineStages.every(Boolean);
  levelTwoPuzzle = Math.min(levelTwoPuzzle + 1, currentLevel === 5 ? 5 : 3);
  if (currentLevel === 4 || currentLevel === 5) {
    combinedCrystalRequirement = Math.min(crystals.length, combinedCrystalRequirement + 2);
  }
  if (currentLevel === 5) {
    chronometerStage = Math.min(6, activeIndex + 1);
    chronometerPulse = performance.now() + 1200;
  }
  const requiredNodes = currentLevel === 5 ? 6 : 4;
  if (activeIndex + 1 < requiredNodes) {
    polariscopeNodes[activeIndex + 1].status = "active";
  } else {
    levelComplete = true;
    score = calculateLevelScore();
    totalScore += score;
    lastRating = calculateRating();
    document.getElementById("completion-title").textContent = currentLevel === 5 ? "Victory" : `Level ${currentLevel} Complete`;
    document.querySelector(".completion-card p").textContent = currentLevel === 5
      ? "All six final stress routes and polariscope nodes are synchronized."
      : "All combined stress lines, crystals, and polariscope nodes are synchronized.";
    continueButton.textContent = currentLevel === 5 ? "New Run" : "Continue";
    showLevelReward();
    completionOverlay.hidden = false;
    continueButton.focus();
  }
  playTone(760 + activeIndex * 110, .22, "triangle", .05);
}

canvas.addEventListener("pointerdown", event => {
  pointer = canvasPoint(event);
  if (currentLevel === 3 || currentLevel === 4 || currentLevel === 5) {
    const node = polariscopeNodes.find(item => Math.hypot(pointer.x - item.x, pointer.y - item.y) <= item.radius + 10);
    if (node) {
      if (node.status === "locked") {
        playTone(95, .16, "square", .035);
        return;
      }
      activateNodeSequence();
      return;
    }
  }
  const filter = polarizers.find(item => Math.hypot(pointer.x - item.x, pointer.y - item.y) <= item.radius + 12);
  if (filter) {
    draggingFilter = filter;
    selectFilter(polarizers.indexOf(filter));
    activatePolariscope();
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

  if (currentLevel === 5) {
    const core = ctx.createRadialGradient(480, 270, 15, 480, 270, 570);
    core.addColorStop(0, "rgba(255, 226, 132, .28)");
    core.addColorStop(.34, "rgba(104, 70, 24, .24)");
    core.addColorStop(.72, "rgba(21, 16, 24, .42)");
    core.addColorStop(1, "rgba(3, 5, 8, .86)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, world.width, world.height);

    ctx.save();
    ctx.translate(480, 270);
    ctx.strokeStyle = "rgba(255, 214, 103, .22)";
    ctx.lineWidth = 3;
    for (let ring = 0; ring < 5; ring++) {
      ctx.beginPath();
      ctx.arc(0, 0, 150 + ring * 44 + Math.sin(time * .001 + ring) * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 238, 168, .15)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12 + time * .00008;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 145, Math.sin(angle) * 145);
      ctx.lineTo(Math.cos(angle) * 360, Math.sin(angle) * 360);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "rgba(255, 210, 92, .18)";
    for (let i = 0; i < 28; i++) {
      const x = (i * 71 + time * (.015 + i % 3 * .005)) % world.width;
      const y = (i * 43 + Math.sin(time * .001 + i) * 24) % world.height;
      ctx.beginPath();
      ctx.arc(x, y, 1 + i % 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (currentLevel === 4) {
    const factoryGlow = ctx.createRadialGradient(480, 270, 30, 480, 270, 520);
    factoryGlow.addColorStop(0, "rgba(255, 119, 44, .22)");
    factoryGlow.addColorStop(.55, "rgba(70, 25, 12, .22)");
    factoryGlow.addColorStop(1, "rgba(5, 5, 8, .72)");
    ctx.fillStyle = factoryGlow;
    ctx.fillRect(0, 0, world.width, world.height);

    ctx.strokeStyle = "rgba(255, 148, 68, .15)";
    ctx.lineWidth = 5;
    for (let y = 42; y < world.height; y += 58) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(world.width, y + Math.sin(time * .001 + y) * 9);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(255, 119, 44, .12)";
    for (let i = 0; i < 12; i++) {
      const x = (i * 93 + time * .025) % world.width;
      ctx.fillRect(x, 28 + (i % 4) * 118, 18, 70);
    }
  }

  if (currentLevel === 3 || currentLevel === 4 || currentLevel === 5) {
    const lattice = ctx.createLinearGradient(0, 0, world.width, world.height);
    lattice.addColorStop(0, "rgba(15, 83, 92, .38)");
    lattice.addColorStop(.5, "rgba(5, 12, 20, .12)");
    lattice.addColorStop(1, "rgba(16, 52, 72, .45)");
    ctx.fillStyle = lattice;
    ctx.fillRect(0, 0, world.width, world.height);
    ctx.strokeStyle = "rgba(100, 235, 232, .14)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= world.width; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 80, world.height);
      ctx.stroke();
    }
  }

  if (currentLevel === 2) {
    ctx.fillStyle = "rgba(35, 10, 18, .42)";
    ctx.fillRect(0, 0, world.width, world.height);
    ctx.strokeStyle = "rgba(255, 86, 111, .12)";
    ctx.lineWidth = 7;
    for (let x = 40; x < world.width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 35, world.height);
      ctx.stroke();
    }
  }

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

function drawReversalWarning(time) {
  if (time >= reversalWarningUntil) return;
  const pulse = .65 + Math.sin(time * .015) * .35;
  ctx.save();
  ctx.fillStyle = `rgba(255, 82, 112, ${.18 + pulse * .22})`;
  ctx.strokeStyle = `rgba(255, 175, 190, ${.7 + pulse * .3})`;
  ctx.lineWidth = 3;
  ctx.shadowBlur = 22;
  ctx.shadowColor = "#ff375f";
  ctx.fillRect(310, 92, 340, 54);
  ctx.strokeRect(310, 92, 340, 54);
  ctx.fillStyle = "#fff1f3";
  ctx.font = "bold 18px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("CONVEYOR DIRECTIONS REVERSED", 480, 126);
  ctx.restore();
}

function drawPlatforms() {
  platforms.forEach(platform => {
    if (platform.disappearing) {
      const cycle = (performance.now() * .001 + platform.phase) % platform.cycle;
      platform.visible = cycle < platform.visibleTime;
      if (!platform.visible) return;
      const warning = cycle > platform.visibleTime - .7;
      ctx.fillStyle = warning ? "rgba(255, 118, 132, .78)" : "#241b14";
      ctx.strokeStyle = warning ? "#ff8797" : "#d2a357";
    } else {
      ctx.fillStyle = "#241b14";
      ctx.strokeStyle = "#d2a357";
    }
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(platform.x, platform.y + 1);
    ctx.lineTo(platform.x + platform.width, platform.y + 1);
    ctx.stroke();

    if (platform.disappearing) {
      const cycle = (performance.now() * .001 + platform.phase) % platform.cycle;
      const remaining = platform.visibleTime - cycle;
      if (remaining > 0 && remaining < .7) {
        ctx.fillStyle = "#ff8797";
        ctx.font = "bold 10px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("!", platform.x + platform.width / 2, platform.y - 8);
      }
    }

    if (currentLevel === 4) {
      ctx.fillStyle = "#ff9a50";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff6f2d";
      ctx.fillRect(platform.x + 7, platform.y + 5, 8, 8);
      ctx.fillRect(platform.x + platform.width - 15, platform.y + 5, 8, 8);
      ctx.shadowBlur = 0;
    }

    if (currentLevel === 5) {
      ctx.fillStyle = "#ffe17e";
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#ffc94a";
      ctx.fillRect(platform.x + 8, platform.y + 4, platform.width - 16, 3);
      ctx.shadowBlur = 0;
    }

    if (platform.rotating) {
      ctx.save();
      ctx.translate(platform.x + platform.width / 2, platform.y);
      ctx.rotate(Math.sin(performance.now() * .0014 + platform.phase) * .12);
      ctx.strokeStyle = "#76efff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-platform.width / 2 + 8, 7);
      ctx.lineTo(platform.width / 2 - 8, 7);
      ctx.stroke();
      ctx.restore();
    }

    if (platform.conveyor) {
      ctx.fillStyle = "#76efff";
      for (let x = platform.x + 12; x < platform.x + platform.width - 8; x += 28) {
        ctx.beginPath();
        const direction = platform.direction || 1;
        if (direction > 0) {
          ctx.moveTo(x, platform.y + 13);
          ctx.lineTo(x + 8, platform.y + 8);
          ctx.lineTo(x + 16, platform.y + 13);
        } else {
          ctx.moveTo(x + 16, platform.y + 13);
          ctx.lineTo(x + 8, platform.y + 8);
          ctx.lineTo(x, platform.y + 13);
        }
        ctx.stroke();
      }
    }
  });
}

function drawAdvancedGearHazards(time) {
  if (currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5) return;
  advancedGearHazards.forEach(hazard => {
    ctx.save();
    ctx.translate(hazard.x, hazard.y);
    ctx.rotate(time * (.003 + (currentLevel === 4 ? .0018 : 0)) * Math.sign(hazard.speed));
    ctx.strokeStyle = "#77f2ef";
    ctx.fillStyle = "rgba(32, 103, 110, .82)";
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#76efff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 20; i++) {
      const angle = i * Math.PI / 10;
      const radius = i % 2 === 0 ? hazard.radius : hazard.radius * .82;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

function drawChronometerCore(time) {
  if (currentLevel !== 5) return;
  const pulse = chronometerPulse > time ? 1 + (chronometerPulse - time) / 1200 : 1;
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(time * .00035);
  ctx.shadowBlur = 28 * pulse;
  ctx.shadowColor = "#ffd36b";
  ctx.strokeStyle = "#ffd36b";
  ctx.fillStyle = "rgba(84, 52, 18, .62)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const angle = i * Math.PI / 20;
    const radius = i % 2 === 0 ? 112 * pulse : 94 * pulse;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.rotate(-time * .001);
  ctx.strokeStyle = "#fff0aa";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 24, Math.sin(angle) * 24);
    ctx.lineTo(Math.cos(angle) * 82, Math.sin(angle) * 82);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(5, 8, 12, .86)";
  ctx.strokeStyle = "#ffd36b";
  ctx.lineWidth = 2;
  ctx.fillRect(356, 188, 248, 38);
  ctx.strokeRect(356, 188, 248, 38);
  ctx.fillStyle = "#ffe17e";
  ctx.font = "bold 14px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(`CHRONOMETER CORE • STAGE ${chronometerStage}/6`, 480, 213);
  ctx.fillStyle = "#6f5225";
  ctx.fillRect(370, 235, 220, 9);
  ctx.fillStyle = "#ffd36b";
  ctx.fillRect(370, 235, 220 * chronometerStage / 6, 9);
  ctx.restore();
}

function drawMainspringObstacles(time) {
  if (currentLevel !== 2 && currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5) return;
  mainspringObstacles.forEach(obstacle => {
    ctx.save();
    ctx.translate(obstacle.x, obstacle.y);
    ctx.rotate(time * (.002 + obstacle.radius * .00002));
    ctx.strokeStyle = "#ff6b82";
    ctx.lineWidth = 4;
    ctx.shadowBlur = 14;
    ctx.shadowColor = "#ff375f";
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const angle = i * Math.PI / 4.5;
      const radius = obstacle.radius * (.45 + i / 18);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#ffb0bd";
    ctx.beginPath();
    ctx.arc(obstacle.x, obstacle.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function hitObstacle(time) {
  if (currentLevel !== 2 && currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5 || time < invulnerableUntil) return;
  const playerBox = {
    x: player.x - player.width / 2,
    y: player.y - player.height / 2,
    width: player.width,
    height: player.height
  };
  const hit = mainspringObstacles.some(obstacle => {
    const closestX = Math.max(playerBox.x, Math.min(obstacle.x, playerBox.x + playerBox.width));
    const closestY = Math.max(playerBox.y, Math.min(obstacle.y, playerBox.y + playerBox.height));
    return Math.hypot(obstacle.x - closestX, obstacle.y - closestY) < obstacle.radius;
  });
  if (!hit) return;

  lives--;
  invulnerableUntil = time + 1400;
  playTone(115, .22, "sawtooth", .055);
  player.x = checkpoint.x;
  player.y = checkpoint.y;
  player.vx = 0;
  player.vy = 0;
  const activeCheckpoint = checkpoints.find(point => point.active);
  if (activeCheckpoint) {
    checkpoint = { x: activeCheckpoint.x, y: activeCheckpoint.y };
  }
  if (lives <= 0) {
    gameOver = true;
    levelComplete = true;
    document.getElementById("completion-title").textContent = "Game Over";
    document.querySelector(".completion-card p").textContent = "The chronometer stopped. Restart the level and try again.";
    continueButton.textContent = "Retry Level";
    ratingElement.textContent = "MECHANISM OFFLINE";
    completionOverlay.hidden = false;
    continueButton.focus();
  }
}

function collectCrystals() {
  if (currentLevel === 1) return;
  crystals.forEach(crystal => {
    if (crystal.collected) return;
    const distance = Math.hypot(player.x - crystal.x, player.y - crystal.y);
    if (distance < 25) {
      crystal.collected = true;
      crystalCount++;
      score += 50;
      playTone(920 + crystalCount * 35, .16, "sine", .04);
    }

    function calculateLevelScore() {
      const timeLimit = currentLevel === 2 ? 75 : currentLevel === 3 ? 45 : currentLevel === 4 ? 40 : 35;
      const elapsed = (performance.now() - levelStartedAt) / 1000;
      const remaining = Math.max(0, timeLimit - elapsed);
      const speedBonus = Math.round(remaining * (currentLevel === 4 ? 20 : 12));
      const crystalBonus = crystalCount * 100;
      const difficultyBonus = currentLevel * 100;
      return 500 + speedBonus + crystalBonus + difficultyBonus;
    }

    function calculateRating() {
      const timeLimit = currentLevel === 2 ? 75 : currentLevel === 3 ? 45 : currentLevel === 4 ? 40 : 35;
      const elapsed = (performance.now() - levelStartedAt) / 1000;
      const remainingRatio = Math.max(0, 1 - elapsed / timeLimit);
      const crystalRatio = crystalCount / crystals.length;
      const ratingScore = remainingRatio * .55 + crystalRatio * .45;
      if (ratingScore >= .75) return 3;
      if (ratingScore >= .45) return 2;
      return 1;
    }

    function showLevelReward() {
      ratingElement.textContent = `${"★".repeat(lastRating)}${"☆".repeat(3 - lastRating)}  •  +${score} BONUS POINTS`;
      ratingElement.style.color = "#ffd170";
      ratingElement.style.font = "bold 1.15rem system-ui";
      ratingElement.style.letterSpacing = ".08em";
    }
  });
}

function updateCheckpoints() {
  if (currentLevel === 1) return;
  checkpoints.forEach(point => {
    const distance = Math.hypot(player.x - point.x, player.y - point.y);
    if (!point.active && distance < 55) {
      checkpoints.forEach(item => { item.active = false; });
      point.active = true;
      checkpoint = { x: point.x, y: point.y };
      playTone(640, .25, "triangle", .045);
    }
  });
}

function drawCrystals(time) {
  if (currentLevel === 1) return;
  crystals.forEach(crystal => {
    if (crystal.collected) return;
    const bob = Math.sin(time * .004 + crystal.x) * 4;
    ctx.save();
    ctx.translate(crystal.x, crystal.y + bob);
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#74faff";
    ctx.fillStyle = "#74faff";
    ctx.strokeStyle = "#eaffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

function drawCheckpoints(time) {
  if (currentLevel === 1) return;
  checkpoints.forEach((point, index) => {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.strokeStyle = point.active ? "#76efff" : "#846f4b";
    ctx.fillStyle = point.active ? "rgba(118, 239, 255, .18)" : "rgba(60, 48, 33, .5)";
    ctx.lineWidth = point.active ? 3 : 2;
    ctx.shadowBlur = point.active ? 16 : 4;
    ctx.shadowColor = "#76efff";
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(15, -14);
    ctx.lineTo(15, 18);
    ctx.lineTo(-15, 18);
    ctx.lineTo(-15, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = point.active ? "#76efff" : "#9b8662";
    ctx.font = "bold 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(point.active ? "CHECKPOINT" : `CP ${index + 1}`, 0, 34);
    ctx.restore();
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
  if (currentLevel === 1) return Math.max(0, 1 - filterAlignment() / .16);
  const targets = [
    [0, Math.PI / 2],
    [Math.PI / 6, 2 * Math.PI / 3],
    [Math.PI / 3, 5 * Math.PI / 6],
    [Math.PI / 12, 7 * Math.PI / 12],
    [Math.PI / 5, 9 * Math.PI / 10],
    [Math.PI / 18, 2 * Math.PI / 9]
  ];
  const target = targets[Math.min(levelTwoPuzzle, targets.length - 1)];
  const first = Math.abs(normalizedAngle(polarizers[0].angle) - normalizedAngle(target[0]));
  const second = Math.abs(normalizedAngle(polarizers[1].angle) - normalizedAngle(target[1]));
  const distance = Math.min(first, Math.PI * 2 - first) + Math.min(second, Math.PI * 2 - second);
  return Math.max(0, 1 - distance / .22);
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

  if (currentLevel === 3 || currentLevel === 4 || currentLevel === 5) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = "#76efff";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#76efff";
    ctx.lineWidth = 2.5;
    stressLineStages.forEach((completed, index) => {
      if (!completed) return;
      const y = 190 + index * 35;
      ctx.beginPath();
      ctx.moveTo(385, y);
      ctx.bezierCurveTo(430, y - 28, 530, y + 28, 575, y);
      ctx.stroke();
    });
    ctx.restore();
  }
}

function drawLevelTimer() {
  if (currentLevel !== 2 && currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5) return;
  const minutes = Math.floor(levelTimeRemaining / 60);
  const seconds = Math.ceil(levelTimeRemaining % 60);
  const text = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  ctx.save();
  ctx.fillStyle = levelTimeRemaining < 15 ? "rgba(110, 20, 35, .88)" : "rgba(5, 8, 12, .82)";
  ctx.strokeStyle = levelTimeRemaining < 15 ? "#ff6b82" : "#d2a357";
  ctx.lineWidth = 2;
  ctx.fillRect(365, 18, 230, 54);
  ctx.strokeRect(365, 18, 230, 54);
  ctx.fillStyle = levelTimeRemaining < 15 ? "#ffb0bd" : "#f1d18a";
  ctx.font = "bold 18px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(`TIME  ${text}`, 480, 52);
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
  ctx.fillText(`LEVEL ${currentLevel}  •  ALIGN THE CROSS-FILTERS`, 32, 41);
  ctx.fillStyle = "#76efff";
  ctx.fillText(`ALIGNMENT  ${progress}%`, 32, 62);
  ctx.fillStyle = "#d2a357";
  ctx.fillRect(32, 72, 230, 8);
  ctx.fillStyle = "#76efff";
  ctx.fillRect(32, 72, 230 * progress / 100, 8);

  if (currentLevel === 2 || currentLevel === 4) {
    ctx.fillStyle = "#76efff";
    ctx.fillText(`STRESS PUZZLE ${Math.min(levelTwoPuzzle + 1, 4)}/4`, 32, 89);
  }

  ctx.fillStyle = "#f1d18a";
  ctx.textAlign = "right";
  ctx.fillText(`SCORE ${score.toString().padStart(5, "0")}`, 942, 41);
  ctx.fillStyle = "#ff8799";
  ctx.fillText(`LIVES ${"♥".repeat(lives)}`, 942, 82);
  ctx.fillStyle = "#74faff";
  ctx.fillText(`CRYSTALS ${crystalCount}/${crystals.length}`, 942, 103);
  ctx.fillStyle = "#ffd170";
  ctx.fillText(`DIFFICULTY ${difficulty}  •  TOTAL ${totalScore}`, 942, 124);
  if (currentLevel === 4) {
    ctx.fillStyle = "#ffd170";
    ctx.fillText(`NEXT NODE NEEDS ${combinedCrystalRequirement} CRYSTALS`, 942, 124);
  }
  ctx.fillStyle = "#bfb49f";
  ctx.font = "12px system-ui";
  ctx.fillText(currentLevel === 1 ? "Rotate both filters to a 90° cross." : "Use the moving conveyors to reach the filters.", 942, 61);
  if (currentLevel === 3 || currentLevel === 4 || currentLevel === 5) {
    const completed = polariscopeNodes.filter(node => node.status === "completed").length;
    const total = currentLevel === 5 ? 6 : 4;
    ctx.fillText(`NODES ${completed}/${total}`, 942, 82);
  }
  if (currentLevel === 5) {
    ctx.fillStyle = "#ffd170";
    ctx.fillText(`BOSS STAGE ${chronometerStage}/6`, 942, 145);
  }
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

function drawPolariscopeNodes(time) {
  if (currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5) return;
  polariscopeNodes.forEach((node, index) => {
    if (node.status === "hidden") return;
    const pulse = .65 + Math.sin(time * .006 + index) * .35;
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.lineWidth = node.status === "active" ? 4 : 2;
    ctx.shadowBlur = node.status === "locked" ? 4 : 18;
    if (node.status === "completed") {
      ctx.strokeStyle = "#76efff";
      ctx.fillStyle = "rgba(35, 105, 105, .85)";
      ctx.shadowColor = "#76efff";
    } else if (node.status === "active") {
      ctx.strokeStyle = `rgba(255, 209, 112, ${pulse})`;
      ctx.fillStyle = "rgba(90, 65, 20, .9)";
      ctx.shadowColor = "#ffd170";
    } else {
      ctx.strokeStyle = "rgba(110, 112, 119, .72)";
      ctx.fillStyle = "rgba(20, 22, 28, .88)";
      ctx.shadowColor = "#5f6470";
    }
    ctx.beginPath();
    ctx.arc(0, 0, node.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = node.status === "locked" ? "#777983" : "#f7f5d8";
    ctx.font = "bold 15px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.status === "completed" ? "✓" : node.status === "locked" ? "×" : String(index + 1), 0, 0);
    ctx.restore();

    ctx.fillStyle = node.status === "locked" ? "#777983" : node.status === "active" ? "#ffd170" : "#76efff";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(node.status.toUpperCase(), node.x, node.y + node.radius + 15);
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

  const time = performance.now() / 1000;
  advancedGearHazards.forEach(hazard => {
    if (currentLevel !== 3 && currentLevel !== 4) return;
    const range = hazard.endX - hazard.startX;
    const baseSpeed = hazard.baseSpeed || hazard.speed;
    hazard.baseSpeed = baseSpeed;
    const movementSpeed = baseSpeed * (1 + (difficulty - 1) * .12);
    hazard.x = hazard.startX + (Math.sin(time * movementSpeed / 55 + hazard.phase) + 1) * range / 2;
  });
  if (currentLevel === 2 || currentLevel === 3 || currentLevel === 4 || currentLevel === 5) {
    levelTimeRemaining = Math.max(0, levelTimeRemaining - dt);
    if (levelTimeRemaining <= 0) {
      levelComplete = true;
      document.getElementById("completion-title").textContent = "Time Expired";
      document.querySelector(".completion-card p").textContent = `The mainspring slipped. Regroup and try Level ${currentLevel} again.`;
      continueButton.textContent = `Retry Level ${currentLevel}`;
      completionOverlay.hidden = false;
      continueButton.focus();
      playTone(85, .45, "sawtooth", .05);
      return;
    }
  }
  mainspringObstacles.forEach(obstacle => {
    if (currentLevel !== 2 && currentLevel !== 3 && currentLevel !== 4 && currentLevel !== 5) return;
    const baseSpeed = obstacle.baseSpeed || obstacle.speed;
    obstacle.baseSpeed = baseSpeed;
    const movementSpeed = baseSpeed * (1 + (difficulty - 1) * .12);
    const range = obstacle.endX - obstacle.startX;
    obstacle.x = obstacle.startX + (Math.sin(time * movementSpeed / 70 + obstacle.phase) + 1) * range / 2;
    obstacle.y += Math.sin(time * (movementSpeed > 0 ? 2.2 : -1.8) + obstacle.phase) * obstacle.yAmplitude * dt;
    if (obstacle.yAmplitude > 0) {
      obstacle.y = Math.max(175, Math.min(420, obstacle.y));
    }
  });
  platforms.forEach(platform => {
    if (platform.disappearing) {
      const cycle = (time + platform.phase) % platform.cycle;
      platform.visible = cycle < platform.visibleTime;
    }
    if (platform.conveyor) {
      const previousX = platform.x;
      platform.x = platform.startX + Math.sin(time * platform.speed / 40 * platform.direction) * platform.range;
      if (platform.rotating) {
        platform.y = platform.baseY + Math.sin(time * 1.2 + platform.phase) * 18;
      }
      const playerStanding = player.grounded &&
        platform.visible !== false &&
        player.y + player.height / 2 >= platform.y - 1 &&
        player.y + player.height / 2 <= platform.y + 5 &&
        player.x + player.width / 2 > platform.x &&
        player.x - player.width / 2 < platform.x + platform.width;
      if (playerStanding) player.x += platform.x - previousX;
    }
  });

  const strength = getAlignmentStrength();
  if (strength > 0) {
    alignmentHold += dt;
    score = Math.min(1000, Math.round(alignmentHold * 300 + strength * 100));
  } else {
    alignmentHold = Math.max(0, alignmentHold - dt * 1.5);
  }
  if (alignmentHold >= 1.2 && currentLevel === 2) {
    levelTwoPuzzle++;
    alignmentHold = 0;
    playTone(680 + levelTwoPuzzle * 90, .25, "triangle", .045);
    const requiredPuzzles = 3;
    if (levelTwoPuzzle >= requiredPuzzles) {
      levelComplete = true;
      score = calculateLevelScore();
      totalScore += score;
      lastRating = calculateRating();
      document.getElementById("completion-title").textContent = `Level ${currentLevel} Complete`;
      document.querySelector(".completion-card p").textContent = "All stress patterns resolved. The advanced pocketwatch mechanism is aligned.";
      continueButton.textContent = "Continue to Level 3";
      showLevelReward();
      completionOverlay.hidden = false;
      continueButton.focus();
      playTone(880, .5, "sine", .055);
    }
  } else if (alignmentHold >= 1.2) {
    levelComplete = true;
    score = calculateLevelScore();
    totalScore += score;
    lastRating = calculateRating();
    document.getElementById("completion-title").textContent = `Level ${currentLevel} Complete`;
    document.querySelector(".completion-card p").textContent = "Stress pattern resolved. The pocketwatch mechanism is aligned.";
    continueButton.textContent = "Continue to Level 2";
    showLevelReward();
    completionOverlay.hidden = false;
    continueButton.focus();
    playTone(880, .5, "sine", .055);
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
    if (platform.visible === false) continue;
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
    if (platform.visible === false) continue;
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
  collectCrystals();
  updateCheckpoints();
  hitObstacle(performance.now());
  if (currentLevel === 3 || currentLevel === 4) {
    const playerBox = { x: player.x - player.width / 2, y: player.y - player.height / 2, width: player.width, height: player.height };
    const gearHit = advancedGearHazards.some(hazard => {
      const closestX = Math.max(playerBox.x, Math.min(hazard.x, playerBox.x + playerBox.width));
      const closestY = Math.max(playerBox.y, Math.min(hazard.y, playerBox.y + playerBox.height));
      return Math.hypot(hazard.x - closestX, hazard.y - closestY) < hazard.radius;
    });
    if (gearHit && performance.now() >= invulnerableUntil) {
      lives--;
      invulnerableUntil = performance.now() + 1400;
      player.x = checkpoint.x;
      player.y = checkpoint.y;
      player.vx = 0;
      player.vy = 0;
      playTone(105, .25, "sawtooth", .055);
    }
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
  if (!gamePaused && !gameOver) update(dt);
  drawBackground(now);
  drawPlatforms();
  drawCheckpoints(now);
  drawCrystals(now);
  drawAdvancedGearHazards(now);
  drawChronometerCore(now);
  drawMainspringObstacles(now);
  drawPolarizers(now);
  drawPolariscopeNodes(now);
  drawPlayer();
  drawLevelHud();
  drawLevelTimer();
  drawReversalWarning(now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
