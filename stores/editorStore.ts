import { create } from 'zustand'
import type { ToolMode } from '@/types/canvas'

interface EditorState {
  activeTool: ToolMode
  zoom: number
  isPanning: boolean
  snapToGrid: boolean
  gridSize: number
  showGrid: boolean
  showRuledLines: boolean
  showMarginLine: boolean
  brushColor: string
  brushSize: number
  brushType: 'pen' | 'brush' | 'marker'
  canUndo: boolean
  canRedo: boolean
  entryPanelOpen: boolean
  layerPanelOpen: boolean

  setTool: (tool: ToolMode) => void
  setZoom: (zoom: number) => void
  setSnapToGrid: (snap: boolean) => void
  toggleGrid: () => void
  toggleRuledLines: () => void
  setBrushColor: (color: string) => void
  setBrushSize: (size: number) => void
  setBrushType: (type: 'pen' | 'brush' | 'marker') => void
  setCanUndo: (can: boolean) => void
  setCanRedo: (can: boolean) => void
  toggleEntryPanel: () => void
  toggleLayerPanel: () => void
}

export const useEditorStore = create<EditorState>((set) => ({
  activeTool: 'select',
  zoom: 1,
  isPanning: false,
  snapToGrid: false,
  gridSize: 8,
  showGrid: false,
  showRuledLines: true,
  showMarginLine: true,
  brushColor: '#1a1a1a',
  brushSize: 2,
  brushType: 'pen',
  canUndo: false,
  canRedo: false,
  entryPanelOpen: false,
  layerPanelOpen: true,

  setTool: (tool) => set({ activeTool: tool }),
  setZoom: (zoom) => set({ zoom: Math.min(4, Math.max(0.25, zoom)) }),
  setSnapToGrid: (snap) => set({ snapToGrid: snap }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleRuledLines: () => set((s) => ({ showRuledLines: !s.showRuledLines })),
  setBrushColor: (color) => set({ brushColor: color }),
  setBrushSize: (size) => set({ brushSize: size }),
  setBrushType: (type) => set({ brushType: type }),
  setCanUndo: (can) => set({ canUndo: can }),
  setCanRedo: (can) => set({ canRedo: can }),
  toggleEntryPanel: () => set((s) => ({ entryPanelOpen: !s.entryPanelOpen })),
  toggleLayerPanel: () => set((s) => ({ layerPanelOpen: !s.layerPanelOpen })),
}))
