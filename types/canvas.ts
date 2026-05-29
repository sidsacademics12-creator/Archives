export type LayerType =
  | 'text'
  | 'handDrawn'
  | 'photo'
  | 'comicPanel'
  | 'speechBubble'
  | 'arrow'
  | 'decoration'
  | 'sticker'
  | 'notebookEffect'
  | 'shape'

export interface Layer {
  id: string
  name: string
  type: LayerType
  visible: boolean
  locked: boolean
  opacity: number
  fabricObjectId: string
  zIndex: number
  createdAt: Date
}

export type ToolMode =
  | 'select'
  | 'text'
  | 'pen'
  | 'brush'
  | 'marker'
  | 'eraser'
  | 'shape'
  | 'comicPanel'
  | 'speechBubble'
  | 'photo'
  | 'sticker'
  | 'pan'

export type SpeechBubbleType = 'round' | 'spiky' | 'square' | 'scream' | 'whisper'

export type TextType =
  | 'diaryEntry'
  | 'caption'
  | 'heading'
  | 'sideNote'
  | 'crossedOut'
  | 'speechBubble'
  | 'underlined'
  | 'circled'

export interface CanvasHistoryState {
  canvasJSON: string
  timestamp: number
}

export interface ImperfectionValues {
  rotation: number
  nudgeX: number
  nudgeY: number
  opacity: number
}
