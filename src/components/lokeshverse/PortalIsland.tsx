import { Sprite } from "./PathArt";

// The island is drawn in whole pixels. Mirrored halves keep the arch and cliff
// aligned as the scene scales, while the trees and details vary on each side.
function Shore() {
  return (
    <>
      <path fill="#100f30" d="M5 65h115v61h-7v-7H96v-9H80v-7H61V91H44v-6H28v-8H13v-5H5z" />
      <path fill="#2c2252" d="M9 66h111v48h-13v-7H91v-6H80V90H65v-6H48v-5H30v-6H9z" />
      <path
        fill="#463073"
        d="M10 67h37v11H32v-6H10zm43 9h23v12H64v-6H53zm29 5h15v18H82zm23 9h8v13h-8z"
      />
      <path fill="#664592" d="M12 67h17v4H12zm47 9h9v7h-9zm24 8h7v9h-7zm23 10h4v5h-4z" />
      <path fill="#17153e" d="M38 69h9v6h-9zm33 7h9v18h-5V83h-4zm23 12h7v12h-7zm15 17h11v6h-11z" />
      <path fill="#0c435a" d="M4 60h49v6h25v5h24v4h18v14H99v-5H78v-5H53v-5H36v-4H13v-3H4z" />
      <path fill="#17866d" d="M4 59h52v6h22v4h24v5h18v9H98v-4H76v-6H53v-5H23v-4H4z" />
      <path fill="#64dc6b" d="M5 58h51v6h23v5h23v4h18v4H99v-4H76v-4H52v-6H5z" />
      <path fill="#c8f573" d="M5 58h25v2H5zm31 0h18v2H36zm19 6h22v2H55zm23 5h20v2H78z" />
      <path fill="#20b880" d="M8 61h9v4H8zm20 1h5v5h-5zm13-1h6v7h-6zm19 7h8v5h-8zm27 4h6v8h-6z" />
      <path
        fill="#15ae95"
        d="M26 66h2v16h-2zm3 8h2v4h-2zm39 0h2v22h-2zm-3 7h3v4h-3zm5 9h2v3h-2zm29-12h2v16h-2z"
      />
      <path fill="#56dfae" d="M26 69h2v4h-2zm42 8h2v3h-2zm31 6h2v4h-2z" />
      <g className="gate-falls">
        <path fill="url(#stream)" d="M39 58h13v55H39z" />
        <path fill="#58e6ff" d="M38 58h14v3H38zm2 4h3v13h-3zm8 0h2v7h-2z" />
        <path
          className="gate-water"
          fill="#a1fcff"
          d="M41 74h1v8h-1zm7 6h2v6h-2zm-4 8h1v4h-1zm2-21h1v6h-1z"
        />
      </g>
      <path
        fill="#52cf72"
        d="M9 58v-4h2v2h2v-5h2v7zm40 0v-5h2v3h2v-5h2v7zm28 11v-5h2v3h3v-5h2v7z"
      />
      <path fill="#ff9179" d="M12 50h4v3h-4zm69 11h4v3h-4z" />
      <path fill="#ffdd63" d="M16 53h3v3h-3zm36-4h4v3h-4z" />
    </>
  );
}

function Arch() {
  return (
    <>
      <path fill="#171332" d="M86 71v-9h3V29h6v-9h8v-8h17v10h-13v7h-4v6h-3v36z" />
      <path fill="#413976" d="M90 63V30h6v-9h8v-7h16v7h-14v7h-5v6h-3v29z" />
      <path
        fill="#8376bf"
        d="M90 31h6v5h-6zm0 7h5v9h-5zm0 11h6v11h-6zm6-27h7v6h-7zm9-8h10v5h-10z"
      />
      <path fill="#c7c7ff" d="M90 31h6v2h-6zm0 7h4v2h-4zm0 11h4v2h-4zm6-27h7v2h-7zm9-8h10v2h-10z" />
      <path fill="#584993" d="M87 61h14v9H87zm2-16h10v4H89z" />
      <path fill="#ad99ec" d="M87 61h13v2H87zm2-16h9v2h-9z" />
      <path fill="#8236ed" d="M97 65V33h4v-6h5v-6h14v44z" />
      <path fill="#f5beff" d="M98 65V34h4v-6h5v-6h13v2h-11v6h-5v6h-4v29z" />
      <path fill="#60fff7" d="M92 53h2v4h-2zm0-12h2v2h-2z" />
    </>
  );
}

