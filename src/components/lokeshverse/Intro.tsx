import { useEffect, useState } from "react";
import { Sky } from "./PathArt";
import { PortalIsland } from "./PortalIsland";

export function Intro({ onEnter }: { onEnter: () => void }) {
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
        <h1 id="gate-title">
          Lokesh <span>Hazra</span>
        </h1>
        <PortalIsland />
        <div className="gate-actions">
          {ready ? (
            <button onClick={onEnter} className="lv-start">
              Enter portfolio <span aria-hidden="true">→</span>
            </button>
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
