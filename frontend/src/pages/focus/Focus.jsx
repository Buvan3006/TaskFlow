
import { useEffect, useRef, useState } from "react";
import "./Focus.css";

const MODES = {
  focus: { label: "Focus Time", duration: 25 * 60 },
  short: { label: "Short Break", duration: 5 * 60 },
  long: { label: "Long Break", duration: 15 * 60 },
};

function Focus() {
  const [mode, setMode] = useState("focus");
  const [seconds, setSeconds] = useState(MODES.focus.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioRef = useRef(null);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          setIsRunning(false);

          if (mode === "focus") {
            setSessions((count) => count + 1);
            setCompletedToday((count) => count + 1);
          }

          if (soundEnabled) {
            try {
              audioRef.current?.play();
            } catch {
              // Audio may be blocked by browser settings.
            }
          }

          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, mode, soundEnabled]);

  const changeMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSeconds(MODES[newMode].duration);
  };

  const toggleTimer = () => {
    if (seconds === 0) {
      setSeconds(MODES[mode].duration);
    }

    setIsRunning((previous) => !previous);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSeconds(MODES[mode].duration);
  };

  const formatTime = (value) => {
    const minutes = Math.floor(value / 60);
    const remainingSeconds = value % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const progress =
    ((MODES[mode].duration - seconds) / MODES[mode].duration) * 100;

  const circumference = 2 * Math.PI * 115;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="focus-page">
      <div className="focus-header">
        <div>
          <span className="focus-eyebrow">PRODUCTIVITY</span>
          <h1>Focus Mode</h1>
          <p>Stay focused, work smarter and achieve more.</p>
        </div>

        <button
          className={`focus-sound-btn ${soundEnabled ? "enabled" : ""}`}
          onClick={() => setSoundEnabled((previous) => !previous)}
        >
          {soundEnabled ? "♫ Sound On" : "♪ Sound Off"}
        </button>
      </div>

      <div className="focus-layout">
        <section className="focus-timer-card">
          <div className="focus-mode-tabs">
            <button
              className={mode === "focus" ? "active" : ""}
              onClick={() => changeMode("focus")}
            >
              Focus
            </button>

            <button
              className={mode === "short" ? "active" : ""}
              onClick={() => changeMode("short")}
            >
              Short Break
            </button>

            <button
              className={mode === "long" ? "active" : ""}
              onClick={() => changeMode("long")}
            >
              Long Break
            </button>
          </div>

          <div className="focus-timer-circle">
            <svg viewBox="0 0 260 260">
              <circle
                className="timer-track"
                cx="130"
                cy="130"
                r="115"
              />

              <circle
                className="timer-progress"
                cx="130"
                cy="130"
                r="115"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>

            <div className="focus-timer-display">
              <span>{MODES[mode].label}</span>
              <strong>{formatTime(seconds)}</strong>
              <small>
                {isRunning ? "Stay focused..." : "Ready when you are"}
              </small>
            </div>
          </div>

          <div className="focus-timer-controls">
            <button className="focus-reset-btn" onClick={resetTimer}>
              ↻ Reset
            </button>

            <button
              className="focus-start-btn"
              onClick={toggleTimer}
            >
              {isRunning ? "Ⅱ Pause" : seconds === 0 ? "↻ Restart" : "▶ Start"}
            </button>
          </div>

          <p className="focus-tip">
            Tip: Remove distractions and concentrate on one task at a time.
          </p>
        </section>

        <aside className="focus-side-panel">
          <div className="focus-info-card">
            <div className="focus-info-heading">
              <span className="focus-info-icon">◎</span>
              <h3>Today's Progress</h3>
            </div>

            <div className="focus-session-number">
              <strong>{completedToday}</strong>
              <span>completed focus sessions</span>
            </div>

            <div className="focus-progress-track">
              <div
                className="focus-progress-fill"
                style={{
                  width: `${Math.min((completedToday / 4) * 100, 100)}%`,
                }}
              />
            </div>

            <p>{Math.min(completedToday, 4)} of 4 daily sessions completed</p>
          </div>

          <div className="focus-info-card">
            <div className="focus-info-heading">
              <span className="focus-info-icon green">✓</span>
              <h3>Focus Sessions</h3>
            </div>

            <div className="focus-total-number">{sessions}</div>
            <p>Total focus sessions completed this visit.</p>
          </div>

          <div className="focus-info-card focus-rules-card">
            <h3>Pomodoro Technique</h3>

            <div className="focus-rule">
              <span className="rule-dot focus-dot" />
              <div>
                <strong>25 minutes</strong>
                <p>Focused work</p>
              </div>
            </div>

            <div className="focus-rule">
              <span className="rule-dot short-dot" />
              <div>
                <strong>5 minutes</strong>
                <p>Short break</p>
              </div>
            </div>

            <div className="focus-rule">
              <span className="rule-dot long-dot" />
              <div>
                <strong>15 minutes</strong>
                <p>Long break</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <audio
        ref={audioRef}
        src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
        preload="auto"
      />
    </div>
  );
}

export default Focus;
