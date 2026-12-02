import { COLORS, DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";
import { drawGlowLayers } from "../utils/drawHelpers";

// 잇몸이 살짝 벌어진 형태의 출구(탈출구)를 그립니다.
// 파란 직사각형 대신 밝은 빛이 새어 나오는 구멍 + 위쪽 화살표로 표현합니다.
export function createExit(scene) {
  const { worldWidth, exitZoneHeight } = gameConfig;
  const centerX = worldWidth / 2;
  const centerY = exitZoneHeight * 0.52;
  const openingWidth = 108;
  const openingHeight = 54;

  const container = scene.add.container(centerX, centerY);
  container.setDepth(DEPTH.exit);

  const glow = scene.add.graphics();
  drawGlowLayers(glow, 0, 0, openingWidth, openingHeight, COLORS.exitGlowOuter, 3, 0.14);

  // 근접 시에만 잠깐 밝아지는 전용 레이어 (idle glow 트윈과 속성이 겹치지 않도록 분리)
  const nearFlash = scene.add.graphics();
  nearFlash.fillStyle(COLORS.exitGlowOuter, 0.5);
  nearFlash.fillEllipse(0, 0, openingWidth + 30, openingHeight + 20);
  nearFlash.setAlpha(0);

  const opening = scene.add.graphics();
  opening.fillStyle(COLORS.exitCore, 1);
  opening.fillEllipse(0, 0, openingWidth, openingHeight);
  opening.lineStyle(4, COLORS.exitRing, 0.55);
  opening.strokeEllipse(0, 0, openingWidth, openingHeight);

  const arrow = scene.add.graphics();
  arrow.fillStyle(COLORS.exitArrow, 0.9);
  arrow.fillTriangle(-11, 8, 11, 8, 0, -13);
  arrow.fillRoundedRect(-4, 6, 8, 12, 3);

  const label = scene.add.text(0, openingHeight / 2 + 16, "탈출구", {
    fontFamily: "sans-serif",
    fontSize: "13px",
    fontStyle: "bold",
    color: "#4f9fd6",
  });
  label.setOrigin(0.5).setResolution(3);

  container.add([glow, nearFlash, opening, arrow, label]);

  scene.tweens.add({
    targets: glow,
    scaleX: { from: 0.92, to: 1.1 },
    scaleY: { from: 0.92, to: 1.1 },
    alpha: { from: 0.85, to: 1 },
    duration: 1300,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });

  scene.tweens.add({
    targets: arrow,
    y: { from: 2, to: -4 },
    duration: 650,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });

  const zone = scene.add.zone(worldWidth / 2, exitZoneHeight / 2, worldWidth, exitZoneHeight);
  scene.physics.add.existing(zone, true);

  let nearTween = null;

  function setNear() {
    if (nearTween) return;
    nearTween = scene.tweens.add({
      targets: nearFlash,
      alpha: { from: 0, to: 0.8 },
      duration: 260,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        nearTween = null;
        nearFlash.setAlpha(0);
      },
    });
  }

  return { container, zone, setNear };
}
