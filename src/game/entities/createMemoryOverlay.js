import { DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const CARD_WIDTH_RATIO = 0.68;
const CARD_HEIGHT = 132;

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
  const scrim = scene.add.graphics();
  scrim.fillStyle(0x2a1f22, 0.06);
  scrim.fillRect(-worldWidth / 2, -worldHeight / 2, worldWidth, worldHeight);

  const card = scene.add.graphics();
  card.fillStyle(0xffffff, 0.55);
  card.fillRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);
  card.lineStyle(2, 0xffffff, 0.9);
  card.strokeRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);

  const textStroke = { stroke: "#ffffff", strokeThickness: 5 };

  const title = scene.add.text(0, -CARD_HEIGHT / 2 + 32, "", {
    fontFamily: "sans-serif",
    fontSize: "17px",
    fontStyle: "bold",
    color: "#2b2b33",
    align: "center",
    wordWrap: { width: cardWidth - 20 },
    ...textStroke,
  });
  title.setOrigin(0.5);

  const subtitle = scene.add.text(0, -CARD_HEIGHT / 2 + 60, "", {
    fontFamily: "sans-serif",
    fontSize: "12px",
    fontStyle: "bold",
    color: "#6b6b76",
    align: "center",
    wordWrap: { width: cardWidth - 20 },
    ...textStroke,
    strokeThickness: 4,
  });
  subtitle.setOrigin(0.5);

  const countdownText = scene.add.text(0, 26, "", {
    fontFamily: "sans-serif",
    fontSize: "36px",
    fontStyle: "bold",
    color: "#5678e8",
    ...textStroke,
  });
  countdownText.setOrigin(0.5);

  const startText = scene.add.text(0, 6, "", {
    fontFamily: "sans-serif",
    fontSize: "22px",
    fontStyle: "bold",
    color: "#5678e8",
    ...textStroke,
  });
  startText.setOrigin(0.5);

  container.add([scrim, card, title, subtitle, countdownText, startText]);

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
