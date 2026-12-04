import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "components/ui/Icon";
import "./PhotoHeart.css";

// double-click (or double-tap) the photo to send a little heart. the pill under the photo
// does the same thing from the keyboard, and shows how many people have sent one.
// the count comes from /api/hearts (see api/hearts.js); without it, the hearts still float.

const SENT_KEY = "cassie-heart-sent-loggable"; // one heart per visitor, remembered in their browser
const DOUBLE_MS = 400;
const DOUBLE_PX = 40;

let nextId = 0;

export default function PhotoHeart({ src, alt }) {
  const [count, setCount] = useState(null); // null until the api answers (or never, in dev)
  const [hearts, setHearts] = useState([]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(() => {
    try {
      return !!localStorage.getItem(SENT_KEY);
    } catch {
      return false;
    }
  });
  const last = useRef({ t: 0, x: 0, y: 0 });
  const pending = useRef(false);
  const [again, setAgain] = useState(false); // shows "you already sent a heart"
  const againTimer = useRef(0);

  useEffect(() => () => clearTimeout(againTimer.current), []);

  const remind = () => {
    setAgain(true);
    clearTimeout(againTimer.current);
    againTimer.current = setTimeout(() => setAgain(false), 2500);
  };
  useEffect(() => {
    fetch("/api/hearts")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setCount(d.count))
      .catch(() => {});
  }, []);

  const pop = (x, y) =>
    setHearts((list) => [
      ...list,
      {
        id: ++nextId,
        x,
        y,
        color: 1 + Math.floor(Math.random() * 6),
        dx: Math.round((Math.random() - 0.5) * 70),
      },
    ]);

  async function send(x, y) {
    if (sent) return remind(); // already hearted: say so instead of doing nothing
    if (pending.current) return;
    pending.current = true;
    pop(x, y);
    try {
      const res = await fetch("/api/hearts", { method: "POST" });
      if (!res.ok) throw new Error("not saved");
      const data = await res.json();
      setCount(data.count);
      setSent(true);
      setNote("thanks for the heart!");
      try {
        localStorage.setItem(SENT_KEY, "1"); // only remembered once the server has it
      } catch {
        /* private mode: fine, it just won't remember */
      }
    } catch {
      /* the heart still floated; it just wasn't counted, so they can try again later */
    } finally {
      pending.current = false;
    }
  }

  // two quick taps/clicks close together = a double. works for mouse and touch.
  const onPointerUp = (e) => {
    if (e.button !== 0) return;
    const { t, x, y } = last.current;
    const quick = e.timeStamp - t < DOUBLE_MS;
    const near = Math.hypot(e.clientX - x, e.clientY - y) < DOUBLE_PX;
    if (quick && near) {
      last.current = { t: 0, x: 0, y: 0 };
      send(e.clientX, e.clientY);
    } else {
      last.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  };

  const onButton = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    send(r.left + r.width / 2, r.top);
  };

  return (
    <div className="home-photo-wrap">
      <img
        className="heart-photo"
        src={src}
        alt={alt}
        draggable={false}
        onPointerUp={onPointerUp}
      />

      <button
        type="button"
        className="heart-badge"
        data-sent={sent}
        data-again={again}
        aria-pressed={sent}
        onClick={onButton}
        title={sent ? "you sent a heart" : "double-click the photo, or press this, to send a heart"}
      >
        <Icon name="heart" />
        {count !== null && count > 0 && (
          <span className="heart-count" aria-hidden="true">
            {count > 999 ? "999+" : count}
          </span>
        )}
        <span className="visually-hidden">
          {" "}
          {sent ? "you sent a heart" : "send a heart"}{count !== null ? `. ${count} people have so far` : ""}
        </span>
      </button>

      {again && (
        <span className="heart-toast" aria-hidden="true">
          you already sent a heart c:
        </span>
      )}

      <span className="visually-hidden" role="status">
        {again ? "you already sent a heart" : note}
      </span>

      {/* the floating hearts live on <body>, because the photo is rotated */}
      {createPortal(
        <div className="heart-layer" aria-hidden="true">
          {hearts.map((h) => (
            <span
              key={h.id}
              className="heart-pop"
              style={{ left: h.x, top: h.y, "--dx": `${h.dx}px`, "--c": `var(--color-${h.color})` }}
              onAnimationEnd={() => setHearts((list) => list.filter((i) => i.id !== h.id))}
            >
              <Icon name="heart" />
            </span>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}