import Phaser from "phaser";
import { COLORS, DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const WALL_BASE_WIDTH = 52;
const WALL_WOBBLE = 16;
const WALL_WAVES = 4;

function buildWallInnerPoints(worldWidth, worldHeight, side) {
  const steps = 20;
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = t * worldHeight;
    const phase = side === "left" ? 0 : Math.PI;
    const wobble = Math.sin(t * Math.PI * WALL_WAVES + phase) * WALL_WOBBLE;
    const inner = WALL_BASE_WIDTH + wobble;
    points.push({ x: side === "left" ? inner : worldWidth - inner, y });
  }
  return points;
}

// 잇몸 속 통로 배경: 중앙 통로(밝은 살구색) + 좌우 잇몸 벽(코랄 핑크, 굴곡진 형태)
export function createBackground(scene) {
  const { worldWidth, worldHeight } = gameConfig;

  // 중앙 통로: 위쪽이 살짝 더 밝은 세로 그라데이션
  const pathway = scene.add.graphics();
  pathway.setDepth(DEPTH.background);
  pathway.fillGradientStyle(
    COLORS.pathwayTop,
    COLORS.pathwayTop,
    COLORS.pathwayBottom,
    COLORS.pathwayBottom,
    1
  );
  pathway.fillRect(0, 0, worldWidth, worldHeight);

  // 좌우 잇몸 벽 (굴곡진 폴리곤)
  const walls = scene.add.graphics();
  walls.setDepth(DEPTH.wallDetail);

  const leftPoints = buildWallInnerPoints(worldWidth, worldHeight, "left");
  const rightPoints = buildWallInnerPoints(worldWidth, worldHeight, "right");

  walls.fillStyle(COLORS.gumWall, 1);
  walls.fillPoints([{ x: 0, y: 0 }, ...leftPoints, { x: 0, y: worldHeight }], true, true);
  walls.fillPoints([{ x: worldWidth, y: 0 }, ...rightPoints, { x: worldWidth, y: worldHeight }], true, true);

  // 벽 안쪽 가장자리에 옅은 그림자 라인을 그려 통로와의 경계를 강조합니다.
  walls.lineStyle(3, COLORS.gumWallShade, 0.5);
  strokeWallEdge(walls, leftPoints);
  strokeWallEdge(walls, rightPoints);

  // 벽면 하이라이트 점 패턴 (결정론적 의사난수 배치로 매번 동일하게 보이도록 함)
  const dots = scene.add.graphics();
  dots.setDepth(DEPTH.wallDetail);
  const rng = new Phaser.Math.RandomDataGenerator(["gum-wall-dots"]);
  for (let i = 0; i < 22; i += 1) {
    const onLeft = i % 2 === 0;
    const y = rng.between(10, worldHeight - 10);
    const wobble = Math.sin((y / worldHeight) * Math.PI * WALL_WAVES + (onLeft ? 0 : Math.PI)) * WALL_WOBBLE;
    const inner = WALL_BASE_WIDTH + wobble;
    const margin = 10;
    const x = onLeft
      ? rng.between(margin, Math.max(margin + 1, inner - margin))
      : worldWidth - rng.between(margin, Math.max(margin + 1, inner - margin));
    dots.fillStyle(COLORS.gumWallHighlight, 0.35);
    dots.fillCircle(x, y, rng.between(2, 4));
  }
}

function strokeWallEdge(graphics, points) {
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    graphics.lineTo(points[i].x, points[i].y);
  }
  graphics.strokePath();
}

// 좌/우 벽의 통로 안쪽 경계 x좌표(해당 y에서)를 반환합니다.
// 장애물 스폰 시 통로 밖(벽 안)에 배치되지 않도록 MainGameScene에서 사용합니다.
export function getPathwayBounds(worldWidth, worldHeight, y) {
  const t = Phaser.Math.Clamp(y / worldHeight, 0, 1);
  const leftWobble = Math.sin(t * Math.PI * WALL_WAVES) * WALL_WOBBLE;
  const rightWobble = Math.sin(t * Math.PI * WALL_WAVES + Math.PI) * WALL_WOBBLE;
  const left = WALL_BASE_WIDTH + leftWobble + 14;
  const right = worldWidth - (WALL_BASE_WIDTH + rightWobble + 14);
  return { left, right };
}
