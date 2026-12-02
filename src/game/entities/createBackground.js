import Phaser from "phaser";
import { DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const WALL_BASE_WIDTH = 52;
const WALL_WOBBLE = 16;
const WALL_WAVES = 4;

function buildWallInnerPoints(worldWidth, worldHeight, side) {
  const points = [];
  for (let i = 0; i <= 28; i += 1) {
    const t = i / 28;
    const phase = side === "left" ? 0 : Math.PI;
    const inner = WALL_BASE_WIDTH + Math.sin(t * Math.PI * WALL_WAVES + phase) * WALL_WOBBLE;
    points.push({ x: side === "left" ? inner : worldWidth - inner, y: t * worldHeight });
  }
  return points;
}

export function createBackground(scene) {
  const { worldWidth, worldHeight } = gameConfig;
  const rng = new Phaser.Math.RandomDataGenerator(["living-gum-cave"]);
  const pathway = scene.add.graphics().setDepth(DEPTH.background);
  pathway.fillGradientStyle(0x241327, 0x241327, 0x4b2035, 0x4b2035, 1);
  pathway.fillRect(0, 0, worldWidth, worldHeight);
  pathway.fillStyle(0xffd9d3, 0.05);
  pathway.fillEllipse(worldWidth / 2, worldHeight / 2, 245, worldHeight * 1.12);

  for (let y = 105; y < worldHeight; y += 92) {
    const width = 72 + (y / worldHeight) * 85;
    pathway.lineStyle(1, 0xffa7b7, 0.12);
    pathway.strokeEllipse(worldWidth / 2, y, width, 18);
  }

  for (let i = 0; i < 18; i += 1) {
    const mote = scene.add.circle(rng.between(72, worldWidth - 72), rng.between(75, worldHeight - 15), rng.realInRange(1, 2.6), 0xffc2ce, rng.realInRange(0.12, 0.32));
    mote.setDepth(DEPTH.background + 0.4);
    scene.tweens.add({ targets: mote, y: mote.y - rng.between(16, 38), x: mote.x + rng.between(-8, 8), alpha: { from: mote.alpha, to: 0.04 }, duration: rng.between(1800, 3600), yoyo: true, repeat: -1, ease: "Sine.InOut" });
  }

  const walls = scene.add.graphics().setDepth(DEPTH.wallDetail);
  const leftPoints = buildWallInnerPoints(worldWidth, worldHeight, "left");
  const rightPoints = buildWallInnerPoints(worldWidth, worldHeight, "right");
  walls.fillGradientStyle(0x9f3157, 0xc94f70, 0x6e1d43, 0x8e2a51, 1);
  walls.fillPoints([{ x: 0, y: 0 }, ...leftPoints, { x: 0, y: worldHeight }], true, true);
  walls.fillPoints([{ x: worldWidth, y: 0 }, ...rightPoints, { x: worldWidth, y: worldHeight }], true, true);
  walls.lineStyle(8, 0xff829c, 0.22); strokeWallEdge(walls, leftPoints); strokeWallEdge(walls, rightPoints);
  walls.lineStyle(2, 0xffb2c0, 0.5); strokeWallEdge(walls, leftPoints); strokeWallEdge(walls, rightPoints);

  const detail = scene.add.graphics().setDepth(DEPTH.wallDetail + 0.1);
  for (const side of ["left", "right"]) {
    for (let i = 0; i < 9; i += 1) {
      const y = rng.between(20, worldHeight - 20);
      const x = side === "left" ? rng.between(8, 38) : rng.between(worldWidth - 38, worldWidth - 8);
      detail.fillStyle(0xffa0b1, rng.realInRange(0.16, 0.4)); detail.fillCircle(x, y, rng.between(2, 5));
      detail.lineStyle(1, 0x6f173b, 0.3); detail.beginPath(); detail.moveTo(x, y); detail.lineTo(x + (side === "left" ? 16 : -16), y + rng.between(-20, 20)); detail.strokePath();
    }
  }

  const vignette = scene.add.graphics().setDepth(DEPTH.effect - 1);
  vignette.fillStyle(0x130817, 0.25); vignette.fillRect(0, 0, 12, worldHeight); vignette.fillRect(worldWidth - 12, 0, 12, worldHeight);
}

function strokeWallEdge(graphics, points) {
  graphics.beginPath(); graphics.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) graphics.lineTo(points[i].x, points[i].y);
  graphics.strokePath();
}

export function getPathwayBounds(worldWidth, worldHeight, y) {
  const t = Phaser.Math.Clamp(y / worldHeight, 0, 1);
  const left = WALL_BASE_WIDTH + Math.sin(t * Math.PI * WALL_WAVES) * WALL_WOBBLE + 14;
  const right = worldWidth - (WALL_BASE_WIDTH + Math.sin(t * Math.PI * WALL_WAVES + Math.PI) * WALL_WOBBLE + 14);
  return { left, right };
}
