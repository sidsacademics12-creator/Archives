import { create } from 'zustand'
import type { Layer } from '@/types/canvas'
import { reorderLayers } from '@/lib/canvas/layerSystem'

interface LayerState {
  layers: Layer[]
  selectedLayerId: string | null

  setLayers: (layers: Layer[]) => void
  addLayer: (layer: Layer) => void
  removeLayer: (id: string) => void
  updateLayer: (id: string, updates: Partial<Layer>) => void
  reorder: (fromIndex: number, toIndex: number) => void
  selectLayer: (id: string | null) => void
  toggleVisibility: (id: string) => void
  toggleLock: (id: string) => void
  setOpacity: (id: string, opacity: number) => void
  renameLayer: (id: string, name: string) => void
}

export const useLayerStore = create<LayerState>((set) => ({
  layers: [],
  selectedLayerId: null,

  setLayers: (layers) => set({ layers }),
  addLayer: (layer) => set((s) => ({ layers: [...s.layers, layer] })),
  removeLayer: (id) => set((s) => ({ layers: s.layers.filter((l) => l.id !== id) })),
  updateLayer: (id, updates) =>
    set((s) => ({ layers: s.layers.map((l) => (l.id === id ? { ...l, ...updates } : l)) })),
  reorder: (fromIndex, toIndex) =>
    set((s) => ({ layers: reorderLayers(s.layers, fromIndex, toIndex) })),
  selectLayer: (id) => set({ selectedLayerId: id }),
  toggleVisibility: (id) =>
    set((s) => ({
      layers: s.layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)),
    })),
  toggleLock: (id) =>
    set((s) => ({
      layers: s.layers.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l)),
    })),
  setOpacity: (id, opacity) =>
    set((s) => ({ layers: s.layers.map((l) => (l.id === id ? { ...l, opacity } : l)) })),
  renameLayer: (id, name) =>
    set((s) => ({ layers: s.layers.map((l) => (l.id === id ? { ...l, name } : l)) })),
}))
