import { useEffect, useRef, useState } from "react";
import { createGame } from "../game/createGame";
import { gameConfig } from "../config/gameConfig";

// Phaser는 게임 플레이만 담당합니다. 이 컴포넌트가 마운트될 때 Phaser.Game을 생성하고
// 언마운트될 때 완전히 파괴해, 캔버스나 이벤트 리스너가 남지 않도록 합니다.
function GameScreen({ hospitalConfig, onGameEnd }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);
  const onGameEndRef = useRef(onGameEnd);
  onGameEndRef.current = onGameEnd;

  const [hud, setHud] = useState({
    timeLeft: gameConfig.timeLimitSeconds,
    health: gameConfig.maxHealth,
    isSlowed: false,
    phase: "memorizing",
  });

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return undefined;
    }

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const game = createGame({
      parent: containerRef.current,
      hospitalConfig,
      reduceMotion,
      callbacks: {
        onHudUpdate: (nextHud) => setHud(nextHud),
        onGameEnd: (result) => {
          if (onGameEndRef.current) {
            onGameEndRef.current(result);
          }
        },
      },
    });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      if (gameRef.current === game) {
        gameRef.current = null;
      }
    };
  }, [hospitalConfig]);

  const hearts = Array.from({ length: gameConfig.maxHealth }, (_, index) => index < hud.health);
  const isMemorizePhase = hud.phase === "memorizing" || hud.phase === "countdown";
  const timeLabel = isMemorizePhase ? "기억하기" : `${hud.timeLeft}s`;

  return (
    <section className="screen game-screen" aria-label="사랑니 탈출 게임 화면">
      <div className="game-hud" role="status">
        <div className="hud-time">
          <span className="hud-time-icon" aria-hidden="true">
            {isMemorizePhase ? "🧠" : "⏱"}
          </span>
          <span className="hud-time-value">{timeLabel}</span>
        </div>
        <div className="hud-hearts" aria-label={`남은 체력 ${hud.health}`}>
          {hearts.map((filled, index) => (
            <span
              key={index}
              className={filled ? "heart heart-filled" : "heart heart-empty"}
              aria-hidden="true"
            >
              {filled ? "❤" : "🤍"}
            </span>
          ))}
        </div>
      </div>

      <div className="game-board">
        <div className="game-canvas-wrap" ref={containerRef} />
        {hud.isSlowed && (
          <div className="hud-slow-badge" role="status">
            🐌 이동 속도 감소 중
          </div>
        )}
      </div>
    </section>
  );
}

export default GameScreen;
