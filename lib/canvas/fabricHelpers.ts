import type { FabricCanvas, FabricObject } from 'fabric'

export function bringForward(canvas: FabricCanvas, obj: FabricObject) {
  canvas.bringObjectForward(obj)
  canvas.renderAll()
}

export function sendBackward(canvas: FabricCanvas, obj: FabricObject) {
  canvas.sendObjectBackwards(obj)
  canvas.renderAll()
}

export function bringToFront(canvas: FabricCanvas, obj: FabricObject) {
  canvas.bringObjectToFront(obj)
  canvas.renderAll()
}

export function sendToBack(canvas: FabricCanvas, obj: FabricObject) {
  canvas.sendObjectToBack(obj)
  canvas.renderAll()
}

export function duplicateObject(canvas: FabricCanvas, obj: FabricObject) {
  obj.clone((cloned: FabricObject) => {
    cloned.set({
      left: ((obj.left ?? 0) as number) + 20,
      top: ((obj.top ?? 0) as number) + 20,
      evented: true,
    })
    canvas.add(cloned)
    canvas.setActiveObject(cloned)
    canvas.renderAll()
  })
}

export function lockObject(obj: FabricObject, locked: boolean) {
  obj.set({
    selectable: !locked,
    evented: !locked,
    lockMovementX: locked,
    lockMovementY: locked,
    lockRotation: locked,
    lockScalingX: locked,
    lockScalingY: locked,
  })
}

export function applyImperfection(obj: FabricObject, rotation: number, nudgeX: number, nudgeY: number) {
  obj.set({
    angle: ((obj.angle ?? 0) as number) + rotation,
    left: ((obj.left ?? 0) as number) + nudgeX,
    top: ((obj.top ?? 0) as number) + nudgeY,
  })
}

export function getCanvasJSON(canvas: FabricCanvas): string {
  return JSON.stringify(canvas.toJSON(['id', 'name', 'layerType', 'locked', 'customData']))
}

export async function loadCanvasJSON(canvas: FabricCanvas, json: string): Promise<void> {
  return new Promise((resolve) => {
    canvas.loadFromJSON(JSON.parse(json), () => {
      canvas.renderAll()
      resolve()
    })
  })
}
