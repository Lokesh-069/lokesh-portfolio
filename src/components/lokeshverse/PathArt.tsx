// Original tile sprites. Artwork uses whole pixel steps at any board size.
export function Sprite({ kind }: { kind: "wall" | "sand" | "bot" | "crystal" }) {
  return (
    <svg
      className={"pf-" + kind}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {kind === "wall" && (
        <>
          <path fill="#11152c" d="M0 0h24v24H0z" />
          <path fill="#784352" d="M1 12h22v11H1z" />
          <path fill="#452c49" d="M1 21h7v-2h4v4H1zm13 0h6v-4h3v6h-9zM5 15h4v2H5z" />
          <path fill="#b46954" d="M2 15h3v4H2zm10 2h5v2h-5zm6 3h2v2h-2z" />
          <path fill="#17644f" d="M1 3h22v12h-3v2h-2v-3h-5v2h-3v-2H6v2H1z" />
          <path fill="#399b4a" d="M1 1h22v11h-5v2h-2v-2h-4v1H9v-2H5v3H2v-2H1z" />
          <path fill="#74ca4a" d="M1 1h22v8h-3v1h-5V8h-4v2H6V8H1z" />
          <path fill="#b6eb5f" d="M1 1h22v1H2v5H1zm3 3h4v1H4zm10-1h3v1h-3z" />
          <path fill="#51af44" d="M7 6h4v2H7zm10 0h4v1h-4zM11 3h2v1h-2z" />
        </>
      )}
      {kind === "sand" && (
        <>
          <path fill="#8b4e36" d="M0 1h24v22H0z" />
          <path fill="#dfa44c" d="M1 2h22v18H1z" />
          <path fill="#ffda77" d="M1 2h22v2H1zM4 8h5V6h6v2h-5v2H4zm10 7h3v-2h4v2h-3v2h-4z" />
          <path fill="#bb6f37" d="M4 15h4v2H4zm13-8h3v2h-3zm-7 4h3v2h-3z" />
        </>
      )}
      {kind === "bot" && (
        <>
          <path
            fill="#081530"
            d="M10 0h4v4h-1v1h7v2h2v3h2v6h-3v1h-2v2h2v4h-8v-3h-2v3H3v-4h2v-2H3v-1H0v-6h2V7h2V5h7V4h-1z"
          />
          <path fill="#4feaff" d="M11 1h2v2h-2zM1 11h2v4H1zm20 0h2v4h-2z" />
          <path fill="#759cc4" d="M3 8h18v8h-3v3H6v-3H3zm1 12h5v2H4zm11 0h5v2h-5z" />
          <path fill="#ecfcff" d="M5 6h14v2h1v7H4V8h1zm2 11h10v2H7zM5 20h4v1H5zm10 0h4v1h-4z" />
          <path fill="#0a2346" d="M6 9h12v1h1v4h-1v1H6v-1H5v-4h1z" />
          <path className="pf-eyes" fill="#2ef9ff" d="M8 10h2v4H8zm6 0h2v4h-2z" />
          <path fill="#00b3d5" d="M10 17h4v2h-4z" />
        </>
      )}
      {kind === "crystal" && (
        <>
          <path
            fill="#e97918"
            d="M11 1h2v2h2v2h2v3h2v7h-2v3h-2v2h-2v2h-2v-2H9v-2H7v-3H5V8h2V5h2V3h2z"
          />
          <path
            fill="#ffbc20"
            d="M11 2h2v2h2v3h2v2h1v5h-2v3h-2v2h-2v2h-1v-3H9v-2H7v-2H6V9h2V6h2V4h1z"
          />
          <path fill="#fff584" d="M11 3h2v3h1v4h-2v9h-1v-4H9v-4H6V9h2V7h2V5h1z" />
          <path
            fill="#fff"
            d="M10 5h2v4h-2v2H8V8h2zM2 4h1v1h1v1H3v1H2V6H1V5h1zm19 11h1v2h2v1h-2v2h-1v-2h-2v-1h2z"
          />
        </>
      )}
    </svg>
  );
}

function Island({ side }: { side: string }) {
  return (
    <svg
      viewBox="0 0 96 104"
      aria-hidden="true"
      className={"pf-isle " + side}
      shapeRendering="crispEdges"
    >
      <path fill="#100f32" d="M1 52h94v11H82v9H69v13H55v12H41v-9H29V76H15V65H1z" />
      <path fill="#352754" d="M1 54h80v10H63v9H49v11H35V72H19v-9H1z" />
      <path fill="#594070" d="M2 54h11v10H2zm21 3h12v8H23zm20 12h6v8h-6zm-11 5h6v6h-6z" />
      <path fill="#423981" d="M1 47h12v-6h60v5h13v5H1z" />
      <path fill="#168d87" d="M1 47h24v-6h48v4H25v6H1zm31 8h32v-6h31v6H67v4H32z" />
      <path
        fill="#155572"
        d="M1 51h31v4H19v7h-4v-6H1zm31 8h24v6H42v5h-3v-6h-7zm35-4h21v4H73v20h-2V62h-4z"
      />
      <path fill="#100f32" d="M27 19h11v31H27z" />
      <path fill="#71365a" d="M27 23h4v25h-4z" />
      <path fill="#13214c" d="M10 15h7V7h9V2h14v5h7v8h7v18H39v4H23v-3H10z" />
      <path fill="#126270" d="M10 15h7V7h9V2h14v8h-6v10H21v7H10z" />
      <path fill="#169889" d="M10 15h7V7h9V2h14v4H27v5h-7v7H10z" />
      <path fill="#123b59" d="M21 20h13V10h9v9h7v4H36v7H21z" />
      <path fill="#160f34" d="M65 28h2v21h-2zM56 27h12v2H56zM56 31h7v10h-7z" />
      <path fill="#ff9c2c" d="M57 33h5v6h-5z" style={{ filter: "drop-shadow(0 0 4px #ff8835)" }} />
      <path fill="#fff5ae" d="M58 33h3v4h-3z" />
      <path fill="#189590" d="M25 58h2v18h-2zm2 8h3v4h-3zm37-7h2v26h-2zm-3 10h3v3h-3z" />
    </svg>
  );
}

export function Sky() {
  return (
    <div className="pf-sky" aria-hidden="true">
      <div className="starfield" />
      <svg className="pf-moon" viewBox="0 0 32 32" shapeRendering="crispEdges">
        <path
          fill="#abafff"
          d="M12 0h8v2h5v2h3v4h2v4h2v9h-2v4h-3v3h-4v2h-4v2h-8v-2H7v-2H4v-4H2v-4H0v-8h2V8h2V5h3V2h5z"
        />
        <path
          fill="#effdff"
          d="M12 0h8v2h5v2h3v4h2v4h1v7h-3v5h-4v3h-4v2h-9v-2H7v-2H4v-5H2v-8h2V8h2V5h3V3h3z"
        />
        <path fill="#c8dfff" d="M6 12h5v4H6zm5 6h3v3h-3zm7-15h4v3h-4zm3 19h5v2h-5zM5 17h2v2H5z" />
      </svg>
      <Island side="pf-left" />
      <Island side="pf-right" />
      <div className="pf-stars">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37 + 5) % 100) + "%",
              top: ((i * 17 + 8) % 95) + "%",
              animationDelay: -i * 0.47 + "s",
            }}
          />
        ))}
      </div>
    </div>
  );
}
