// 아직 실제 분석 도구(GA4 등)는 연결되어 있지 않습니다.
// 나중에 GA4를 연결할 때는 이 함수 내부만 수정하면 됩니다.
// 개인정보나 사용자의 체크리스트 응답 원문은 외부로 전송하지 않습니다.
export function trackEvent(eventName, payload = {}) {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.log("[trackEvent]", eventName, payload);
  }
}
