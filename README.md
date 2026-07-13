# 사랑니 탈출 (Wisdom Tooth Escape)

잇몸 속에 갇힌 사랑니 캐릭터가 신경, 염증, 음식물 등의 장애물을 피해 출구까지 탈출하는
**치과 마케팅용 모바일 우선 웹 미니게임**입니다.

특정 병원에 종속되지 않도록 설계되어 있으며, 병원명·로고·컬러·안내 문구·상담 링크만
설정 파일에서 바꾸면 여러 치과에서 재사용할 수 있는 템플릿 구조입니다.

## 기술 스택

- React 19
- Vite
- JavaScript (TypeScript 미사용)
- Phaser 3 (게임 플레이 렌더링)
- 순수 CSS (모바일 우선 반응형)
- npm

## 설치 방법

```bash
npm install
```

## 실행 방법 (개발 서버)

```bash
npm run dev
```

터미널에 출력되는 로컬 주소(기본 `http://localhost:5173`)로 접속하세요.
모바일에서 테스트하려면 같은 네트워크의 PC IP로 접속하거나, 브라우저 개발자 도구의
모바일 에뮬레이션을 사용하세요.

## 빌드 방법

```bash
npm run build
```

빌드 결과 미리보기:

```bash
npm run preview
```

## 린트

```bash
npm run lint
```

이 프로젝트는 [oxlint](https://oxc.rs/)를 사용합니다 (ESLint 호환 규칙을 빠르게 실행하는 린터).

## 병원 설정 추가 방법

1. `src/config/hospitals/` 폴더에 새 파일을 만듭니다. (예: `sampleDentist.js`)
2. `defaultHospital`의 항목 중 바꾸고 싶은 값만 채워 export 합니다.

```js
// src/config/hospitals/sampleDentist.js
export const sampleDentist = {
  slug: "sample",
  hospitalName: "샘플치과",
  logoUrl: "",
  primaryColor: "#2E7D67",
  secondaryColor: "#E8F5E9",
  accentColor: "#FF8A65",
  reservationUrl: "https://example.com/reservation",
  kakaoUrl: "https://pf.kakao.com/example",
};
```

3. `src/config/hospitals/index.js`의 `hospitals` 맵에 slug를 key로 등록합니다.

```js
import { sampleDentist } from "./sampleDentist";

const hospitals = {
  default: defaultHospital,
  sample: sampleDentist,
};
```

등록하지 않은 값만 넣어도 `defaultHospital` 값과 병합되어 안전하게 동작하며,
잘못된 slug가 들어오면 자동으로 `default` 설정으로 폴백됩니다.

## 병원별 URL 실행 방법

쿼리스트링 `hospital` 값으로 병원을 선택합니다.

```
http://localhost:5173/?hospital=default
http://localhost:5173/?hospital=sample
```

값이 없거나 등록되지 않은 slug면 기본 설정(`default`)이 사용됩니다.

## 게임 설정 수정 위치

- `src/config/gameConfig.js`: 제한 시간, 체력, 이동 속도, 무적 시간, 장애물 스폰 간격 등
  게임 밸런스 수치
- `src/game/constants.js`: 임시 도형 그래픽의 색상/깊이(z-order) 값
- `src/game/scenes/MainGameScene.js`: 게임 플레이 로직(입력, 충돌, 스폰, 승패 판정)

## 향후 이미지 에셋 교체 위치

현재 모든 캐릭터와 장애물은 Phaser Graphics(도형)로 그려져 있습니다. 실제 이미지로
교체할 때는 아래 두 파일에서 Graphics로 그리는 부분만 `scene.add.sprite(...)` 등으로
바꾸면 됩니다. 이동/충돌/스폰 로직은 그대로 재사용할 수 있습니다.

- `src/game/entities/createPlayer.js` — 사랑니 캐릭터
- `src/game/entities/createObstacles.js` — 신경 / 염증 / 음식물 장애물

병원 로고 이미지는 `defaultHospital.js`(또는 각 병원 설정 파일)의 `logoUrl` 값에
이미지 경로/URL을 넣으면 인트로 화면에 반영됩니다.

## 주요 폴더 구조

```
src/
├─ components/        # React 화면 컴포넌트 (Intro/Guide/Game/Result/체크리스트/CTA)
├─ game/
│  ├─ createGame.js    # Phaser.Game 인스턴스 생성/설정
│  ├─ constants.js      # 색상, 깊이 등 상수
│  ├─ scenes/           # MainGameScene (게임 플레이 로직)
│  └─ entities/         # 플레이어, 장애물 생성 로직
├─ config/
│  ├─ hospitals/        # 병원별 설정 (defaultHospital.js, index.js)
│  └─ gameConfig.js     # 게임 밸런스 수치
├─ utils/
│  └─ trackEvent.js     # 이벤트 트래킹 공통 함수 (현재는 콘솔 로그만 출력)
├─ styles/
│  └─ global.css        # 전역 스타일 (모바일 우선 반응형)
├─ App.jsx              # 화면 상태(intro/guide/playing/result) 관리
└─ main.jsx
```

## 화면 흐름

`intro` → `guide` → `playing` → `result` 4가지 상태를 `App.jsx`에서 관리합니다.
React는 화면 전환과 결과 화면만 담당하고, 실제 게임 플레이는 `GameScreen` 컴포넌트가
마운트될 때 생성하는 Phaser 인스턴스가 전담합니다. "다시 하기"를 누르면 `GameScreen`이
새로운 key로 다시 마운트되어 이전 Phaser 인스턴스가 완전히 정리된 뒤 새 게임이 시작됩니다.

## 개인정보 및 외부 연동

- 이 버전은 외부 API를 호출하지 않으며, 개인정보를 수집하지 않습니다.
- 체크리스트 응답 내용은 서버로 전송되지 않고 브라우저 안에서만 사용됩니다.
- `trackEvent()`는 현재 개발 환경에서 콘솔 로그만 출력하는 안전한 더미 함수입니다.
  추후 GA4 등을 연동하려면 `src/utils/trackEvent.js` 내부만 수정하면 됩니다.
