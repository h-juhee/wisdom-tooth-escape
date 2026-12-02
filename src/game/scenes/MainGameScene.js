import Phaser from "phaser";
import { gameConfig } from "../../config/gameConfig";
import { COLORS, DEPTH, OBSTACLE_TYPES, TEXTURE_KEYS } from "../constants";
import { createPlayer } from "../entities/createPlayer";
import {
  createNerve,
  createInflammation,
  NERVE_FOOTPRINT,
  INFLAMMATION_FOOTPRINT_RADIUS,
} from "../entities/createObstacles";
import { createFood } from "../entities/createFood";
import { createBackground, getPathwayBounds } from "../entities/createBackground";
import { createExit } from "../entities/createExit";
import { createMemoryOverlay } from "../entities/createMemoryOverlay";
import playerToothUrl from "../../assets/player-tooth.png";
import foodChocolateUrl from "../../assets/food-chocolate.png";
import obstacleGermUrl from "../../assets/obstacle-germ.png";

const MAX_NERVES = 4;
const MAX_INFLAMMATIONS = 4;
const MAX_FOODS = 3;

// 장애물끼리 최소 이 거리 이상 떨어뜨려 스폰해, 도형이 서로 겹쳐 보이는 것을 방지합니다.
const MIN_OBSTACLE_DISTANCE = 60;
// 출구 바로 아래 / 캐릭터 시작 지점 주변은 스폰하지 않는 안전 구역입니다.
const EXIT_SAFE_MARGIN = 60;
const START_SAFE_MARGIN = 150;
const SPAWN_ATTEMPTS = 30;

// 경로 확보 검사(BFS)에 쓰는 격자 간격입니다. 플레이어 반지름(36)보다 훨씬 촘촘해야
// 실제로 지나갈 수 있는 틈을 놓치지 않습니다.
const PATH_GRID_STEP = 8;

// 게임 단계: memorizing(장애물 공개) -> countdown(3,2,1) -> playing(실제 플레이) -> finished(종료)
// 단계별로 이동/충돌/타이머를 이 값 하나로 통제합니다.
const PHASE = {
  MEMORIZING: "memorizing",
  COUNTDOWN: "countdown",
  PLAYING: "playing",
  FINISHED: "finished",
};

export class MainGameScene extends Phaser.Scene {
  constructor() {
    super("MainGameScene");
  }

  init(data) {
    this.hospitalConfig = data.hospitalConfig;
    this.callbacks = data.callbacks || {};
    this.reduceMotion = Boolean(data.reduceMotion);

    this.phase = PHASE.MEMORIZING;
    this.hintUsed = false;

    this.health = gameConfig.maxHealth;
    this.timeLeftMs = gameConfig.timeLimitSeconds * 1000;
    this.lastReportedSeconds = null;

    this.isSlowed = false;
    this.speedMultiplier = 1;
    this.nearExitShown = false;

    this.pointerActive = false;
    this.pointerTarget = { x: 0, y: 0 };

    this.slowTimerEvent = null;
    this.invincibleTimerEvent = null;
  }

  preload() {
    this.load.image(TEXTURE_KEYS.PLAYER, playerToothUrl);
    this.load.image(TEXTURE_KEYS.FOOD_CHOCOLATE, foodChocolateUrl);
    this.load.image(TEXTURE_KEYS.OBSTACLE_GERM, obstacleGermUrl);
  }

  create() {
    const { worldWidth, worldHeight, playerRadius } = gameConfig;

    this.cameras.main.setBackgroundColor(COLORS.pathwayTop);
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    createBackground(this);
    this.exit = createExit(this);
    this.createNearExitText();
    this.createHintText();

    this.player = createPlayer(this, worldWidth / 2, worldHeight - playerRadius - 24);
    this.player.container.body.setCollideWorldBounds(true);
    this.createTargetReticle();

    this.nerveGroup = this.physics.add.group();
    this.inflammationGroup = this.physics.add.group();
    this.foodGroup = this.physics.add.group();
    // 신경/염증만 기록합니다 (음식은 부딪혀도 탈출 자체를 막지 않으므로 경로 검사 대상에서 제외).
    this.hazardFootprints = [];

    this.physics.add.overlap(this.player.container, this.nerveGroup, this.handleHazardHit, null, this);
    this.physics.add.overlap(this.player.container, this.inflammationGroup, this.handleHazardHit, null, this);
    this.physics.add.overlap(this.player.container, this.foodGroup, this.handleFoodHit, null, this);
    this.physics.add.overlap(this.player.container, this.exit.zone, this.handleSuccess, null, this);

    this.setupInput();
    this.spawnInitialObstacles();

    this.memoryOverlay = createMemoryOverlay(this, { reduceMotion: this.reduceMotion });

    this.reportHud(true);
    this.startMemorizeSequence();
  }

