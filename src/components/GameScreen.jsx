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
    progress: 0,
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
  const timeLabel = isMemorizePhase ? "경로 스캔 중" : `${hud.timeLeft}s`;
  const isDanger = !isMemorizePhase && hud.timeLeft <= 7;

  return (
    <section className={`screen game-screen${isDanger ? " is-danger" : ""}`} aria-label="사랑니 탈출 게임 화면">
      <div className="game-topline"><span>WISDOM TOOTH // ESCAPE</span><b>EXIT ↑</b></div>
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

      <div className="progress-track" aria-label={`탈출 진행도 ${hud.progress || 0}%`}>
        <span style={{ width: `${hud.progress || 0}%` }} />
        <i style={{ left: `${hud.progress || 0}%` }}>🦷</i>
      </div>

      <div className="game-board">
        <div className="game-canvas-wrap" ref={containerRef} />
        {isMemorizePhase && (
          <div className="memory-copy" aria-live="polite">
            <small>ROUTE SCAN</small>
            <strong>장애물 위치를 기억하세요!</strong>
            <span>잠시 후 장애물이 보이지 않게 됩니다.</span>
          </div>
        )}
        {hud.isSlowed && (
          <div className="hud-slow-badge" role="status">
            🐌 이동 속도 감소 중
          </div>
        )}
      </div>
      <p className="control-hint">누른 곳을 향해 이동 · 방향키 / WASD</p>
    </section>
  );
}

export default GameScreen;
