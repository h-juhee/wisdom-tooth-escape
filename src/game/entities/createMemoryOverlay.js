import { DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const CARD_WIDTH_RATIO = 0.68;
const CARD_HEIGHT = 132;
const TEXT_RESOLUTION = 3;

// 암기 단계에서 화면 중앙에 표시되는 안내 카드입니다.
// 장애물은 통로 중앙 대부분에 걸쳐 무작위로 배치되기 때문에, 카드를 완전 불투명하게
// 그리면 그 뒤 장애물이 통째로 가려질 수 있습니다. 그래서 카드 크기를 줄이고
// 반투명하게 처리해, 카드 뒤에 장애물이 있어도 은은하게 비쳐 보이도록 합니다.
// 텍스트는 흰색 외곽선(stroke)을 둘러 어떤 배경 위에서도 읽히게 합니다.
export function createMemoryOverlay(scene, options = {}) {
  const reduceMotion = Boolean(options.reduceMotion);
  const { worldWidth, worldHeight } = gameConfig;
  const centerX = worldWidth / 2;
  const centerY = worldHeight / 2;
  const cardWidth = worldWidth * CARD_WIDTH_RATIO;

  const container = scene.add.container(centerX, centerY);
  container.setDepth(DEPTH.overlay);

  // 화면을 어둡게 덮지 않는 아주 옅은 스크림 (장애물이 계속 보이도록 낮은 불투명도 유지)
  const card = scene.add.graphics();
  card.fillStyle(0x160d1d, 0);
  card.fillRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);
  card.lineStyle(0, 0xffffff, 0);
  card.strokeRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);

  const title = scene.add.text(0, -CARD_HEIGHT / 2 + 32, "", {
    fontFamily: "sans-serif",
    fontSize: "17px",
    fontStyle: "bold",
    color: "#2b2b33",
    align: "center",
    wordWrap: { width: cardWidth - 20 },
  });
  title.setOrigin(0.5).setResolution(TEXT_RESOLUTION).setVisible(false);

  const subtitle = scene.add.text(0, -CARD_HEIGHT / 2 + 60, "", {
    fontFamily: "sans-serif",
    fontSize: "12px",
    fontStyle: "bold",
    color: "#6b6b76",
    align: "center",
    wordWrap: { width: cardWidth - 20 },
  });
  subtitle.setOrigin(0.5).setResolution(TEXT_RESOLUTION).setVisible(false);

  const countdownText = scene.add.text(0, 20, "", {
    fontFamily: "sans-serif",
    fontSize: "54px",
    fontStyle: "bold",
    color: "#ff6483",
  });
  countdownText.setOrigin(0.5).setResolution(TEXT_RESOLUTION);

  const startText = scene.add.text(0, 6, "", {
    fontFamily: "sans-serif",
    fontSize: "22px",
    fontStyle: "bold",
    color: "#ffffff",
  });
  startText.setOrigin(0.5).setResolution(TEXT_RESOLUTION);

  container.add([card, title, subtitle, countdownText, startText]);

  function setMemorizeText() {
    title.setText("장애물 위치를 기억하세요!");
    subtitle.setText("잠시 후 장애물이 보이지 않게 됩니다.");
    countdownText.setText("");
    startText.setText("");
  }

  function setCountdown(value) {
    title.setText("장애물 위치를 기억하세요!");
    subtitle.setText("잠시 후 장애물이 보이지 않게 됩니다.");
    countdownText.setText(String(value));
    startText.setText("");

    if (reduceMotion) {
      countdownText.setScale(1);
      return;
    }
    scene.tweens.killTweensOf(countdownText);
    countdownText.setScale(0.7);
    scene.tweens.add({
      targets: countdownText,
      scale: { from: 0.7, to: 1 },
      duration: 220,
      ease: "Back.Out",
    });
  }

  function setStartText() {
    title.setText("");
    subtitle.setText("");
    countdownText.setText("");
    startText.setText("탈출 시작!");
  }

  function setVisible(visible) {
    container.setVisible(visible);
  }

  function destroy() {
    container.destroy();
  }

  return {
    container,
    setMemorizeText,
    setCountdown,
    setStartText,
    setVisible,
    destroy,
  };
}