  createNearExitText() {
    const { worldWidth, exitZoneHeight } = gameConfig;
    this.nearExitText = this.add.text(worldWidth / 2, exitZoneHeight + 46, "거의 다 왔어요!", {
      fontFamily: "sans-serif",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#4f9fd6",
      stroke: "#ffffff",
      strokeThickness: 4,
    });
    this.nearExitText.setOrigin(0.5).setResolution(3);
    this.nearExitText.setDepth(DEPTH.effect);
    this.nearExitText.setAlpha(0);
  }

  createHintText() {
    const { worldWidth, exitZoneHeight } = gameConfig;
    this.hintText = this.add.text(worldWidth / 2, exitZoneHeight + 92, "마지막 힌트!", {
      fontFamily: "sans-serif",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#d6244c",
      stroke: "#ffffff",
      strokeThickness: 4,
    });
    this.hintText.setOrigin(0.5).setResolution(3);
    this.hintText.setDepth(DEPTH.effect);
    this.hintText.setAlpha(0);
  }

  setupInput() {
    this.input.on("pointerdown", this.handlePointerDown, this);
    this.input.on("pointermove", this.handlePointerMove, this);
    this.input.on("pointerup", this.handlePointerUp, this);
    this.input.on("pointerupoutside", this.handlePointerUp, this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasdKeys = this.input.keyboard.addKeys("W,A,S,D");

    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.W,
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.S,
      Phaser.Input.Keyboard.KeyCodes.D,
    ]);
  }

  createTargetReticle() {
    this.targetReticle = this.add.graphics().setDepth(DEPTH.effect).setAlpha(0);
    this.targetReticle.lineStyle(2, 0xffffff, 0.75);
    this.targetReticle.strokeCircle(0, 0, 12);
    this.targetReticle.lineStyle(1, 0xff6685, 0.8);
    this.targetReticle.beginPath();
    this.targetReticle.moveTo(-17, 0); this.targetReticle.lineTo(-7, 0);
    this.targetReticle.moveTo(17, 0); this.targetReticle.lineTo(7, 0);
    this.targetReticle.moveTo(0, -17); this.targetReticle.lineTo(0, -7);
    this.targetReticle.moveTo(0, 17); this.targetReticle.lineTo(0, 7);
    this.targetReticle.strokePath();
  }

  handlePointerDown(pointer) {
    this.pointerActive = true;
    this.pointerTarget.x = pointer.x;
    this.pointerTarget.y = pointer.y;
    if (this.phase === PHASE.PLAYING) {
      this.tweens.killTweensOf(this.targetReticle);
      this.targetReticle.setPosition(pointer.x, pointer.y).setScale(1.4).setAlpha(0.9);
      this.tweens.add({ targets: this.targetReticle, scale: 0.85, alpha: 0.2, duration: 380, ease: "Cubic.Out" });
    }
  }

  handlePointerMove(pointer) {
    if (!this.pointerActive) return;
    this.pointerTarget.x = pointer.x;
    this.pointerTarget.y = pointer.y;
    this.targetReticle.setPosition(pointer.x, pointer.y);
  }

  handlePointerUp() {
    this.pointerActive = false;
    this.tweens.add({ targets: this.targetReticle, alpha: 0, duration: 180 });
  }

  // ===== 기억력 단계 시퀀스 =====

  startMemorizeSequence() {
    this.phase = PHASE.MEMORIZING;
    this.showAllObstaclesInstant();
    this.memoryOverlay.setMemorizeText();
    this.memoryOverlay.setVisible(true);
    this.reportHud(true);

    this.time.delayedCall(gameConfig.memoryPreviewDuration, () => this.startCountdown());
  }

  startCountdown() {
    this.phase = PHASE.COUNTDOWN;
    this.reportHud(true);

    let count = 3;
    this.memoryOverlay.setCountdown(count);

    const tick = () => {
      count -= 1;
      if (count <= 0) {
        this.startFadeOutObstacles();
        return;
      }
      this.memoryOverlay.setCountdown(count);
      this.time.delayedCall(gameConfig.countdownStepDuration, tick);
    };

    this.time.delayedCall(gameConfig.countdownStepDuration, tick);
  }

  startFadeOutObstacles() {
    this.memoryOverlay.setVisible(false);
    this.fadeAllObstaclesTo(gameConfig.hiddenObstacleAlpha, gameConfig.memoryFadeDuration);
    this.time.delayedCall(gameConfig.memoryFadeDuration, () => this.showStartAnnounce());
  }

  showStartAnnounce() {
    this.memoryOverlay.setStartText();
    this.memoryOverlay.setVisible(true);
    this.time.delayedCall(gameConfig.startAnnounceDuration, () => this.beginPlaying());
  }

  beginPlaying() {
    this.memoryOverlay.setVisible(false);
    this.phase = PHASE.PLAYING;
    this.reportHud(true);
  }

  // ===== 장애물 표시/숨김 유틸 =====

  forEachObstacleContainer(callback) {
    [this.nerveGroup, this.inflammationGroup, this.foodGroup].forEach((group) => {
      group.getChildren().forEach(callback);
    });
  }

  // 개별 장애물에 걸려 있는 재표시용 타이머/트윈을 정리합니다.
  // (다시 부딪히거나 힌트가 겹쳐 발동될 때 alpha 상태가 꼬이지 않도록 항상 이 함수를 먼저 호출합니다.)
  clearObstacleRevealState(container) {
    if (container._revealHideTimer) {
      container._revealHideTimer.remove(false);
      container._revealHideTimer = null;
    }
    if (container._revealFadeTween) {
      container._revealFadeTween.stop();
      container._revealFadeTween = null;
    }
  }

  showAllObstaclesInstant() {
    this.forEachObstacleContainer((container) => {
      this.clearObstacleRevealState(container);
      container.alpha = 1;
    });
  }

  fadeAllObstaclesTo(alpha, duration) {
    this.forEachObstacleContainer((container) => {
      this.clearObstacleRevealState(container);
      container._revealFadeTween = this.tweens.add({
        targets: container,
        alpha,
        duration,
        onComplete: () => {
          container._revealFadeTween = null;
        },
      });
    });
  }

  // 충돌한 장애물 하나만 즉시 선명하게 보여주고, duration 이후 다시 희미하게 되돌립니다.
  revealObstacle(container, duration) {
    this.clearObstacleRevealState(container);
    container.alpha = 1;
    container._revealHideTimer = this.time.delayedCall(duration, () => {
      container._revealHideTimer = null;
      if (this.phase !== PHASE.PLAYING) return;
      container._revealFadeTween = this.tweens.add({
        targets: container,
        alpha: gameConfig.hiddenObstacleAlpha,
        duration: 250,
        onComplete: () => {
          container._revealFadeTween = null;
        },
      });
    });
  }

  // 체력이 1개만 남으면 한 게임당 한 번, 전체 장애물을 잠깐 다시 보여줍니다.
  triggerLastHealthHint() {
    if (this.hintUsed) return;
    this.hintUsed = true;

    this.showAllObstaclesInstant();
    this.tweens.killTweensOf(this.hintText);
    this.tweens.add({ targets: this.hintText, alpha: 1, duration: 200 });

    this.time.delayedCall(gameConfig.lastHealthHintDuration, () => {
      this.tweens.killTweensOf(this.hintText);
      this.tweens.add({ targets: this.hintText, alpha: 0, duration: 300 });
      if (this.phase !== PHASE.PLAYING) return;
      this.fadeAllObstaclesTo(gameConfig.hiddenObstacleAlpha, 300);
    });
  }

  // ===== 장애물 스폰 (게임 시작 시 한 번에 배치, 플레이 중 추가 스폰 없음) =====

  spawnInitialObstacles() {
    for (let i = 0; i < MAX_NERVES; i += 1) {
      this.spawnObstacle(OBSTACLE_TYPES.NERVE);
    }
    for (let i = 0; i < MAX_INFLAMMATIONS; i += 1) {
      this.spawnObstacle(OBSTACLE_TYPES.INFLAMMATION);
    }
    for (let i = 0; i < MAX_FOODS; i += 1) {
      this.spawnObstacle(OBSTACLE_TYPES.FOOD);
    }
  }

  getSpawnYRange() {
    const { worldHeight, exitZoneHeight } = gameConfig;
    const topLimit = exitZoneHeight + EXIT_SAFE_MARGIN;
    const bottomLimit = worldHeight - START_SAFE_MARGIN;
    return { topLimit, bottomLimit };
  }

  // 모든 기존 장애물(종류 무관)과 최소 거리를 두고, 통로 폭 안쪽에,
  // 출구/시작 지점 안전 구역을 피해 스폰 위치를 찾습니다.
  // 신경/염증은 추가로, 이 위치에 배치해도 출구까지 지나갈 틈이 남는지(BFS) 확인합니다.
  // 적당한 자리를 못 찾으면 null을 반환하고, 그 장애물은 건너뜁니다.
  findSpawnPosition(type) {
    const { worldWidth, worldHeight } = gameConfig;
    const { topLimit, bottomLimit } = this.getSpawnYRange();
    if (bottomLimit <= topLimit) return null;

    for (let attempt = 0; attempt < SPAWN_ATTEMPTS; attempt += 1) {
      const y = Phaser.Math.Between(topLimit, bottomLimit);
      const bounds = getPathwayBounds(worldWidth, worldHeight, y);
      const minX = bounds.left + 22;
      const maxX = bounds.right - 22;
      if (maxX <= minX) continue;

      const x = Phaser.Math.Between(minX, maxX);
      if (!this.isFarFromExistingObstacles(x, y)) continue;

      if (type === OBSTACLE_TYPES.NERVE || type === OBSTACLE_TYPES.INFLAMMATION) {
        if (!this.hasNavigablePath({ type, x, y })) continue;
      }

      return { x, y };
    }
    return null;
  }

  isFarFromExistingObstacles(x, y) {
    const groups = [this.nerveGroup, this.inflammationGroup, this.foodGroup];
    for (const group of groups) {
      const children = group.getChildren();
      for (const child of children) {
        if (Phaser.Math.Distance.Between(x, y, child.x, child.y) < MIN_OBSTACLE_DISTANCE) {
          return false;
        }
      }
    }
    return true;
  }

  // 신경/염증은 기억 단계가 끝나면 투명해지지만 충돌 판정은 그대로 남기 때문에,
  // 배치 시점에 반드시 출구까지 갈 수 있는 틈(플레이어 반지름만큼의 여유 포함)이
  // 있어야 합니다. 장애물 몸체는 스폰 안전 구역 경계 너머로도 걸칠 수 있으므로,
  // 검사 범위는 안전 구역이 아니라 실제 플레이어 시작 위치 ~ 출구 전체로 잡습니다.
  hasNavigablePath(candidate) {
    const { worldWidth, worldHeight, playerRadius, exitZoneHeight } = gameConfig;
    const hazards = [...this.hazardFootprints, candidate];
    const startY = worldHeight - playerRadius - 24;
    const goalY = exitZoneHeight;

    const isBlocked = (x, y) => {
      const bounds = getPathwayBounds(worldWidth, worldHeight, y);
      if (x < bounds.left || x > bounds.right) return true;
      for (const h of hazards) {
        if (h.type === OBSTACLE_TYPES.NERVE) {
          const halfW = NERVE_FOOTPRINT.halfWidth + playerRadius;
          const halfH = NERVE_FOOTPRINT.halfHeight + playerRadius;
          if (Math.abs(x - h.x) < halfW && Math.abs(y - h.y) < halfH) return true;
        } else {
          const radius = INFLAMMATION_FOOTPRINT_RADIUS + playerRadius;
          if (Phaser.Math.Distance.Between(x, y, h.x, h.y) < radius) return true;
        }
      }
      return false;
    };

    const step = PATH_GRID_STEP;
    const key = (x, y) => `${Math.round(x / step)},${Math.round(y / step)}`;
    const visited = new Set();
    const queue = [];

    for (let x = 0; x <= worldWidth; x += step) {
      if (!isBlocked(x, startY)) {
        const k = key(x, startY);
        if (!visited.has(k)) {
          visited.add(k);
          queue.push({ x, y: startY });
        }
      }
    }

    let head = 0;
    while (head < queue.length) {
      const { x, y } = queue[head];
      head += 1;
      if (y <= goalY) return true;

      const neighbors = [
        { x: x + step, y },
        { x: x - step, y },
        { x, y: y + step },
        { x, y: y - step },
      ];
      for (const next of neighbors) {
        if (next.x < 0 || next.x > worldWidth) continue;
        if (next.y < 0 || next.y > worldHeight) continue;
        const k = key(next.x, next.y);
        if (visited.has(k)) continue;
        if (isBlocked(next.x, next.y)) continue;
        visited.add(k);
        queue.push(next);
      }
    }
    return false;
  }

  spawnObstacle(type) {
    const position = this.findSpawnPosition(type);
    if (!position) return;
    const { x, y } = position;

    if (type === OBSTACLE_TYPES.NERVE) {
      if (this.nerveGroup.getLength() >= MAX_NERVES) return;
      this.nerveGroup.add(createNerve(this, x, y));
      this.hazardFootprints.push({ type, x, y });
    } else if (type === OBSTACLE_TYPES.INFLAMMATION) {
      if (this.inflammationGroup.getLength() >= MAX_INFLAMMATIONS) return;
      this.inflammationGroup.add(createInflammation(this, x, y));
      this.hazardFootprints.push({ type, x, y });
    } else if (type === OBSTACLE_TYPES.FOOD) {
      if (this.foodGroup.getLength() >= MAX_FOODS) return;
      this.foodGroup.add(createFood(this, x, y));
    }
  }

  // ===== 충돌 처리 =====

  handleHazardHit(_player, obstacleContainer) {
    if (this.phase !== PHASE.PLAYING || this.player.isInvincible) return;

    this.health -= 1;
    this.player.playHitEffect();
    if (!this.reduceMotion) {
      this.cameras.main.shake(140, 0.009);
      this.cameras.main.flash(90, 255, 78, 103, false);
    }
    this.player.setInvincible(true);
    this.revealObstacle(obstacleContainer, gameConfig.hitRevealDuration);
    this.reportHud(true);

    if (this.invincibleTimerEvent) {
      this.invincibleTimerEvent.remove(false);
    }
    this.invincibleTimerEvent = this.time.delayedCall(gameConfig.invincibilityDurationMs, () => {
      if (this.phase !== PHASE.PLAYING) return;
      this.player.setInvincible(false);
      this.invincibleTimerEvent = null;
    });

    if (this.health === 1) {
      this.triggerLastHealthHint();
    }

    if (this.health <= 0) {
      this.handleFail();
    }
  }

  handleFoodHit(_player, foodContainer) {
    if (this.phase !== PHASE.PLAYING || foodContainer._consumed) return;
    foodContainer._consumed = true;

    this.clearObstacleRevealState(foodContainer);
    foodContainer.alpha = 1;

    this.isSlowed = true;
    this.speedMultiplier = gameConfig.slowSpeedMultiplier;
    this.reportHud(true);

    if (this.slowTimerEvent) {
      this.slowTimerEvent.remove(false);
    }
    this.slowTimerEvent = this.time.delayedCall(gameConfig.slowDurationMs, () => {
      if (this.phase !== PHASE.PLAYING) return;
      this.isSlowed = false;
      this.speedMultiplier = 1;
      this.slowTimerEvent = null;
      this.reportHud(true);
    });

    // 잠깐 보여준 뒤 기존 방식대로 제거합니다.
    this.time.delayedCall(gameConfig.hitRevealDuration, () => {
      this.foodGroup.remove(foodContainer, true, true);
    });
  }

  handleSuccess() {
    if (this.phase !== PHASE.PLAYING) return;
    this.finishGame("success");
  }

  handleFail() {
    if (this.phase !== PHASE.PLAYING) return;
    this.finishGame("fail");
  }

  finishGame(result) {
    this.phase = PHASE.FINISHED;

    const elapsedSeconds = Math.min(
      gameConfig.timeLimitSeconds,
      Math.round(gameConfig.timeLimitSeconds - this.timeLeftMs / 1000)
    );

    this.physics.pause();
    this.time.removeAllEvents();
    this.input.off("pointerdown", this.handlePointerDown, this);
    this.input.off("pointermove", this.handlePointerMove, this);
    this.input.off("pointerup", this.handlePointerUp, this);
    this.input.off("pointerupoutside", this.handlePointerUp, this);

    if (this.callbacks.onGameEnd) {
      this.callbacks.onGameEnd({
        result,
        elapsedSeconds: Math.max(0, elapsedSeconds),
        remainingHealth: Math.max(0, this.health),
      });
    }
  }

  reportHud(force) {
    const seconds = Math.max(0, Math.ceil(this.timeLeftMs / 1000));
    if (!force && seconds === this.lastReportedSeconds) {
      return;
    }
    this.lastReportedSeconds = seconds;

    if (this.callbacks.onHudUpdate) {
      this.callbacks.onHudUpdate({
        timeLeft: seconds,
        health: Math.max(0, this.health),
        isSlowed: this.isSlowed,
        phase: this.phase,
        progress: this.player
          ? Math.round(Phaser.Math.Clamp(1 - this.player.container.y / gameConfig.worldHeight, 0, 1) * 100)
          : 0,
      });
    }
  }

  updateMovementFromInput() {
    let vx = 0;
    let vy = 0;

    if (this.pointerActive) {
      const px = this.player.container.x;
      const py = this.player.container.y;
      const dx = this.pointerTarget.x - px;
      const dy = this.pointerTarget.y - py;
      const distance = Math.hypot(dx, dy);
      if (distance > 4) {
        vx = (dx / distance) * gameConfig.playerSpeed * this.speedMultiplier;
        vy = (dy / distance) * gameConfig.playerSpeed * this.speedMultiplier;
      }
    } else {
      let dirX = 0;
      let dirY = 0;
      if (this.cursors.left.isDown || this.wasdKeys.A.isDown) dirX -= 1;
      if (this.cursors.right.isDown || this.wasdKeys.D.isDown) dirX += 1;
      if (this.cursors.up.isDown || this.wasdKeys.W.isDown) dirY -= 1;
      if (this.cursors.down.isDown || this.wasdKeys.S.isDown) dirY += 1;

      if (dirX !== 0 || dirY !== 0) {
        const length = Math.hypot(dirX, dirY);
        vx = (dirX / length) * gameConfig.playerSpeed * this.speedMultiplier;
        vy = (dirY / length) * gameConfig.playerSpeed * this.speedMultiplier;
      }
    }

    this.player.setVelocity(vx, vy);
  }

  checkNearExit() {
    if (this.nearExitShown || this.phase !== PHASE.PLAYING) return;
    if (this.player.container.y <= gameConfig.exitZoneHeight + gameConfig.exitNearThreshold) {
      this.nearExitShown = true;
      this.exit.setNear();
      this.tweens.add({
        targets: this.nearExitText,
        alpha: { from: 0, to: 1 },
        duration: 300,
        yoyo: true,
        hold: 900,
        onComplete: () => {
          this.nearExitText.setAlpha(0);
        },
      });
    }
  }

  update(time, delta) {
    if (this.phase !== PHASE.PLAYING) return;

    this.timeLeftMs -= delta;
    if (this.timeLeftMs <= 0) {
      this.timeLeftMs = 0;
      this.updateMovementFromInput();
      this.reportHud(true);
      this.handleFail();
      return;
    }

    this.updateMovementFromInput();
    this.checkNearExit();
    this.reportHud();
  }
}
