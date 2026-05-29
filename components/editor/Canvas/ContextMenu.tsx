'use client'
import { useEffect, useRef } from 'react'
import type { FabricCanvas, FabricObject } from 'fabric'
import { bringForward, sendBackward, bringToFront, sendToBack, duplicateObject } from '@/lib/canvas/fabricHelpers'

interface ContextMenuProps {
  x: number
  y: number
  obj: FabricObject
  canvas: FabricCanvas
  onClose: () => void
}

export function ContextMenu({ x, y, obj, canvas, onClose }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [onClose])

  const items: Array<{ label: string; action: (() => void) | null; danger?: boolean }> = [
    { label: 'Bring Forward', action: () => bringForward(canvas, obj) },
    { label: 'Send Backward', action: () => sendBackward(canvas, obj) },
    { label: 'Bring to Front', action: () => bringToFront(canvas, obj) },
    { label: 'Send to Back', action: () => sendToBack(canvas, obj) },
    { label: '─', action: null },
    { label: 'Duplicate', action: () => duplicateObject(canvas, obj) },
    { label: 'Delete', action: () => { canvas.remove(obj); canvas.renderAll() }, danger: true },
  ]

  return (
    <div
      ref={ref}
      className="fixed z-50 bg-[#FEFAF3] border border-[#C8BFA8] rounded-lg shadow-lg py-1 min-w-[160px]"
      style={{ left: x, top: y, fontFamily: 'Patrick Hand, cursive' }}
    >
      {items.map((item, i) =>
        item.label === '─' ? (
          <div key={i} className="border-t border-[#D4C9B5] my-1" />
        ) : (
          <button
            key={i}
            className={`w-full text-left px-4 py-1.5 text-sm hover:bg-[#F0EBE0] transition-colors ${
              item.danger ? 'text-[#CC3333]' : 'text-[#2C2C2C]'
            }`}
            onClick={() => { item.action?.(); onClose() }}
          >
            {item.label}
          </button>
        )
      )}
    </div>
  )
}
