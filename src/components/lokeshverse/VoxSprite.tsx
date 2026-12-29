// Original 40px portrait. The crystal, scarf and face animate independently.
export function VoxSprite() {
  return (
    <svg className="vox-sprite" viewBox="0 0 40 40" aria-hidden="true" shapeRendering="crispEdges">
      <g className="vox-sparks" fill="#ffde75">
        <path d="M4 8h1v2h2v1H5v2H4v-2H2v-1h2zM33 3h1v2h2v1h-2v2h-1V6h-2V5h2zM1 24h2v2H1zM28 4h1v1h-1z" />
      </g>
      <g className="vox-figure">
        <path
          fill="#080925"
          d="M15 6h4V3h11v3h-3v4h3v4h3v3h3v5h-5v7h-3v2h3v3h2v5H6v-6h4v-4H7v-7H3v-5h4v-3h4v-4h4z"
        />
        <path fill="#523997" d="M14 27h10v3h4v3h2v4H8v-3h3v-4h3z" />
        <path fill="#8c61ee" d="M9 34h3v-3h3v3h-2v3H9zm14-3h4v3h2v3h-4v-4h-2z" />
        <path fill="#008996" d="M12 26h15v5h-4v3h-3v4h-4v-6h-4z" />
        <path fill="#55fff1" d="M11 27h15v2h-4v2h-7v-1h-4zm5 6h2v4h-2z" />
        <path fill="#9a592e" d="M31 21h2v18h-2z" />
        <path fill="#ffcc63" d="M29 20h6v3h-6zm1 10h4v4h-4z" />
        <path fill="#522c71" d="M8 19h21v6h-2v2H11v-2H8z" />
        <path fill="#11102e" d="M10 20h17v5h-2v2H12v-2h-2z" />
        <g className="vox-eyes" fill="#6cfff7">
          <path d="M13 21h3v4h-3zm8 0h3v4h-3z" />
        </g>
        <path className="vox-mouth" fill="#ffbeca" d="M17 25h3v1h-3z" />
        <path fill="#53349b" d="M9 17h2v-3h2v-4h4V7h3V5h7v1h-2v5h3v4h3v2h3v3H5v-2h4z" />
        <path fill="#9763f3" d="M11 15h3v-4h4V8h3V6h4v1h-2v3h-3v3h-3v3h-6zM6 17h25v2H6z" />
        <path fill="#cda6ff" d="M7 17h9v1H7zm7-6h3v1h-3zm4-3h3v1h-3z" />
        <path fill="#11bfca" d="M11 15h17v2H11z" />
        <path fill="#ffd45d" d="M17 13h4v1h1v3h-1v1h-4v-1h-1v-3h1z" />
        <path fill="#fff9c5" d="M18 14h2v2h-2z" />
        <g className="vox-gem">
          <path fill="#087b9b" d="M31 13h3v2h2v4h-2v2h-3v-2h-2v-4h2z" />
          <path fill="#18efee" d="M32 13h1v2h2v3h-2v2h-1v-2h-2v-3h2z" />
          <path fill="white" d="M31 15h2v2h-2z" />
        </g>
      </g>
    </svg>
  );
}
