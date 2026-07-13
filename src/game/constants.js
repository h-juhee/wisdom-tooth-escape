// Phaser 렌더링에서 쓰는 색상/깊이 값입니다. 사랑니 캐릭터는 이미지 스프라이트를
// 사용하고, 장애물/배경/출구는 아직 Graphics 도형입니다. 이후 이미지로 교체할 때는
// entities/ 아래 각 create*() 함수의 렌더링 부분만 스프라이트 로딩 코드로 바꾸면 됩니다.
export const COLORS = {
  // 잇몸 벽 (중앙 통로보다 어두운 코랄 핑크)
  gumWall: 0xe58ba0,
  gumWallShade: 0xcf6e88,
  gumWallHighlight: 0xffd6e2,

  // 중앙 이동 통로 (밝은 아이보리 핑크/살구색, 위쪽이 더 밝음)
  pathwayTop: 0xfff2ec,
  pathwayBottom: 0xffe0d6,

  // 출구 (잇몸이 벌어진 밝은 구멍)
  exitGlowOuter: 0xbfe4ff,
  exitCore: 0xfffdf7,
  exitRing: 0xd88a9c,
  exitArrow: 0x4f9fd6,

  // 사랑니 캐릭터 (이미지 스프라이트 사용, 피격/그림자 연출 색만 필요)
  playerHitFlash: 0xff8f8f,
  playerShadow: 0x7a3b46,

  // 신경 (가장 위험한 장애물, 진한 코랄·버건디)
  nerveCore: 0x8e1638,
  nerveLine: 0xc22c52,
  nervePulse: 0xff7a92,
  nerveGlow: 0x8e1638,

  // 염증 (선명한 붉은색, 울퉁불퉁한 형태)
  inflammationBody: 0xff4b4b,
  inflammationDark: 0xd22f2f,
  inflammationCore: 0xffb3ad,
  inflammationDot: 0xb81e1e,
  inflammationGlow: 0xff6b6b,

  // 음식물 (초록/노랑/주황 3종)
  foodLeaf: 0x7cb342,
  foodLeafVein: 0x4f7a28,
  foodCrumb: 0xc9973a,
  foodCrumbDark: 0x9c6f26,
  foodSeed: 0xff9e4a,
  foodSeedDark: 0xd97a2b,
};

export const DEPTH = {
  background: 0,
  wallDetail: 1,
  exit: 2,
  obstacleShadow: 4,
  obstacle: 5,
  playerShadow: 8,
  player: 10,
  effect: 20,
  overlay: 30,
};

export const OBSTACLE_TYPES = {
  NERVE: "nerve",
  INFLAMMATION: "inflammation",
  FOOD: "food",
};

// Phaser 텍스처 로더에 등록할 때 쓰는 공용 키 값입니다.
export const TEXTURE_KEYS = {
  PLAYER: "player-tooth",
  FOOD_CHOCOLATE: "food-chocolate",
  OBSTACLE_GERM: "obstacle-germ",
};
