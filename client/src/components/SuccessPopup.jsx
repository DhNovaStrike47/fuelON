import { useEffect, useRef, useState } from 'react';
import './SuccessPopup.css';

export default function SuccessPopup() {
  const [popup, setPopup] = useState(null);
  const timers = useRef([]);
  const started = useRef(0);

  useEffect(() => {
    const clear = () => timers.current.forEach(clearTimeout);
    const onStatus = ({ detail }) => {
      clear();
      if (detail.state === 'loading') {
        started.current = Date.now();
        setPopup(detail);
      } else if (detail.state === 'success') {
        // keep the spinner visible for at least 0.7 seconds
        const wait = Math.max(0, 700 - (Date.now() - started.current));
        timers.current = [
          setTimeout(() => setPopup(detail), wait),
          setTimeout(() => setPopup(null), wait + 1800)
        ];
      } else {
        setPopup(null);
      }
    };
    window.addEventListener('api-status', onStatus);
    return () => {
      clear();
      window.removeEventListener('api-status', onStatus);
    };
  }, []);

  if (!popup) return null;

  return (
    <div className="popup-bg" role="status">
      <div className="popup-box">
        {popup.state === 'loading' ? (
          <>
            <div className="spinner" />
            <p className="popup-title">Processing...</p>
          </>
        ) : (
          <>
            <svg className="tick" viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27l7 7 15-16" />
            </svg>
            <p className="popup-title">{popup.title}</p>
            {popup.amount && <p className="popup-amount">{popup.amount}</p>}
          </>
        )}
      </div>
    </div>
  );
}