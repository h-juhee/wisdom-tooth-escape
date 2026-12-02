import Phaser from "phaser";
import { COLORS, DEPTH, OBSTACLE_TYPES, TEXTURE_KEYS } from "../constants";
import { gameConfig } from "../../config/gameConfig";
import { drawGlowLayers, sampleQuadraticBezier, strokePointsPath } from "../utils/drawHelpers";

const NERVE_WIDTH = 84;
const NERVE_HEIGHT = 34;
const NERVE_DRIFT_SPEED = 10; // 신경은 다른 장애물보다 훨씬 느리게, 거의 고정된 느낌으로 움직입니다.

const INFLAMMATION_RADIUS = 22;

// 장애물 스폰 시 실제 충돌 판정 크기와 동일한 값을 참조할 수 있도록 내보냅니다.
// (MainGameScene의 경로 확보 검사가 여기 적힌 크기와 어긋나면 안전 지대 계산이 틀어집니다.)
export const NERVE_FOOTPRINT = {
  halfWidth: (NERVE_WIDTH * 1.1) / 2,
  halfHeight: (NERVE_HEIGHT * 1.8) / 2,
};
export const INFLAMMATION_FOOTPRINT_RADIUS = INFLAMMATION_RADIUS;

// 염증 시각 표현 중 세균 캐릭터 이미지가 선택될 확률 (나머지는 기존 도형 덩어리)
const GERM_VARIANT_CHANCE = 0;

// 신경은 아직 Phaser Graphics 도형이고, 염증은 도형/이미지 스프라이트를 무작위로 섞어 씁니다.
// 추후 이미지를 더 추가할 때는 각 create*() 함수 안의 draw*() 헬퍼만 늘리면 되고,
// 이동/충돌 로직은 그대로 재사용할 수 있습니다.

function randomVelocity(speed) {
  const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}

function buildNerveMainPoints() {
  const start = { x: -NERVE_WIDTH / 2, y: 0 };
  const control = { x: -NERVE_WIDTH * 0.15, y: -NERVE_HEIGHT };
  const curveEnd = { x: NERVE_WIDTH * 0.15, y: NERVE_HEIGHT * 0.6 };
  const straightEnd = { x: NERVE_WIDTH / 2, y: -NERVE_HEIGHT * 0.3 };
  const points = sampleQuadraticBezier(start, control, curveEnd, 10);
  points.push(straightEnd);
  return points;
}

// 신경: 굵은 본선 + 작은 가지 1~2개로 이루어진 신경 다발. 가장 위험해 보이도록
// 진한 코랄·버건디 톤과 맥박치는 밝기 애니메이션을 사용합니다.
export function createNerve(scene, x, y) {
  const container = scene.add.container(x, y);
  container.setDepth(DEPTH.obstacle);

  const mainPoints = buildNerveMainPoints();
  const branchOrigin = mainPoints[7];

  const glow = scene.add.graphics();
  drawGlowLayers(glow, 0, 0, NERVE_WIDTH, NERVE_HEIGHT, COLORS.nerveGlow, 2, 0.14);

  const warning = scene.add.graphics();
  warning.lineStyle(1.5, 0xff5377, 0.48);
  warning.strokeEllipse(0, 0, NERVE_WIDTH + 18, NERVE_HEIGHT + 20);

  const line = scene.add.graphics();
  line.lineStyle(9, COLORS.nerveLine, 1);
  strokePointsPath(line, mainPoints);
  line.lineStyle(4, COLORS.nerveLine, 1);
  line.beginPath();
  line.moveTo(branchOrigin.x, branchOrigin.y);
  line.lineTo(branchOrigin.x - NERVE_WIDTH * 0.12, branchOrigin.y - NERVE_HEIGHT * 0.5);
  line.strokePath();
  line.beginPath();
  line.moveTo(branchOrigin.x, branchOrigin.y);
  line.lineTo(branchOrigin.x + NERVE_WIDTH * 0.08, branchOrigin.y + NERVE_HEIGHT * 0.45);
  line.strokePath();

  const core = scene.add.graphics();
  core.lineStyle(3, COLORS.nerveCore, 0.85);
  strokePointsPath(core, mainPoints);

  // 맥박처럼 밝아지는 오버레이 (본선과 같은 경로를 더 밝은 색으로 덧그려 alpha만 반복)
  const pulse = scene.add.graphics();
  pulse.lineStyle(9, COLORS.nervePulse, 1);
  strokePointsPath(pulse, mainPoints);
  pulse.setAlpha(0);

  container.add([glow, warning, line, core, pulse]);

  scene.tweens.add({
    targets: pulse,
    alpha: { from: 0, to: 0.6 },
    duration: 850,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });
  scene.tweens.add({ targets: warning, scale: { from: 0.86, to: 1.14 }, alpha: { from: 0.8, to: 0.12 }, duration: 1100, repeat: -1, ease: "Sine.Out" });

  scene.physics.add.existing(container);
  container.body.setSize(NERVE_WIDTH * 1.1, NERVE_HEIGHT * 1.8);
  container.body.setOffset(-NERVE_WIDTH * 0.55, -NERVE_HEIGHT * 0.9);
  container.body.setCollideWorldBounds(true);
  container.body.setBounce(1, 1);

  const { vx, vy } = randomVelocity(NERVE_DRIFT_SPEED);
  container.body.setVelocity(vx, vy);

  container.obstacleType = OBSTACLE_TYPES.NERVE;
  return container;
}

