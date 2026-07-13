import { useEffect, useState } from "react";
import { trackEvent } from "../utils/trackEvent";

const CHECKLIST_ITEMS = [
  "사랑니 주변 잇몸이 반복적으로 붓거나 아픈가요?",
  "음식물이 자주 끼거나 냄새가 신경 쓰이나요?",
  "사랑니가 비스듬히 나거나 일부만 보이나요?",
  "사랑니와 옆 치아 사이가 불편한가요?",
  "신경관과의 거리를 검사로 확인했나요?",
  "복용 중인 약이나 기저질환이 있나요?",
];

function getGuidanceMessage(checkedCount) {
  if (checkedCount >= 3) {
    return "여러 불편이 겹친다면 치과 상담을 통해 현재 상태를 확인해 보세요.";
  }
  if (checkedCount >= 1) {
    return "사랑니 주변 상태를 검진으로 확인해 보는 것이 도움이 될 수 있어요.";
  }
  return "현재 불편이 없더라도 정기 검진 시 사랑니 위치를 함께 확인할 수 있어요.";
}

function CheckPointSection({ title }) {
  const [checkedItems, setCheckedItems] = useState(() => new Array(CHECKLIST_ITEMS.length).fill(false));
  const checkedCount = checkedItems.filter(Boolean).length;

  useEffect(() => {
    if (checkedCount === 0) return;
    // 체크 개수가 바뀔 때만 이벤트를 보냅니다. 응답 내용(어떤 항목인지)은 전송하지 않습니다.
    trackEvent("checklist_complete", { checkedCount });
  }, [checkedCount]);

  function toggleItem(index) {
    setCheckedItems((prev) => prev.map((value, i) => (i === index ? !value : value)));
  }

  return (
    <section className="checkpoint-section" aria-labelledby="checkpoint-title">
      <h2 id="checkpoint-title" className="section-title">
        {title}
      </h2>
      <ul className="checkpoint-list">
        {CHECKLIST_ITEMS.map((item, index) => (
          <li key={item} className="checkpoint-item">
            <label className="checkpoint-label">
              <input
                type="checkbox"
                checked={checkedItems[index]}
                onChange={() => toggleItem(index)}
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="checkpoint-guidance" role="status">
        {getGuidanceMessage(checkedCount)}
      </p>
    </section>
  );
}

export default CheckPointSection;
