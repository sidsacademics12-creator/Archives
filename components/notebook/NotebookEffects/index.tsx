'use client'

interface NotebookEffectsProps {
  foldedCorner?: boolean
  coffeeStain?: boolean
  tapeOverlay?: boolean
  wornEdges?: boolean
}

export function NotebookEffects({
  foldedCorner,
  coffeeStain,
  tapeOverlay,
  wornEdges,
}: NotebookEffectsProps) {
  return (
    <>
      {/* Folded corner */}
      {foldedCorner && (
        <div className="absolute bottom-0 right-0 pointer-events-none" style={{ width: 36, height: 36 }}>
          <svg viewBox="0 0 36 36" width="36" height="36">
            <polygon points="0,36 36,0 36,36" fill="#EDE8DC" stroke="#C8BFA8" strokeWidth="0.5" />
            <line x1="0" y1="36" x2="36" y2="0" stroke="#C8BFA8" strokeWidth="0.5" />
          </svg>
        </div>
      )}

      {/* Coffee stain */}
      {coffeeStain && (
        <div className="absolute pointer-events-none" style={{ top: 80, right: 60 }}>
          <svg width="80" height="70" viewBox="0 0 80 70">
            <ellipse cx="40" cy="35" rx="38" ry="30" fill="rgba(139, 90, 43, 0.12)" />
            <ellipse cx="40" cy="35" rx="30" ry="22" fill="rgba(139, 90, 43, 0.06)" />
            <ellipse
              cx="40"
              cy="35"
              rx="38"
              ry="30"
              fill="none"
              stroke="rgba(139, 90, 43, 0.2)"
              strokeWidth="2"
              style={{ filter: 'blur(2px)' }}
            />
          </svg>
        </div>
      )}

      {/* Tape overlay */}
      {tapeOverlay && (
        <div
          className="absolute pointer-events-none"
          style={{ top: 20, left: '50%', transform: 'translateX(-50%) rotate(-1.5deg)' }}
        >
          <div
            style={{
              width: 80,
              height: 22,
              background: 'rgba(255, 240, 180, 0.55)',
              border: '1px solid rgba(200, 180, 120, 0.3)',
            }}
          />
        </div>
      )}

      {/* Worn edges vignette */}
      {wornEdges && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 70%, rgba(100, 80, 50, 0.15) 100%)',
            borderRadius: 2,
          }}
        />
      )}
    </>
  )
}
