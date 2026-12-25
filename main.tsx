import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/dm-mono/400.css";
import "@fontsource/press-start-2p";
import "./style.css";
import { controls, clear, press, start } from "./game";
const notes = [
  "Your hottie body",
  "Your loyalty to me and only me (if you go to another girl I will kill you)",
  "Your cutie patootie smile",
];
const hints = ["Jump on the red button.", "Climb the steps.", "Bounce up!"];
function App() {
  const [mode, set] = useState("title");
  const [page, turn] = useState(0);
  const [count, score] = useState(0);
  function go(next: string) {
    clear();
    controls.active = next === "play";
    controls.title = next === "title";
    set(next);
  }
  function again() {
    controls.reset = true;
    controls.count = 0;
    score(0);
    go("play");
  }
  function close() {
    go(mode === "note" && count === 3 ? "end" : "play");
  }
  controls.collect = () => {
    score(++controls.count);
    go("note");
  };
  useEffect(() => {
    const game = start();
    return () => game.destroy(true);
  }, []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "Escape" && mode !== "title" && mode !== "end") {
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
  }, [mode, count]);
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
      {mode === "title" ? (
        <header>
          <small>♥ &nbsp; Happy birthday, Adhit! &nbsp; ♥</small>
          <h1>
            23 Reasons
            <br />
            <span>Why I Love You</span>
          </h1>
          <button
            className="primary"
            onClick={() => {
              turn(0);
              go("guide");
            }}
          >
            Start ▶
          </button>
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
                  ? "REASON   0" + count + " / 23"
                  : "THE GARDEN GATE"}
            </small>
            <strong>
              {guide ? ["◀ ▶", "↑", "♥"][page] : mode === "pause" ? "Ⅱ" : "♥"}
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
                <p>{notes[count - 1]}</p>
                <button autoFocus className="primary" onClick={close}>
                  Keep going
                </button>
                <button onClick={close}>Close</button>
              </>
            ) : mode === "pause" ? (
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
            ) : (
              <>
                <h2>3 of 23</h2>
                <p>You’ve reached the end of the garden preview.</p>
                <button className="primary" autoFocus onClick={again}>
                  Play again
                </button>
              </>
            )}
          </article>
        </section>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
