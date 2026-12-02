import Phaser from "phaser";
import { COLORS, DEPTH, TEXTURE_KEYS } from "../constants";
import { gameConfig } from "../../config/gameConfig";
import { drawSoftShadow } from "../utils/drawHelpers";

const MAX_TILT_RAD = Phaser.Math.DegToRad(16);
const TILT_LERP = 0.18;
// 이미지에 팔다리를 뻗은 여백이 있어, 충돌 판정용 반지름보다 조금 더 크게 표시합니다.
const SPRITE_SIZE_FACTOR = 2.5;
const HIT_FLASH_DURATION_MS = 200;

// 사랑니 캐릭터: src/assets/player-tooth.png 이미지를 스프라이트로 표시합니다.
// 다른 이미지로 교체하려면 이 파일의 TEXTURE_KEYS.PLAYER 로드 경로
// (MainGameScene.preload())와 SPRITE_SIZE_FACTOR만 조정하면 됩니다.
//
// 구조: container(물리 바디, 위치 전담) > visual(회전/붐/피격 연출 전담) > 스프라이트
// 물리 바디가 매 프레임 덮어쓰는 container.x/y와, 연출용 트윈이 건드리는 값을
// 서로 다른 노드로 분리해 두 시스템이 같은 속성을 두고 충돌하지 않게 합니다.
export function createPlayer(scene, x, y) {
  const radius = gameConfig.playerRadius;
  const container = scene.add.container(x, y);
  container.setDepth(DEPTH.player);

  // 그림자 (visual과 분리: 붐 효과와 무관하게 바닥에 고정)
  const shadow = scene.add.graphics();
  drawSoftShadow(shadow, 0, radius * 1.55, radius * 1.5, radius * 0.55, COLORS.playerShadow, 0.16);

  const visual = scene.add.container(0, 0);

  const aura = scene.add.graphics();
  aura.fillStyle(0xffffff, 0.08);
  aura.fillCircle(0, 0, radius + 7);
  aura.lineStyle(2, 0xffd9e2, 0.55);
  aura.strokeCircle(0, 0, radius + 5);

  const sprite = scene.add.sprite(0, 0, TEXTURE_KEYS.PLAYER);
  const spriteSize = radius * SPRITE_SIZE_FACTOR;
  sprite.setDisplaySize(spriteSize, spriteSize);

  visual.add([aura, sprite]);
  container.add([shadow, visual]);

  scene.physics.add.existing(container);
  container.body.setCircle(radius);
  container.body.setOffset(-radius, -radius);
  container.body.setCollideWorldBounds(true);
  container.body.setBounce(0);

  // 정지 상태에서도 아주 작게 위아래로 움직이는 idle 효과
  scene.tweens.add({
    targets: visual,
    y: { from: -3, to: 3 },
    duration: 1400,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });
  scene.tweens.add({ targets: aura, scale: { from: 0.92, to: 1.12 }, alpha: { from: 0.8, to: 0.2 }, duration: 950, yoyo: true, repeat: -1, ease: "Sine.InOut" });

  let invincibleBlinkEvent = null;
  let hitFlashTimer = null;
  let isInvincible = false;

  function setVelocity(vx, vy) {
    container.body.setVelocity(vx, vy);

    const targetTilt = Phaser.Math.Clamp(vx / gameConfig.playerSpeed, -1, 1) * MAX_TILT_RAD;
    visual.rotation = Phaser.Math.Linear(visual.rotation, targetTilt, TILT_LERP);
  }

  function playHitEffect() {
    scene.tweens.add({
      targets: visual,
      x: { from: -7, to: 7 },
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        visual.x = 0;
      },
    });

    // 실루엣 전체를 붉게 채워 짧게 번쩍이는 피격 표시
    sprite.setTintFill(COLORS.playerHitFlash);
    if (hitFlashTimer) {
      hitFlashTimer.remove(false);
    }
    hitFlashTimer = scene.time.delayedCall(HIT_FLASH_DURATION_MS, () => {
      sprite.clearTint();
      hitFlashTimer = null;
    });
  }

  function setInvincible(active) {
    isInvincible = active;
    if (invincibleBlinkEvent) {
      invincibleBlinkEvent.remove(false);
      invincibleBlinkEvent = null;
    }
    if (active) {
      invincibleBlinkEvent = scene.time.addEvent({
        delay: 110,
        loop: true,
        callback: () => {
          visual.visible = !visual.visible;
        },
      });
    } else {
      visual.visible = true;
    }
  }

  function destroy() {
    if (invincibleBlinkEvent) {
      invincibleBlinkEvent.remove(false);
      invincibleBlinkEvent = null;
    }
    if (hitFlashTimer) {
      hitFlashTimer.remove(false);
      hitFlashTimer = null;
    }
    scene.tweens.killTweensOf(visual);
    container.destroy();
  }

  return {
    container,
    get isInvincible() {
      return isInvincible;
    },
    setVelocity,
    playHitEffect,
    setInvincible,
    destroy,
  };
}
