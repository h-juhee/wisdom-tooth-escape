const GUIDE_ITEMS = [
  { step: "01", icon: "👀", title: "길을 외우세요", text: "3초 동안 장애물 위치가 공개됩니다." },
  { step: "02", icon: "☝️", title: "사랑니를 움직이세요", text: "화면을 누르거나 드래그하세요. PC는 방향키·WASD도 가능해요." },
  { step: "03", icon: "🚪", title: "출구로 탈출하세요", text: "신경과 염증을 피해 24초 안에 위쪽 출구에 도착하세요." },
];

function GuideScreen({ onStart }) {
  return (
    <section className="screen guide-screen" aria-labelledby="guide-title">
      <div className="eyebrow">MISSION BRIEFING</div>
      <h1 id="guide-title" className="screen-title">작전은 간단해요</h1>
      <p className="screen-description">한 번 보고, 기억하고, 빠져나오세요.</p>
      <ol className="guide-list">
        {GUIDE_ITEMS.map((item) => (
          <li className="guide-item" key={item.step}>
            <span className="guide-step">{item.step}</span><span className="guide-icon" aria-hidden="true">{item.icon}</span>
            <span className="guide-copy"><strong>{item.title}</strong><small>{item.text}</small></span>
          </li>
        ))}
      </ol>
      <div className="danger-legend">
        <span><i className="legend-dot legend-dot--red" /> 신경·염증: 체력 감소</span>
        <span><i className="legend-dot legend-dot--brown" /> 음식물: 이동 둔화</span>
      </div>
      <button type="button" className="btn btn-primary btn-large btn-hero" onClick={onStart}>작전 시작 <span aria-hidden="true">→</span></button>
    </section>
  );
}

export default GuideScreen;
