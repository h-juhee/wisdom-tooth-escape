function IntroScreen({ hospitalConfig, onStart }) {
  return (
    <section className="screen intro-screen" aria-labelledby="intro-title">
      <div className="ambient-orb ambient-orb--one" />
      <div className="ambient-orb ambient-orb--two" />
      <div className="hospital-badge">
        <span className="hospital-logo hospital-logo--placeholder" aria-hidden="true">W</span>
        <span className="hospital-name">{hospitalConfig.hospitalName}</span>
      </div>
      <div className="intro-kicker">MICRO ESCAPE GAME</div>
      <div className="intro-hero" aria-hidden="true">
        <div className="tooth-character">🦷</div>
        <span className="hero-spark hero-spark--one">✦</span>
        <span className="hero-spark hero-spark--two">✦</span>
      </div>
      <h1 id="intro-title" className="screen-title intro-title">사랑니<br /><em>탈출 작전</em></h1>
      <p className="screen-description intro-description">잇몸 속 미로를 단 한 번 보고 기억하세요.<br />보이지 않는 위험을 피해 출구까지!</p>
      <div className="intro-meta" aria-label="게임 정보">
        <span><b>24</b>초 승부</span><i /><span><b>3</b>개의 생명</span><i /><span>기억력 게임</span>
      </div>
      <button type="button" className="btn btn-primary btn-large btn-hero" onClick={onStart}>
        <span>탈출 준비하기</span><span aria-hidden="true">→</span>
      </button>
      <p className="intro-footnote">별도 설치 없이 바로 플레이</p>
    </section>
  );
}

export default IntroScreen;
