import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/dm-mono/400.css";
import "@fontsource/press-start-2p";
import "./style.css";
import { controls, clear, press, start, checkpointFor } from "./game";
const hints = [
  "Jump on the red button.",
  "Climb the steps.",
  "Bounce up!",
  "Hop through the garden gate.",
  "Reach the top of the pyramid.",
  "Back to the garden path.",
  "Up two steps!",
  "Climb to the lanterns.",
  "Across the tiled roofs.",
  "Two steps past the cat.",
  "Up to the ridge!",
  "Bounce to the floating roof.",
  "Down to the quiet lane.",
  "Climb the twin roofs.",
  "Follow the rising tiles.",
  "One last rooftop!",
  "Down to Blossom Path.",
  "Climb past the blossoms.",
  "Hop onto the block.",
  "Bounce past the pen shop!",
  "Up to the station.",
  "Under the cherry tree.",
  "One last climb, Bubu!",
];
import { duration } from "./finale";
import { loadRun, persist, spawn, type Phase } from "./progress";
function App({ notes }: { notes: string[] }) {
  const [saved] = useState(() => loadRun(notes.length));
  const [mode, set] = useState(saved.mode);
  const [blocked, warn] = useState(saved.blocked);
  function save(phase: Phase | "reset") {
    if (!persist(controls.count, controls.safe, phase)) warn(true);
  }
  controls.checkpoint = () => save("play");
  const [page, turn] = useState(0);
  const [count, score] = useState(saved.count);
  const [reading, read] = useState(0);
  useEffect(() => {
    if (mode === "end") save("complete");
  }, [mode]);
  controls.finish = () => go("end");
  function begin() {
    save("pending");
    controls.finale = 0;
    go("entrance");
  }
  function go(next: string) {
    clear();
    controls.active = next === "play";
    controls.title = next === "title" || next === "resume";
    set(next);
  }
  function again() {
    save("reset");
    controls.safe = spawn;
    controls.finale = -1;
    controls.reset = true;
    controls.count = 0;
    score(0);
    go("play");
  }
  function close() {
    if (mode === "note" && count === notes.length) begin();
    else if (mode === "gallery" && reading) read(0);
    else if (mode === "confirm" && count < notes.length) go("resume");
    else if (mode === "gallery" || mode === "confirm") go("end");
    else if (mode === "note") {
      save("play");
      go("play");
    } else go("play");
  }
  controls.collect = () => {
    score(++controls.count);
    save("note");
    go("note");
  };
  useEffect(() => {
    controls.count = count;
    controls.title = mode === "title" || mode === "resume";
    controls.safe = mode === "note" ? checkpointFor(count) : saved.position;
    controls.finale = mode === "end" ? duration : -1;
    const game = start();
    return () => game.destroy(true);
  }, []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || mode === "entrance") return;
      if (
        e.code === "Escape" &&
        mode !== "title" &&
        mode !== "resume" &&
        mode !== "end"
      ) {
        if (mode === "play") go("pause");
        else close();
        return;
      }
      if (mode === "play") {
        if (["Space", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.code))
          e.preventDefault();
        press(e.code);
      }
    };
    const up = (e: KeyboardEvent) => controls.keys.delete(e.code);
    const blur = () => {
      clear();
      if (controls.active) go("pause");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [mode, count, reading]);
  function pad(key: string, label: string, icon: string) {
    return (
      <button
        aria-label={label}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          press(key);
        }}
        onLostPointerCapture={() => controls.keys.delete(key)}
      >
        {icon}
      </button>
    );
  }
  const guide = mode === "guide";
  const touch = matchMedia("(any-pointer: coarse)").matches;
  return (
    <>
      <div id="world" />
      {blocked && (
        <div className="storage-warning" role="status">
          Saving unavailable. Progress lasts only this session.
        </div>
      )}
      {mode === "entrance" ? null : mode === "end" ? (
        <div className="birthday">
          <div role="status">
            <small>♥ 23 / 23 ♥</small>
            <h2>
              Happy birthday,
              <br />
              Adhit!
            </h2>
            <p>Hoi Bubu, I love you.</p>
          </div>
          <div className="actions">
            <button autoFocus onClick={() => go("gallery")}>
              Read all 23
            </button>
            <button onClick={() => go("confirm")}>Play again</button>
          </div>
        </div>
      ) : mode === "gallery" || mode === "confirm" ? (
        <section>
          <article
            key={reading}
            role="dialog"
            aria-modal="true"
            aria-label={mode}
          >
            {mode === "confirm" ? (
              <>
                <h2>Start over?</h2>
                <p>
                  This clears your saved position and {count} collected{" "}
                  {count === 1 ? "card" : "cards"}.
                </p>
                <button autoFocus onClick={close}>
                  Cancel
                </button>
                <button className="primary" onClick={again}>
                  Start over
                </button>
              </>
            ) : reading ? (
              <>
                <small>REASON {reading} / 23</small>
                <p className="reason">{notes[reading - 1]}</p>
                <button autoFocus className="primary" onClick={close}>
                  Back to cards
                </button>
              </>
            ) : (
              <>
                <h2>All 23 reasons</h2>
                <div className="cards">
                  {notes.map((_, i) => (
                    <button key={i} onClick={() => read(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button autoFocus onClick={close}>
                  Close
                </button>
              </>
            )}
          </article>
        </section>
      ) : mode === "title" || mode === "resume" ? (
        <header>
          <small>♥ &nbsp; Happy birthday, Adhit! &nbsp; ♥</small>
          <h1>
            23 Reasons
            <br />
            <span>Why I Love You</span>
          </h1>
          {mode === "resume" ? (
            <div className="resume">
              <small>
                {count < 8
                  ? "Garden Gate"
                  : count < 16
                    ? "The Rooftops"
                    : "Blossom Path"}{" "}
                · {count} / 23
              </small>
              <button autoFocus className="primary" onClick={() => go("play")}>
                Continue ▶
              </button>
              <button onClick={() => go("confirm")}>Start over</button>
            </div>
          ) : (
            <button
              className="primary"
              onClick={() => {
                turn(0);
                go("guide");
              }}
            >
              Start ▶
            </button>
          )}
        </header>
      ) : mode === "play" ? (
        <>
          <nav>
            <button aria-label="Pause" onClick={() => go("pause")}>
              ❚❚
            </button>
            <b>♥ {String(count).padStart(2, "0")} / 23</b>
          </nav>
          <aside>{hints[count]}</aside>
          <footer>
            {pad("ArrowLeft", "Left", "◀")}
            {pad("ArrowRight", "Right", "▶")}
            {pad("Space", "Jump", "Jump ↑")}
          </footer>
        </>
      ) : (
        <section>
          <article
            key={mode + page}
            role="dialog"
            aria-modal="true"
            aria-label={mode}
          >
            <small>
              {guide
                ? "HOW TO PLAY   0" + (page + 1) + " / 03"
                : mode === "note"
                  ? "REASON   " + String(count).padStart(2, "0") + " / 23"
                  : count >= 16
                    ? "THE BLOSSOM PATH"
                    : count >= 8
                      ? "THE ROOFTOPS"
                      : "THE GARDEN GATE"}
            </small>
            <strong>
              {guide
                ? ["◀ ▶", "↑", "♥"][page]
                : mode === "pause"
                  ? "Ⅱ"
                  : mode === "note"
                    ? [
                        "♥",
                        "♥",
                        "♥",
                        "(¬‿¬)",
                        "(〃▽〃)",
                        "♡…",
                        "✎",
                        "✦",
                        "🌦️",
                        "👣",
                        "🏮",
                        "🍜",
                        "💌",
                        "💬",
                        "🏁",
                        "🏺",
                        "♡",
                        "🌸",
                        "🕰️",
                        "✏️",
                        "🎟️",
                        "💞",
                        "♥",
                      ][count - 1]
                    : "♥"}
            </strong>
            {guide ? (
              <>
                <h2>{["Move", "Jump", "Collect"][page]}</h2>
                <p>
                  {
                    [
                      touch
                        ? "Hold an arrow to walk. Let go to stop."
                        : "Hold the left or right arrow key to walk. Release it to stop.",
                      touch
                        ? "Hold right and tap Jump to climb the steps."
                        : "Hold the right arrow key and press Space to climb the steps.",
                      "Land on a red button to open a card. Find all 23!",
                    ][page]
                  }
                </p>
                <button
                  autoFocus
                  className="primary"
                  onClick={() => (page === 2 ? close() : turn(page + 1))}
                >
                  {page === 2 ? "Let’s play" : "Next"}
                </button>
                <div>
                  {page > 0 && (
                    <button onClick={() => turn(page - 1)}>Back</button>
                  )}
                  <button onClick={close}>Skip</button>
                </div>
              </>
            ) : mode === "note" ? (
              <>
                <p className="reason">{notes[count - 1]}</p>
                <button autoFocus className="primary" onClick={close}>
                  {count === 23 ? "One last thing…" : "Keep going"}
                </button>
                <button onClick={close}>Close</button>
              </>
            ) : (
              <>
                <h2>Paused</h2>
                <button autoFocus className="primary" onClick={close}>
                  Resume
                </button>
                <button
                  onClick={() => {
                    turn(0);
                    go("guide");
                  }}
                >
                  How to play
                </button>
              </>
            )}
          </article>
        </section>
      )}
    </>
  );
}
function Gift() {
  const [notes, unlock] = useState<string[]>();
  const [busy, setBusy] = useState(true);
  const [error, message] = useState("");
  const [visible, show] = useState(false);
  async function check(password?: string) {
    setBusy(true);
    message("");
    try {
      const res = await fetch(
        "/api/gift",
        password === undefined
          ? {}
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ password }),
            },
      );
      if (res.status === 401) {
        if (password !== undefined) message("Almost, Bubu! Try again ♥");
        return;
      }
      if (res.status === 503) {
        message("The gift needs a password set up first.");
        return;
      }
      if (!res.ok) throw Error();
      const data = await res.json();
      if (!Array.isArray(data.notes)) throw Error();
      unlock(data.notes);
    } catch {
      message("Couldn’t open the gift. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void check();
  }, []);
  if (notes) return <App notes={notes} />;
  return (
    <main className="lock">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy)
            void check(String(new FormData(e.currentTarget).get("password")));
        }}
      >
        <small>A little something for you</small>
        <svg
          aria-hidden="true"
          width="88"
          viewBox="0 0 44 34"
          shapeRendering="crispEdges"
        >
          <path
            fill="#ffdfbc"
            stroke="#32262e"
            strokeWidth="2"
            d="M2 5H42V32H2Z"
          />
          <path
            fill="#fff7e5"
            stroke="#32262e"
            strokeWidth="2"
            d="M2 5L22 21L42 5Z"
          />
          <path
            fill="#bc3442"
            d="M14 15h3v-3h4v3h2v-3h4v3h3v6h-3v3h-3v3h-4v-3h-3v-3h-3z"
          />
        </svg>
        <h2>Hi, Bubu!</h2>
        <label htmlFor="password">What’s our secret password?</label>
        <div className="secret">
          <input
            id="password"
            name="password"
            autoComplete="current-password"
            required
            maxLength={256}
            type={visible ? "text" : "password"}
          />
          <button type="button" onClick={() => show(!visible)}>
            {visible ? "Hide" : "Show"}
          </button>
        </div>
        <div role="status">{error}</div>
        <button className="primary" disabled={busy}>
          {busy ? "Checking…" : "Unlock ♥"}
        </button>
      </form>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Gift />);
