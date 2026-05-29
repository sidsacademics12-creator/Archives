'use client'
import { useEditorStore } from '@/stores/editorStore'

const BRUSH_COLORS = [
  { label: 'Ink Black', value: '#1a1a1a' },
  { label: 'Dark Blue', value: '#1a2f5e' },
  { label: 'Red Ink', value: '#CC3333' },
  { label: 'Pencil Gray', value: '#888888' },
]

export function PropertiesPanel() {
  const { activeTool, brushColor, brushSize, brushType, setBrushColor, setBrushSize, setBrushType } = useEditorStore()

  if (!['pen', 'brush', 'marker', 'eraser'].includes(activeTool)) return null

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#FEFAF3] border border-[#C8BFA8] rounded-xl px-4 py-2 flex items-center gap-4 shadow-md z-20"
      style={{ fontFamily: 'Patrick Hand, cursive' }}
    >
      {activeTool !== 'eraser' && (
        <>
          <div className="flex items-center gap-1.5">
            {BRUSH_COLORS.map((c) => (
              <button
                key={c.value}
                title={c.label}
                className="w-5 h-5 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  background: c.value,
                  borderColor: brushColor === c.value ? '#CC3333' : 'transparent',
                }}
                onClick={() => setBrushColor(c.value)}
              />
            ))}
          </div>
          <div className="h-4 w-px bg-[#D4C9B5]" />
          <div className="flex items-center gap-2">
            {(['pen', 'brush', 'marker'] as const).map((t) => (
              <button
                key={t}
                className={`text-xs px-2 py-0.5 rounded border capitalize transition-colors ${
                  brushType === t
                    ? 'bg-[#3C2F2F] text-white border-[#3C2F2F]'
                    : 'text-[#4A3F35] border-[#C8BFA8] hover:bg-[#F0EBE0]'
                }`}
                onClick={() => { setBrushType(t); useEditorStore.getState().setTool(t) }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-[#D4C9B5]" />
        </>
      )}

      <div className="flex items-center gap-2">
        <span className="text-xs text-[#8B7B6B]">Size</span>
        <input
          type="range"
          min={1}
          max={20}
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-20 accent-[#CC3333]"
        />
        <span className="text-xs text-[#4A3F35] w-4">{brushSize}</span>
      </div>
    </div>
  )
}
