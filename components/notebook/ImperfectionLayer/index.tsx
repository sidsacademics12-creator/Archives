'use client'
import { useMemo } from 'react'
import { getImperfection } from '@/lib/imperfection/procedural'

interface ImperfectionLayerProps {
  elementId: string
  children: React.ReactNode
  className?: string
}

export function ImperfectionLayer({ elementId, children, className = '' }: ImperfectionLayerProps) {
  const { rotation, nudgeX, nudgeY, opacity } = useMemo(
    () => getImperfection(elementId),
    [elementId]
  )

  return (
    <div
      className={className}
      style={{
        transform: `rotate(${rotation}deg) translate(${nudgeX}px, ${nudgeY}px)`,
        opacity,
      }}
    >
      {children}
    </div>
  )
}
