'use client'
import { useEditorStore } from '@/stores/editorStore'
import type { ToolMode } from '@/types/canvas'
import {
  MousePointer2, Type, Pen, Square, LayoutGrid, MessageCircle,
  Image, Sticker, Eraser, Move, PaintBucket, Minus, Plus,
  BookOpen, Layers
} from 'lucide-react'

const tools: { mode: ToolMode; icon: React.ReactNode; label: string; shortcut?: string }[] = [
  { mode: 'select', icon: <MousePointer2 size={18} />, label: 'Select', shortcut: 'V' },
  { mode: 'text', icon: <Type size={18} />, label: 'Text', shortcut: 'T' },
  { mode: 'pen', icon: <Pen size={18} />, label: 'Pen', shortcut: 'P' },
  { mode: 'shape', icon: <Square size={18} />, label: 'Shape', shortcut: 'S' },
  { mode: 'comicPanel', icon: <LayoutGrid size={18} />, label: 'Comic Panel', shortcut: 'C' },
  { mode: 'speechBubble', icon: <MessageCircle size={18} />, label: 'Speech Bubble', shortcut: 'B' },
  { mode: 'photo', icon: <Image size={18} />, label: 'Photo', shortcut: 'I' },
  { mode: 'sticker', icon: <Sticker size={18} />, label: 'Sticker', shortcut: 'K' },
  { mode: 'eraser', icon: <Eraser size={18} />, label: 'Eraser', shortcut: 'E' },
]

export function Toolbar() {
  const { activeTool, setTool, zoom, setZoom, toggleLayerPanel, toggleEntryPanel } = useEditorStore()

  return (
    <div
      className="flex flex-col items-center py-4 px-2 gap-1 border-r border-[#C8BFA8] bg-[#F5F0E8]"
      style={{
        width: 56,
        minHeight: '100%',
        boxShadow: '2px 0 6px rgba(0,0,0,0.06)',
      }}
    >
      {/* Tool buttons */}
      {tools.map((tool) => (
        <ToolButton
          key={tool.mode}
          active={activeTool === tool.mode}
          onClick={() => setTool(tool.mode)}
          title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
        >
          {tool.icon}
        </ToolButton>
      ))}

      <div className="flex-1" />

      {/* Zoom controls */}
      <div className="flex flex-col items-center gap-1 mt-2">
        <ToolButton onClick={() => setZoom(zoom + 0.1)} title="Zoom in">
          <Plus size={14} />
        </ToolButton>
        <span
          className="text-[10px] text-[#8B7B6B] select-none"
          style={{ fontFamily: 'Patrick Hand, cursive' }}
        >
          {Math.round(zoom * 100)}%
        </span>
        <ToolButton onClick={() => setZoom(zoom - 0.1)} title="Zoom out">
          <Minus size={14} />
        </ToolButton>
      </div>

      <div className="w-full border-t border-[#D4C9B5] my-2" />

      <ToolButton onClick={toggleLayerPanel} title="Layers">
        <Layers size={18} />
      </ToolButton>
      <ToolButton onClick={toggleEntryPanel} title="Journal Entry">
        <BookOpen size={18} />
      </ToolButton>
    </div>
  )
}

function ToolButton({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode
  active?: boolean
  onClick: () => void
  title?: string
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`
        w-10 h-10 flex items-center justify-center rounded-lg transition-all
        border font-medium select-none
        ${active
          ? 'bg-[#CC3333] text-white border-[#AA2222] shadow-sm'
          : 'bg-[#FEFAF3] text-[#4A3F35] border-[#C8BFA8] hover:bg-[#F0EBE0] hover:border-[#A89B8B]'
        }
      `}
      style={{
        boxShadow: active
          ? '0 2px 4px rgba(180,40,40,0.2)'
          : '0 1px 3px rgba(0,0,0,0.08)',
      }}
    >
      {children}
    </button>
  )
}
