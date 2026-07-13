const GUIDE_ITEMS = [
  { icon: "👆", text: "모바일: 화면을 누르거나 드래그해서 이동해요" },
  { icon: "⌨️", text: "PC: 방향키 또는 WASD로 이동해요" },
  { icon: "🔴", text: "신경과 염증은 피해주세요 (체력 감소)" },
  { icon: "🍚", text: "음식물에 닿으면 잠시 이동 속도가 느려져요" },
];

function GuideScreen({ hospitalConfig, onStart }) {
  return (
    <section className="screen guide-screen" aria-labelledby="guide-title">
      <h1 id="guide-title" className="screen-title">
        {hospitalConfig.guideTitle}
      </h1>

      <ul className="guide-list">
        {GUIDE_ITEMS.map((item) => (
          <li className="guide-item" key={item.text}>
            <span className="guide-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>

      <button type="button" className="btn btn-primary btn-large" onClick={onStart}>
        {hospitalConfig.guideStartButtonText}
      </button>
    </section>
  );
}

export default GuideScreen;
