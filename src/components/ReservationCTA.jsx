import { useEffect, useRef, useState } from "react";
import { trackEvent } from "../utils/trackEvent";

function isPlaceholderLink(url) {
  return !url || url.trim() === "" || url.trim() === "#";
}

function ReservationCTA({ hospitalConfig }) {
  const [notice, setNotice] = useState("");
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  function showTemporaryNotice(message) {
    setNotice(message);
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => setNotice(""), 3000);
  }

  function handleClick(event, url, eventName, label) {
    trackEvent(eventName);
    if (isPlaceholderLink(url)) {
      event.preventDefault();
      showTemporaryNotice(`${label} 링크가 아직 연결되지 않았어요. 병원 설정에서 URL을 등록해 주세요.`);
    }
  }

  if (!hospitalConfig.showReservationCta && !hospitalConfig.showKakaoCta) {
    return null;
  }

  return (
    <section className="reservation-cta" aria-labelledby="reservation-title">
      <h2 id="reservation-title" className="section-title">
        상담 안내
      </h2>

      <div className="reservation-buttons">
        {hospitalConfig.showReservationCta && (
          <a
            className="btn btn-primary btn-large"
            href={hospitalConfig.reservationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) =>
              handleClick(event, hospitalConfig.reservationUrl, "reservation_click", "상담 예약")
            }
          >
            {hospitalConfig.reservationCtaText}
          </a>
        )}
        {hospitalConfig.showKakaoCta && (
          <a
            className="btn btn-secondary btn-large"
            href={hospitalConfig.kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => handleClick(event, hospitalConfig.kakaoUrl, "kakao_click", "카카오톡 문의")}
          >
            {hospitalConfig.kakaoCtaText}
          </a>
        )}
      </div>

      {notice && (
        <p className="reservation-notice-toast" role="status">
          {notice}
        </p>
      )}

      <p className="reservation-disclaimer">{hospitalConfig.resultNotice}</p>
    </section>
  );
}

export default ReservationCTA;
