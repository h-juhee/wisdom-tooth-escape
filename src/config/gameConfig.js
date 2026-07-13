// 게임 밸런스와 관련된 값을 한 곳에서 관리합니다.
// 난이도를 조정하고 싶다면 이 파일의 숫자만 바꾸면 됩니다.
export const gameConfig = {
  // 게임 영역 (세로형, 모바일 기준 좌표계)
  worldWidth: 400,
  worldHeight: 640,

  // 시간/체력 (암기 단계 시간은 별도이며 이 타이머에는 포함되지 않습니다)
  timeLimitSeconds: 24,
  maxHealth: 3,
  invincibilityDurationMs: 1000,

  // 기억력 단계 (게임 시작 직후 장애물을 잠깐 보여주고 숨기는 단계)
  memoryPreviewDuration: 3000, // 장애물을 그대로 보여주는 시간(ms)
  countdownStepDuration: 800, // 3, 2, 1 숫자 하나당 표시 시간(ms)
  memoryFadeDuration: 500, // 장애물이 서서히 희미해지는 시간(ms)
  startAnnounceDuration: 800, // "탈출 시작!" 문구가 표시되는 시간(ms)
  hiddenObstacleAlpha: 0, // 암기 시간이 끝난 뒤 장애물을 완전히 숨김 (0이면 흔적 없이 사라짐)
  hitRevealDuration: 700, // 충돌한 장애물이 다시 선명하게 보이는 시간(ms)
  lastHealthHintDuration: 1000, // 마지막 체력에서 전체 장애물을 다시 보여주는 시간(ms)

  // 플레이어 이동 (캐릭터가 화면의 주인공으로 보이도록 넉넉한 크기 사용)
  playerSpeed: 220,
  playerRadius: 36,

  // 음식물로 인한 속도 저하
  slowSpeedMultiplier: 0.45,
  slowDurationMs: 2500,

  // 출구
  exitZoneHeight: 70,
  exitNearThreshold: 160, // 이 거리 안으로 들어오면 "거의 다 왔어요" 안내

  // 장애물 속도
  inflammationSpeed: 40,
  foodSpeed: 55,
};
