/** Versão estática (SVG) da anilha: para aparelhos modestos, economia de dados, movimento reduzido ou sem WebGL. */
export function StaticPlate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Anilha de metal com faixa vermelha e gravação ProFire">
      <defs>
        <radialGradient id="sp-body" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#4a4a4c" />
          <stop offset="0.45" stopColor="#1d1d1f" />
          <stop offset="1" stopColor="#0b0b0c" />
        </radialGradient>
        <linearGradient id="sp-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a8a8a" />
          <stop offset="0.35" stopColor="#2a2a2a" />
          <stop offset="0.7" stopColor="#5a1010" />
          <stop offset="1" stopColor="#e52222" />
        </linearGradient>
        <linearGradient id="sp-hub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#9a9a9a" />
          <stop offset="1" stopColor="#e5e5e5" />
        </linearGradient>
        <path id="sp-circle" d="M200,200 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" />
        <radialGradient id="sp-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="380" rx="150" ry="14" fill="url(#sp-shadow)" />
      <circle cx="200" cy="196" r="182" fill="url(#sp-rim)" />
      <circle cx="200" cy="196" r="168" fill="url(#sp-body)" />
      <circle cx="200" cy="196" r="146" fill="none" stroke="#e52222" strokeWidth="16" />
      <circle cx="200" cy="196" r="134" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <g transform="translate(0,-4)">
        <text fill="rgba(240,240,240,0.88)" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" fontSize="21" letterSpacing="3">
          <textPath href="#sp-circle">PROFIRE • 20 KG • ACENDA SUA MELHOR VERSÃO •</textPath>
        </text>
      </g>
      <circle cx="200" cy="196" r="48" fill="url(#sp-hub)" />
      <circle cx="200" cy="196" r="30" fill="#080808" />
      <path d="M70 120 A160 160 0 0 1 160 44" stroke="rgba(255,255,255,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}
