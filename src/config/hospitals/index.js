import { defaultHospital } from "./defaultHospital";

// 새 병원을 추가하려면:
// 1) 이 폴더에 새 파일(예: sampleDentist.js)을 만들고 defaultHospital의 일부 값만 덮어써서 export 하세요.
// 2) 아래 hospitals 맵에 slug를 key로 등록하세요.
// 3) 실행 시 ?hospital=slug 쿼리스트링으로 접근하면 해당 설정이 적용됩니다.
const hospitals = {
  default: defaultHospital,
};

export function getHospitalConfig(slug) {
  const config = hospitals[slug];
  if (!config) {
    return defaultHospital;
  }
  // defaultHospital을 기본값으로 두고 병원별 설정을 덮어써서
  // 병원 설정 파일에 일부 항목만 있어도 안전하게 동작하도록 합니다.
  return { ...defaultHospital, ...config };
}

export function resolveHospitalSlugFromLocation() {
  if (typeof window === "undefined") {
    return "default";
  }
  const params = new URLSearchParams(window.location.search);
  return params.get("hospital") || "default";
}
