// 게임 밸런스와 관련된 값을 한 곳에서 관리합니다.
// 난이도를 조정하고 싶다면 이 파일의 숫자만 바꾸면 됩니다.
export const gameConfig = {
  // 게임 영역 (세로형, 모바일 기준 좌표계)
  worldWidth: 400,
  worldHeight: 640,

  // 시간/체력
  timeLimitSeconds: 30,
  maxHealth: 3,
  invincibilityDurationMs: 1000,

  // 플레이어 이동 (캐릭터가 화면의 주인공으로 보이도록 넉넉한 크기 사용)
  playerSpeed: 220,
  playerRadius: 36,

  // 음식물로 인한 속도 저하
  slowSpeedMultiplier: 0.45,
  slowDurationMs: 2500,

  // 출구
  exitZoneHeight: 70,
  exitNearThreshold: 160, // 이 거리 안으로 들어오면 "거의 다 왔어요" 안내

  // 장애물 스폰 간격(ms)
  nerveSpawnIntervalMs: 3200,
  inflammationSpawnIntervalMs: 2600,
  foodSpawnIntervalMs: 2000,

  // 장애물 속도
  inflammationSpeed: 40,
  foodSpeed: 55,
};