export function PortalIsland() {
  return (
    <div className="gate-art" aria-hidden="true">
      <svg viewBox="0 0 240 128" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="stream" x2="0" y2="1">
            <stop stopColor="#0eccfa" />
            <stop offset="1" stopColor="#2974ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="portal" x2="0" y2="1">
            <stop stopColor="#4910a4" />
            <stop offset=".48" stopColor="#963afa" />
            <stop offset="1" stopColor="#ffa3ff" />
          </linearGradient>
          <g id="fir">
            <path fill="#1c173e" d="M-4 0v-18h8V0z" />
            <path fill="#985075" d="M-3 0v-12h2V0z" />
            <path
              fill="#0b3046"
              d="M-3-45h6v6h5v8h4v7h-3v4h6v7h4v5H6v-3H-6v3h-13v-5h4v-7h6v-4h-3v-7h4v-8h5z"
            />
            <path
              fill="#097273"
              d="M-3-45h6v6h4v6H1v5h-6v5h-7v-8h4v-8h5zm-6 24h9v4h-5v5h-14v-2h4v-6h6zm14-5h7v3H5zm1 10h9v3H6z"
            />
            <path
              fill="#31c89e"
              d="M-3-45h6v4h-6zm-5 6h6v4h-6zm-4 9h7v3h-7zm-3 10h6v3h-6zm-4 6h6v2h-6z"
            />
          </g>
          <g id="torch">
            <path fill="#321536" d="M-2 0v-14h4V0z" />
            <path fill="#b76a48" d="M-1 0v-12h1V0z" />
            <g className="gate-flame">
              <path fill="#ff7725" d="M-3-12v-7h2v-3h2v5h2v5z" />
              <path fill="#fff8a5" d="M-2-12v-4h3v4z" />
            </g>
          </g>
        </defs>
        <use href="#fir" transform="translate(46 58) scale(.64)" />
        <use href="#fir" transform="translate(194 58) scale(.79)" />
        <use href="#fir" transform="translate(30 58)" />
        <use href="#fir" transform="translate(212 58) scale(.88)" />
        <Shore />
        <g transform="translate(240 0) scale(-1 1)">
          <Shore />
        </g>
        <Arch />
        <g transform="translate(240 0) scale(-1 1)">
          <Arch />
        </g>
        <g className="gate-light">
          <path fill="url(#portal)" d="M100 66V36h4v-6h5v-6h22v6h5v6h4v30z" />
          <path
            fill="#ffc9ff"
            opacity=".48"
            d="M101 62V39h2v16h2v7zm36-1V40h2v21zm-27-33h20v-3h-20zm-4 6h2v7h-2z"
          />
          <path fill="#a875fe" d="M115 9h10v11h-10z" />
          <path fill="#ecfbff" d="M119 6h2v4h3v3h4v2h-4v3h-3v4h-2v-4h-3v-3h-4v-2h4v-3h3z" />
          <path fill="#6bfcff" d="M118 12h4v4h-4z" />
        </g>
        {Array.from({ length: 18 }, (_, i) => (
          <rect
            key={i}
            className="gate-spark"
            x={104 + ((i * 7) % 33)}
            y={40 + ((i * 11) % 24)}
            width={(i % 2) + 1}
            height={(i % 2) + 1}
            fill="#fff7ff"
            style={{ animationDelay: -i * 0.37 + "s" }}
          />
        ))}
        <path fill="#4a357d" d="M99 65h42v5h5v5h5v6H89v-6h5v-5h5z" />
        <path fill="#a388e8" d="M99 65h42v2H99zm-5 5h52v2H94zm-5 5h62v2H89z" />
        <path fill="#ffd5ff" d="M100 64h40v2h-40zm7 6h22v2h-22zm6 5h12v2h-12z" />
        <use href="#torch" x="85" y="69" />
        <use href="#torch" x="155" y="69" />
        <path fill="#38dfef" d="M87 91h3v3h-3zm-4 4h3v3h-3zm83-8h3v3h-3zm-4 4h2v2h-2z" />
      </svg>
      <Sprite kind="bot" />
      <Sprite kind="crystal" />
    </div>
  );
}
