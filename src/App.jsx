import { useCallback, useEffect, useMemo, useState } from "react";
import IntroScreen from "./components/IntroScreen";
import GuideScreen from "./components/GuideScreen";
import GameScreen from "./components/GameScreen";
import ResultScreen from "./components/ResultScreen";
import { getHospitalConfig, resolveHospitalSlugFromLocation } from "./config/hospitals";
import { gameConfig } from "./config/gameConfig";
import { trackEvent } from "./utils/trackEvent";

// 화면 상태: intro -> guide -> playing -> result
function App() {
  const hospitalSlug = useMemo(() => resolveHospitalSlugFromLocation(), []);
  const hospitalConfig = useMemo(() => getHospitalConfig(hospitalSlug), [hospitalSlug]);

  const [screen, setScreen] = useState("intro");
  const [sessionKey, setSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  // 병원 설정의 브랜드 컬러를 CSS 커스텀 프로퍼티로 반영합니다.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", hospitalConfig.primaryColor);
    root.style.setProperty("--color-secondary", hospitalConfig.secondaryColor);
    root.style.setProperty("--color-accent", hospitalConfig.accentColor);
  }, [hospitalConfig]);

  const handleStartFromIntro = useCallback(() => {
    setScreen("guide");
  }, []);

  const handleStartGame = useCallback(() => {
    trackEvent("game_start");
    setScreen("playing");
  }, []);

  const handleGameEnd = useCallback((result) => {
    trackEvent("game_complete", {
      result: result.result,
      remainingTime: Math.max(0, gameConfig.timeLimitSeconds - result.elapsedSeconds),
      remainingHealth: result.remainingHealth,
    });
    setLastResult(result);
    setScreen("result");
  }, []);

  const handleRetry = useCallback(() => {
    trackEvent("game_retry");
    setSessionKey((key) => key + 1);
    setScreen("playing");
  }, []);

  return (
    <div className="app-shell" data-screen={screen}>
      <main className="app-frame" data-screen={screen}>
        {screen === "intro" && <IntroScreen hospitalConfig={hospitalConfig} onStart={handleStartFromIntro} />}
        {screen === "guide" && <GuideScreen hospitalConfig={hospitalConfig} onStart={handleStartGame} />}
        {screen === "playing" && (
          <GameScreen key={sessionKey} hospitalConfig={hospitalConfig} onGameEnd={handleGameEnd} />
        )}
        {screen === "result" && lastResult && (
          <ResultScreen hospitalConfig={hospitalConfig} result={lastResult} onRetry={handleRetry} />
        )}
      </main>
    </div>
  );
}

export default App;
