import { DEPTH } from "../constants";
import { gameConfig } from "../../config/gameConfig";

const CARD_WIDTH_RATIO = 0.82;
const CARD_HEIGHT = 172;

// 암기 단계에서 화면 중앙에 표시되는 안내 카드입니다.
// 게임판 전체를 가리지 않도록 카드 크기를 제한하고, 뒤쪽 스크림은 아주 옅게 유지해
// 장애물이 카드 주변에서 계속 보이도록 합니다.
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
  scrim.fillStyle(0x2a1f22, 0.08);
  scrim.fillRect(-worldWidth / 2, -worldHeight / 2, worldWidth, worldHeight);

  const card = scene.add.graphics();
  card.fillStyle(0xffffff, 0.95);
  card.fillRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);
  card.lineStyle(2, 0xffe0d6, 1);
  card.strokeRoundedRect(-cardWidth / 2, -CARD_HEIGHT / 2, cardWidth, CARD_HEIGHT, 20);

  const title = scene.add.text(0, -CARD_HEIGHT / 2 + 42, "", {
    fontFamily: "sans-serif",
    fontSize: "19px",
    fontStyle: "bold",
    color: "#2b2b33",
    align: "center",
    wordWrap: { width: cardWidth - 28 },
  });
  title.setOrigin(0.5);

  const subtitle = scene.add.text(0, -CARD_HEIGHT / 2 + 78, "", {
    fontFamily: "sans-serif",
    fontSize: "13px",
    color: "#6b6b76",
    align: "center",
    wordWrap: { width: cardWidth - 28 },
  });
  subtitle.setOrigin(0.5);

  const countdownText = scene.add.text(0, 38, "", {
    fontFamily: "sans-serif",
    fontSize: "42px",
    fontStyle: "bold",
    color: "#5678e8",
  });
  countdownText.setOrigin(0.5);

  const startText = scene.add.text(0, 10, "", {
    fontFamily: "sans-serif",
    fontSize: "26px",
    fontStyle: "bold",
    color: "#5678e8",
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
