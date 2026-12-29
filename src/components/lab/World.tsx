import { Component, lazy, Suspense, useState, type ReactNode } from "react";
const VoxelWorld = lazy(() =>
  import("../lokeshverse/VoxelWorld").then((m) => ({ default: m.VoxelWorld })),
);
class Background extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function World({ close }: { close: () => void }) {
  const [gl] = useState(() => {
    try {
      return (
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !!document.createElement("canvas").getContext("webgl2")
      );
    } catch {
      return false;
    }
  });
  return (
    <div className="world starfield">
      <div className="worldscene">
        {gl && (
          <Background>
            <Suspense fallback={null}>
              <VoxelWorld intro />
            </Suspense>
          </Background>
        )}
      </div>
      <div className="worldmenu">
        <span className="eyebrow">Welcome to</span>
        <h2>LokeshVerse</h2>
        <button autoFocus className="action" onClick={close}>
          Back to portfolio
        </button>
      </div>
    </div>
  );
}