// 염증 도형 덩어리 (원 여러 개를 겹친 울퉁불퉁한 형태)
function drawInflammationBlob(scene, r) {
  const body = scene.add.graphics();
  body.fillStyle(COLORS.inflammationBody, 1);
  body.fillCircle(0, 0, r);
  body.fillCircle(-r * 0.55, r * 0.35, r * 0.55);
  body.fillCircle(r * 0.5, -r * 0.35, r * 0.48);
  body.fillCircle(r * 0.4, r * 0.5, r * 0.4);

  body.fillStyle(COLORS.inflammationDark, 0.35);
  body.fillCircle(r * 0.12, r * 0.2, r * 0.5);

  body.fillStyle(COLORS.inflammationCore, 0.85);
  body.fillCircle(-r * 0.28, -r * 0.28, r * 0.32);

  body.fillStyle(COLORS.inflammationDot, 0.55);
  body.fillCircle(r * 0.62, r * 0.05, 3);
  body.fillCircle(-r * 0.1, r * 0.62, 2.5);
  body.fillCircle(r * 0.1, -r * 0.62, 2.5);

  return body;
}

// 염증 세균 캐릭터 이미지 (이미지 안에 여백이 있어 반지름보다 넉넉하게 표시)
function drawGermSprite(scene, r) {
  const sprite = scene.add.sprite(0, 0, TEXTURE_KEYS.OBSTACLE_GERM);
  const displayHeight = r * 3.2;
  const displayWidth = displayHeight * (2 / 3);
  sprite.setDisplaySize(displayWidth, displayHeight);
  return sprite;
}

// 염증: 신경과 형태가 완전히 다르게 보이도록, 절반은 울퉁불퉁한 도형 덩어리로,
// 절반은 세균 캐릭터 이미지로 무작위 표시합니다. 천천히 확대·축소되는 맥박 효과는 공통입니다.
export function createInflammation(scene, x, y) {
  const r = INFLAMMATION_RADIUS;
  const container = scene.add.container(x, y);
  container.setDepth(DEPTH.obstacle);

  const glow = scene.add.graphics();
  drawGlowLayers(glow, 0, 0, r * 2, r * 2, COLORS.inflammationGlow, 2, 0.1);

  const warning = scene.add.graphics();
  warning.lineStyle(2, 0xff5a72, 0.55);
  warning.strokeCircle(0, 0, r + 10);

  const visual = Math.random() < GERM_VARIANT_CHANCE ? drawGermSprite(scene, r) : drawInflammationBlob(scene, r);

  container.add([glow, warning, visual]);

  scene.tweens.add({
    targets: container,
    scale: { from: 0.85, to: 1.2 },
    duration: 900,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });
  scene.tweens.add({ targets: warning, scale: { from: 0.8, to: 1.35 }, alpha: { from: 0.75, to: 0 }, duration: 820, repeat: -1, ease: "Sine.Out" });

  scene.physics.add.existing(container);
  container.body.setCircle(r);
  container.body.setOffset(-r, -r);
  container.body.setCollideWorldBounds(true);
  container.body.setBounce(1, 1);

  const { vx, vy } = randomVelocity(gameConfig.inflammationSpeed);
  container.body.setVelocity(vx, vy);

  container.obstacleType = OBSTACLE_TYPES.INFLAMMATION;
  return container;
}
