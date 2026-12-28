import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";

const Scene = lazy(() =>
  import("./VoxelWorld").then(({ VoxelWorld }) => ({ default: VoxelWorld })),
);

function StillWorld() {
  return (
    <div
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: "url(/world.webp)" }}
    />
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <StillWorld /> : this.props.children;
  }
}

// Keep the original intro and HUD available even if WebGL or the scene chunk fails.
export function WorldBackdrop({ intro = false }: { intro?: boolean }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const test = () => {
      if (motion.matches) {
        setSupported(false);
        return;
      }
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        setSupported(Boolean(gl));
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        setSupported(false);
      }
    };
    test();
    motion.addEventListener("change", test);
    return () => motion.removeEventListener("change", test);
  }, []);
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {supported ? (
        <SceneBoundary>
          <Suspense fallback={<StillWorld />}>
            <Scene intro={intro} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <StillWorld />
      )}
    </div>
  );
}
