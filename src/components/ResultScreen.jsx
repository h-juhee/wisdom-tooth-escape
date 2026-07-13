import { useEffect, useRef } from "react";
import CheckPointSection from "./CheckPointSection";
import ReservationCTA from "./ReservationCTA";
import { gameConfig } from "../config/gameConfig";

function ResultScreen({ hospitalConfig, result, onRetry }) {
  const titleRef = useRef(null);
  const isSuccess = result.result === "success";

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <section className="screen result-screen" aria-labelledby="result-title">
      <div className={isSuccess ? "result-badge result-badge--success" : "result-badge result-badge--fail"}>
        {isSuccess ? "탈출 성공" : "탈출 실패"}
      </div>

      <h1 id="result-title" ref={titleRef} tabIndex={-1} className="screen-title">
        {isSuccess ? hospitalConfig.resultSuccessTitle : hospitalConfig.resultFailTitle}
      </h1>
      <p className="screen-description">
        {isSuccess ? hospitalConfig.resultSuccessDescription : hospitalConfig.resultFailDescription}
      </p>

      <dl className="result-stats">
        <div className="result-stat">
          <dt>플레이 시간</dt>
          <dd>{result.elapsedSeconds}초</dd>
        </div>
        <div className="result-stat">
          <dt>남은 체력</dt>
          <dd>
            {result.remainingHealth} / {gameConfig.maxHealth}
          </dd>
        </div>
      </dl>

      <button type="button" className="btn btn-primary btn-large" onClick={onRetry}>
        {hospitalConfig.retryButtonText}
      </button>

      <CheckPointSection title={hospitalConfig.checkpointTitle} />
      <ReservationCTA hospitalConfig={hospitalConfig} />
    </section>
  );
}

export default ResultScreen;
