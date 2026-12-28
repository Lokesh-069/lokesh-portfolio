import { useEffect, useState } from "react";
import { Sky } from "./PathArt";
import { PortalIsland } from "./PortalIsland";

export function Intro({ onStart, onSkipGame }: { onStart: () => void; onSkipGame: () => void }) {
  // The pre-rendered page shows loading feedback only until controls are usable.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <section className="gate" aria-labelledby="gate-title">
      <Sky />
      <div className="gate-brand">
        <img src="/block.svg" width="32" height="32" alt="" />
        LokeshVerse
      </div>
      <div className="gate-stage">
        <header>
          <h1 id="gate-title">
            Lokesh <span>Hazra</span>
          </h1>
          <p>
            AI <b>✦</b> Machine Learning <b>✦</b> Robotics
          </p>
        </header>
        <PortalIsland />
        <div className="gate-actions">
          {ready ? (
            <>
              <button onClick={onStart} className="lv-start">
                <svg width="15" height="16" viewBox="0 0 15 16" aria-hidden="true">
                  <path fill="currentColor" d="M0 0h3v2h3v2h3v2h3v4H9v2H6v2H3v2H0z" />
                </svg>
                Play Pathfinder
              </button>
              <button onClick={onSkipGame}>
                Enter portfolio <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            <div className="gate-load" role="status">
              Loading world…
              <i />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
