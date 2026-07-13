// 병원별 설정의 기본값(폴백)입니다.
// 새 병원을 추가할 때는 이 파일을 복사해 hospitals 폴더에 새 파일을 만들고
// src/config/hospitals/index.js 의 hospitals 맵에 등록하세요.
export const defaultHospital = {
  slug: "default",

  // 브랜드
  hospitalName: "우리동네치과",
  logoUrl: "",
  primaryColor: "#5678E8",
  secondaryColor: "#FFF1D6",
  accentColor: "#FF7B6B",

  // 인트로 화면 문구
  introTitle: "사랑니 탈출",
  introDescription:
    "잇몸 속 장애물을 피해 사랑니를 안전한 출구까지 이동시켜 주세요.",
  introDurationNotice: "약 30초 소요돼요",
  introStartButtonText: "탈출 시작하기",

  // 안내 화면 문구
  guideTitle: "게임 방법",
  guideStartButtonText: "게임 시작",

  // 결과 화면 문구
  resultSuccessTitle: "사랑니 탈출 성공!",
  resultSuccessDescription:
    "게임 속 탈출은 성공했지만, 실제 사랑니는 위치와 신경관의 관계를 먼저 확인해야 해요.",
  resultFailTitle: "출구까지 도달하지 못했어요.",
  resultFailDescription:
    "반복되는 통증이나 붓기가 있다면 검진을 통해 사랑니 상태를 확인해 보세요.",
  resultNotice: "검사 및 상담 결과에 따라 치료 방법은 달라질 수 있습니다.",
  retryButtonText: "다시 하기",

  // 발치 전 확인 포인트
  checkpointTitle: "사랑니 발치 전 확인 포인트",

  // 상담 CTA
  showReservationCta: true,
  showKakaoCta: true,
  reservationUrl: "#",
  kakaoUrl: "#",
  reservationCtaText: "사랑니 상담 예약하기",
  kakaoCtaText: "카카오톡으로 문의하기",
};
