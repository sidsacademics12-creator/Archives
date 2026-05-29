'use client'
import { useState } from 'react'
import { useLayerStore } from '@/stores/layerStore'
import { Eye, EyeOff, Lock, Unlock, Trash2, Type, Pen, Image, LayoutGrid, MessageCircle, Star, Layers } from 'lucide-react'
import type { LayerType } from '@/types/canvas'
import { useEditorStore } from '@/stores/editorStore'

const layerIcons: Record<LayerType, React.ReactNode> = {
  text: <Type size={12} />,
  handDrawn: <Pen size={12} />,
  photo: <Image size={12} />,
  comicPanel: <LayoutGrid size={12} />,
  speechBubble: <MessageCircle size={12} />,
  arrow: <span style={{ fontSize: 12 }}>↗</span>,
  decoration: <Star size={12} />,
  sticker: <Star size={12} />,
  notebookEffect: <Layers size={12} />,
  shape: <span style={{ fontSize: 12 }}>□</span>,
}

export function LayerPanel() {
  const { layers, selectedLayerId, toggleVisibility, toggleLock, removeLayer, selectLayer, renameLayer } = useLayerStore()
  const { layerPanelOpen } = useEditorStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  if (!layerPanelOpen) return null

  const sorted = [...layers].sort((a, b) => b.zIndex - a.zIndex)

  return (
    <div
      className="flex flex-col border-l border-[#C8BFA8] bg-[#F5F0E8]"
      style={{ width: 200, fontFamily: 'Patrick Hand, cursive' }}
    >
      <div className="px-3 py-2 border-b border-[#D4C9B5] flex items-center gap-2">
        <Layers size={14} className="text-[#8B7B6B]" />
        <span className="text-sm font-medium text-[#3C2F2F]">Layers</span>
        <span className="ml-auto text-xs text-[#8B7B6B]">{layers.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 && (
          <div className="text-center py-8 text-xs text-[#9B8B7B] px-4">
            No layers yet.{'\n'}Start drawing or adding elements!
          </div>
        )}
        {sorted.map((layer) => (
          <div
            key={layer.id}
            className={`flex items-center gap-1.5 px-2 py-1.5 cursor-pointer border-b border-[#EDE8DC] hover:bg-[#EDE8DC] transition-colors text-xs ${
              selectedLayerId === layer.id ? 'bg-[#E8DFD0]' : ''
            }`}
            onClick={() => selectLayer(layer.id)}
          >
            <span className="text-[#8B7B6B] w-4 flex-shrink-0">{layerIcons[layer.type]}</span>

            {editingId === layer.id ? (
              <input
                className="flex-1 bg-transparent border-b border-[#CC3333] outline-none text-xs text-[#2C2C2C]"
                style={{ fontFamily: 'inherit' }}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => { renameLayer(layer.id, editName); setEditingId(null) }}
                onKeyDown={(e) => { if (e.key === 'Enter') { renameLayer(layer.id, editName); setEditingId(null) } }}
                autoFocus
              />
            ) : (
              <span
                className="flex-1 truncate text-[#2C2C2C]"
                onDoubleClick={() => { setEditingId(layer.id); setEditName(layer.name) }}
              >
                {layer.name}
              </span>
            )}

            <button
              className="text-[#9B8B7B] hover:text-[#3C2F2F] flex-shrink-0"
              onClick={(e) => { e.stopPropagation(); toggleVisibility(layer.id) }}
            >
              {layer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
            <button
              className="text-[#9B8B7B] hover:text-[#3C2F2F] flex-shrink-0"
              onClick={(e) => { e.stopPropagation(); toggleLock(layer.id) }}
            >
              {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
            <button
              className="text-[#9B8B7B] hover:text-[#CC3333] flex-shrink-0"
              onClick={(e) => { e.stopPropagation(); removeLayer(layer.id) }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
