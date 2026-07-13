function IntroScreen({ hospitalConfig, onStart }) {
  return (
    <section className="screen intro-screen" aria-labelledby="intro-title">
      <div className="hospital-badge">
        {hospitalConfig.logoUrl ? (
          <img className="hospital-logo" src={hospitalConfig.logoUrl} alt={hospitalConfig.hospitalName} />
        ) : (
          <span className="hospital-logo hospital-logo--placeholder" aria-hidden="true">
            {hospitalConfig.hospitalName.slice(0, 1)}
          </span>
        )}
        <span className="hospital-name">{hospitalConfig.hospitalName}</span>
      </div>

      <div className="intro-hero" aria-hidden="true">
        <span className="intro-hero-emoji">🦷</span>
      </div>

      <h1 id="intro-title" className="screen-title">
        {hospitalConfig.introTitle}
      </h1>
      <p className="screen-description">{hospitalConfig.introDescription}</p>
      <p className="intro-duration">⏱ {hospitalConfig.introDurationNotice}</p>

      <button type="button" className="btn btn-primary btn-large" onClick={onStart}>
        {hospitalConfig.introStartButtonText}
      </button>
    </section>
  );
}

export default IntroScreen;
