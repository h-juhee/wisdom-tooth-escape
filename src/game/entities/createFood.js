import Phaser from "phaser";
import { COLORS, DEPTH, OBSTACLE_TYPES } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const FOOD_RADIUS = 12;

function buildBlobPoints(radius, irregularity, segments) {
  const points = [];
  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    const rr = radius * (1 - irregularity / 2 + Math.random() * irregularity);
    points.push({ x: Math.cos(angle) * rr, y: Math.sin(angle) * rr });
  }
  return points;
}

// 채소 잎 조각 (초록)
function drawLeaf(scene, radius) {
  const gfx = scene.add.graphics();
  gfx.fillStyle(COLORS.foodLeaf, 1);
  gfx.fillEllipse(0, 0, radius * 1.9, radius * 1.15);
  gfx.lineStyle(1.5, COLORS.foodLeafVein, 0.85);
  gfx.beginPath();
  gfx.moveTo(-radius * 0.85, 0);
  gfx.lineTo(radius * 0.85, 0);
  gfx.strokePath();
  gfx.rotation = Phaser.Math.DegToRad(-28);
  return gfx;
}

// 빵 부스러기 (노랑/갈색 울퉁불퉁한 조각)
function drawCrumb(scene, radius) {
  const gfx = scene.add.graphics();
  const points = buildBlobPoints(radius, 0.5, 8);
  gfx.fillStyle(COLORS.foodCrumb, 1);
  gfx.fillPoints(points, true, true);
  gfx.fillStyle(COLORS.foodCrumbDark, 0.6);
  gfx.fillCircle(radius * 0.15, radius * 0.1, radius * 0.35);
  return gfx;
}

// 고기·씨앗 조각 (주황 타원)
function drawSeed(scene, radius) {
  const gfx = scene.add.graphics();
  gfx.fillStyle(COLORS.foodSeed, 1);
  gfx.fillEllipse(0, 0, radius * 1.3, radius * 1.8);
  gfx.fillStyle(COLORS.foodSeedDark, 0.6);
  gfx.fillEllipse(-radius * 0.2, -radius * 0.3, radius * 0.5, radius * 0.7);
  return gfx;
}

const FOOD_VARIANTS = [drawLeaf, drawCrumb, drawSeed];

// 음식물: 채소 잎 / 빵 부스러기 / 고기·씨앗 조각 / 초콜릿 중 하나를 무작위로 그립니다.
// 닿으면 체력 대신 이동 속도만 잠시 감소시키는 가벼운 방해 요소입니다.
export function createFood(scene, x, y) {
  const container = scene.add.container(x, y);
  container.setDepth(DEPTH.obstacle);

  const drawVariant = Phaser.Utils.Array.GetRandom(FOOD_VARIANTS);
  const piece = drawVariant(scene, FOOD_RADIUS);
  const halo = scene.add.graphics();
  halo.lineStyle(1, 0xffc36c, 0.4);
  halo.strokeCircle(0, 0, FOOD_RADIUS + 6);
  container.add([halo, piece]);
  scene.tweens.add({ targets: halo, scale: { from: 0.85, to: 1.25 }, alpha: { from: 0.7, to: 0.08 }, duration: 1200, yoyo: true, repeat: -1 });

  scene.physics.add.existing(container);
  container.body.setCircle(FOOD_RADIUS);
  container.body.setOffset(-FOOD_RADIUS, -FOOD_RADIUS);
  container.body.setCollideWorldBounds(true);
  container.body.setBounce(1, 1);

  const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
  container.body.setVelocity(Math.cos(angle) * gameConfig.foodSpeed, Math.sin(angle) * gameConfig.foodSpeed);

  container.obstacleType = OBSTACLE_TYPES.FOOD;
  return container;
}
