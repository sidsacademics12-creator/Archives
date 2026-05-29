'use client'

interface PageTextureProps {
  showRuledLines?: boolean
  showGrid?: boolean
  showMarginLine?: boolean
  className?: string
}

export function PageTexture({
  showRuledLines = true,
  showGrid = false,
  showMarginLine = true,
  className = '',
}: PageTextureProps) {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {/* Paper grain via SVG filter */}
      <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feBlend in="SourceGraphic" in2="grayNoise" mode="multiply" />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="#F5F0E8" filter="url(#paper-grain)" />
      </svg>

      {/* Subtle edge yellowing */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 60%, rgba(180, 150, 80, 0.08) 100%)',
        }}
      />

      {/* Ruled lines */}
      {showRuledLines && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1="0"
              y1={i * 28 + 28}
              x2="100%"
              y2={i * 28 + 28}
              stroke="#D4C9B5"
              strokeWidth="0.5"
            />
          ))}
        </svg>
      )}

      {/* Dot grid */}
      {showGrid && !showRuledLines && (
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="0.8" fill="#C8BFA8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dot-grid)" />
        </svg>
      )}

      {/* Left margin red line */}
      {showMarginLine && (
        <div
          className="absolute top-0 bottom-0"
          style={{ left: 60, width: 1, background: '#E8A0A0', opacity: 0.5 }}
        />
      )}
    </div>
  )
}
