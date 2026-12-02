import Phaser from "phaser";
import { MainGameScene } from "./scenes/MainGameScene";
import { gameConfig } from "../config/gameConfig";

// Phaser.Game 인스턴스를 생성합니다.
// GameScreen 컴포넌트가 마운트될 때 호출하고, 언마운트될 때 game.destroy(true)로
// 완전히 제거해야 캔버스와 이벤트 리스너가 중복/잔존하지 않습니다.
export function createGame({ parent, hospitalConfig, callbacks, reduceMotion = false }) {
  const displayDensity = Math.min(Math.max(globalThis.devicePixelRatio || 1, 2), 3);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#ffe3e8",
    width: gameConfig.worldWidth,
    height: gameConfig.worldHeight,
    resolution: displayDensity,
    render: {
      antialias: true,
      roundPixels: false,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: "arcade",
      arcade: {
        debug: false,
      },
    },
    scene: [],
  });

  // autoStart=true와 함께 초기 데이터를 바로 전달해, 씬이 빈 데이터로
  // 먼저 시작된 뒤 다시 시작되는 이중 초기화를 피합니다.
  game.scene.add("MainGameScene", MainGameScene, true, { hospitalConfig, callbacks, reduceMotion });

  return game;
}
