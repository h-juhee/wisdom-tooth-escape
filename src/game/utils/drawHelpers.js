// 여러 엔티티(신경/염증/출구 등)가 공통으로 쓰는 Graphics 드로잉 헬퍼입니다.
// Phaser.GameObjects.Graphics에는 canvas의 quadraticCurveTo/bezierCurveTo,
// 실제 radial gradient가 없으므로 여기서는 점을 직접 샘플링하거나
// 반투명 도형을 겹쳐 그리는 방식으로 비슷한 느낌을 만듭니다.

// 2차 베지어 곡선을 선분으로 근사할 점 목록을 만듭니다.
export function sampleQuadraticBezier(start, control, end, segments = 10) {
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const mt = 1 - t;
    points.push({
      x: mt * mt * start.x + 2 * mt * t * control.x + t * t * end.x,
      y: mt * mt * start.y + 2 * mt * t * control.y + t * t * end.y,
    });
  }
  return points;
}

// beginPath → moveTo → lineTo... → strokePath 를 점 배열로부터 그려줍니다.
export function strokePointsPath(graphics, points) {
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    graphics.lineTo(points[i].x, points[i].y);
  }
  graphics.strokePath();
}

// 반투명 타원을 여러 겹 겹쳐 그려 은은한 글로우 효과를 만듭니다.
export function drawGlowLayers(graphics, x, y, baseWidth, baseHeight, color, layers = 3, baseAlpha = 0.12) {
  for (let i = layers; i >= 1; i -= 1) {
    graphics.fillStyle(color, baseAlpha * i);
    graphics.fillEllipse(x, y, baseWidth + i * 16, baseHeight + i * 10);
  }
}

// 캐릭터/장애물 아래 깔리는 부드러운 그림자 타원입니다.
export function drawSoftShadow(graphics, x, y, width, height, color, alpha = 0.18) {
  graphics.fillStyle(color, alpha);
  graphics.fillEllipse(x, y, width, height);
}
