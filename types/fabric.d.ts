declare module 'fabric' {
  export const fabric: {
    Canvas: new (el: HTMLCanvasElement | string, options?: Record<string, unknown>) => FabricCanvas
    StaticCanvas: new (el: HTMLCanvasElement | string, options?: Record<string, unknown>) => FabricCanvas
    IText: new (text: string, options?: Record<string, unknown>) => FabricIText
    Textbox: new (text: string, options?: Record<string, unknown>) => FabricIText
    Image: {
      fromURL: (url: string, callback: (img: FabricObject) => void, options?: Record<string, unknown>) => void
    }
    Rect: new (options?: Record<string, unknown>) => FabricObject
    Circle: new (options?: Record<string, unknown>) => FabricObject
    Group: new (objects: FabricObject[], options?: Record<string, unknown>) => FabricObject
    Path: new (path: string, options?: Record<string, unknown>) => FabricObject
    PencilBrush: new (canvas: FabricCanvas) => FabricBrush
    ActiveSelection: new (objects: FabricObject[], options?: { canvas?: FabricCanvas }) => FabricObject
    util: {
      loadImage: (url: string) => Promise<HTMLImageElement>
    }
  }

  export interface FabricCanvas {
    add: (...objects: FabricObject[]) => FabricCanvas
    remove: (...objects: FabricObject[]) => FabricCanvas
    getObjects: () => FabricObject[]
    getActiveObject: () => FabricObject | null
    setActiveObject: (obj: FabricObject) => FabricCanvas
    discardActiveObject: () => FabricCanvas
    renderAll: () => FabricCanvas
    dispose: () => void
    toJSON: (props?: string[]) => Record<string, unknown>
    loadFromJSON: (json: Record<string, unknown> | string, callback: () => void) => FabricCanvas
    setZoom: (zoom: number) => FabricCanvas
    setDimensions: (dims: { width: number; height: number }) => FabricCanvas
    bringObjectForward: (obj: FabricObject) => FabricCanvas
    sendObjectBackwards: (obj: FabricObject) => FabricCanvas
    bringObjectToFront: (obj: FabricObject) => FabricCanvas
    sendObjectToBack: (obj: FabricObject) => FabricCanvas
    on: (event: string, handler: (e: FabricEvent) => void) => FabricCanvas
    off: (event: string, handler?: (e: FabricEvent) => void) => FabricCanvas
    isDrawingMode: boolean
    freeDrawingBrush: FabricBrush
    selection: boolean
    defaultCursor: string
    backgroundColor: string | undefined
    preserveObjectStacking: boolean
    width: number
    height: number
  }

  export interface FabricObject {
    get: (prop: string) => unknown
    set: (props: Record<string, unknown> | string, value?: unknown) => FabricObject
    clone: (callback: (obj: FabricObject) => void) => void
    enterEditing?: () => void
    left?: number
    top?: number
    angle?: number
    selectable?: boolean
    evented?: boolean
    lockMovementX?: boolean
    lockMovementY?: boolean
    lockRotation?: boolean
    lockScalingX?: boolean
    lockScalingY?: boolean
    opacity?: number
    visible?: boolean
  }

  export interface FabricIText extends FabricObject {
    enterEditing: () => void
    exitEditing: () => void
    text: string
  }

  export interface FabricBrush {
    color: string
    width: number
  }

  export interface FabricEvent {
    e: MouseEvent & PointerEvent & { button?: number }
    target?: FabricObject
  }
}
