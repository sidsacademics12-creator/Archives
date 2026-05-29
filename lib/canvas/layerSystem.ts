import { v4 as uuidv4 } from 'uuid'
import type { Layer, LayerType } from '@/types/canvas'

export function createLayer(name: string, type: LayerType, fabricObjectId: string, zIndex: number): Layer {
  return {
    id: uuidv4(),
    name,
    type,
    visible: true,
    locked: false,
    opacity: 1,
    fabricObjectId,
    zIndex,
    createdAt: new Date(),
  }
}

export function reorderLayers(layers: Layer[], fromIndex: number, toIndex: number): Layer[] {
  const result = [...layers]
  const [moved] = result.splice(fromIndex, 1)
  result.splice(toIndex, 0, moved)
  return result.map((layer, i) => ({ ...layer, zIndex: i }))
}

export function getLayerDisplayName(type: LayerType): string {
  const names: Record<LayerType, string> = {
    text: 'Text',
    handDrawn: 'Drawing',
    photo: 'Photo',
    comicPanel: 'Comic Panel',
    speechBubble: 'Speech Bubble',
    arrow: 'Arrow',
    decoration: 'Decoration',
    sticker: 'Sticker',
    notebookEffect: 'Effect',
    shape: 'Shape',
  }
  return names[type] ?? 'Layer'
}
