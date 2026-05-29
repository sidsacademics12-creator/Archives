'use client'
import { useEffect, useRef, useCallback, useState } from 'react'
import { useEditorStore } from '@/stores/editorStore'
import { useLayerStore } from '@/stores/layerStore'
import { useJournalStore } from '@/stores/journalStore'
import { PageTexture } from '@/components/notebook/PageTexture'
import { NotebookEffects } from '@/components/notebook/NotebookEffects'
import { createLayer } from '@/lib/canvas/layerSystem'
import {
  getCanvasJSON,
  loadCanvasJSON,
  duplicateObject,
  bringForward,
  sendBackward,
  bringToFront,
  sendToBack,
} from '@/lib/canvas/fabricHelpers'
import { schedulePageSave } from '@/lib/storage/autoSave'
import type { FabricCanvas, FabricObject, FabricEvent } from 'fabric'
import { ContextMenu } from './ContextMenu'
import { v4 as uuidv4 } from 'uuid'

const CANVAS_WIDTH = 794
const CANVAS_HEIGHT = 1123

let historyStack: string[] = []
let historyIndex = -1

export function EditorCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricRef = useRef<FabricCanvas | null>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; obj: FabricObject } | null>(null)
  const [isReady, setIsReady] = useState(false)

  const {
    activeTool, zoom, showRuledLines, showGrid, showMarginLine,
    brushColor, brushSize, setCanUndo, setCanRedo, setZoom,
  } = useEditorStore()
  const { addLayer } = useLayerStore()
  const { currentPage, savePageCanvas, showSaved } = useJournalStore()

  const pushHistory = useCallback(() => {
    if (!fabricRef.current) return
    const json = getCanvasJSON(fabricRef.current)
    historyStack = historyStack.slice(0, historyIndex + 1)
    historyStack.push(json)
    if (historyStack.length > 50) historyStack.shift()
    historyIndex = historyStack.length - 1
    setCanUndo(historyIndex > 0)
    setCanRedo(false)
  }, [setCanUndo, setCanRedo])

  const undo = useCallback(async () => {
    if (!fabricRef.current || historyIndex <= 0) return
    historyIndex--
    await loadCanvasJSON(fabricRef.current, historyStack[historyIndex])
    setCanUndo(historyIndex > 0)
    setCanRedo(true)
  }, [setCanUndo, setCanRedo])

  const redo = useCallback(async () => {
    if (!fabricRef.current || historyIndex >= historyStack.length - 1) return
    historyIndex++
    await loadCanvasJSON(fabricRef.current, historyStack[historyIndex])
    setCanUndo(true)
    setCanRedo(historyIndex < historyStack.length - 1)
  }, [setCanUndo, setCanRedo])

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return

    const initCanvas = async () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { fabric } = require('fabric') as typeof import('fabric')

      const canvas = new fabric.Canvas(canvasRef.current!, {
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        backgroundColor: '#F5F0E8',
        selection: true,
        preserveObjectStacking: true,
      })
      fabricRef.current = canvas

      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas)
      canvas.freeDrawingBrush.color = '#1a1a1a'
      canvas.freeDrawingBrush.width = 2

      canvas.on('object:added', pushHistory)
      canvas.on('object:modified', pushHistory)
      canvas.on('object:removed', pushHistory)

      canvas.on('mouse:down', (e: FabricEvent) => {
        if (e.e.button === 2) {
          e.e.preventDefault()
          const obj = canvas.getActiveObject()
          if (obj) {
            setContextMenu({ x: e.e.clientX, y: e.e.clientY, obj })
          }
        }
      })

      if (currentPage?.canvasJSON) {
        try {
          await loadCanvasJSON(canvas, currentPage.canvasJSON)
        } catch {
          // ignore malformed JSON
        }
      }

      historyStack = [getCanvasJSON(canvas)]
      historyIndex = 0
      setIsReady(true)
    }

    initCanvas()

    return () => {
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Autosave
  useEffect(() => {
    if (!isReady || !fabricRef.current || !currentPage) return
    const canvas = fabricRef.current

    const handleModified = () => {
      const json = getCanvasJSON(canvas)
      schedulePageSave({ ...currentPage, canvasJSON: json }, () => showSaved(), 10000)
    }

    canvas.on('object:modified', handleModified)
    canvas.on('object:added', handleModified)
    canvas.on('object:removed', handleModified)
    return () => {
      canvas.off('object:modified', handleModified)
      canvas.off('object:added', handleModified)
      canvas.off('object:removed', handleModified)
    }
  }, [isReady, currentPage, showSaved])

  // Tool switching
  useEffect(() => {
    if (!fabricRef.current) return
    const canvas = fabricRef.current
    const isDrawing = ['pen', 'brush', 'marker', 'eraser'].includes(activeTool)
    canvas.isDrawingMode = isDrawing

    if (isDrawing && canvas.freeDrawingBrush) {
      const sizeMap: Record<string, number> = {
        pen: brushSize,
        brush: brushSize * 2,
        marker: brushSize * 5,
        eraser: 20,
      }
      canvas.freeDrawingBrush.color = activeTool === 'eraser' ? '#F5F0E8' : brushColor
      canvas.freeDrawingBrush.width = sizeMap[activeTool] ?? brushSize
    }

    canvas.selection = activeTool === 'select'
    canvas.defaultCursor = activeTool === 'pan' ? 'grab' : 'default'
  }, [activeTool, brushColor, brushSize])

  // Zoom
  useEffect(() => {
    if (!fabricRef.current) return
    fabricRef.current.setZoom(zoom)
    fabricRef.current.setDimensions({
      width: CANVAS_WIDTH * zoom,
      height: CANVAS_HEIGHT * zoom,
    })
  }, [zoom])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = async (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (!fabricRef.current) return
      const canvas = fabricRef.current

      if (meta && e.key === 'z' && !e.shiftKey) { e.preventDefault(); await undo() }
      if (meta && (e.key === 'Z' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); await redo() }

      if (meta && e.key === 'a') {
        e.preventDefault()
        canvas.discardActiveObject()
        const all = canvas.getObjects()
        if (all.length) {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const { fabric } = require('fabric') as typeof import('fabric')
          canvas.setActiveObject(new fabric.ActiveSelection(all, { canvas }))
          canvas.renderAll()
        }
      }

      if (meta && e.key === 'd') {
        e.preventDefault()
        const obj = canvas.getActiveObject()
        if (obj) duplicateObject(canvas, obj)
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const tag = (document.activeElement as HTMLElement)?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          const obj = canvas.getActiveObject()
          if (obj) { canvas.remove(obj); canvas.renderAll() }
        }
      }

      if (e.key === 'Escape') canvas.discardActiveObject()

      const nudge = e.shiftKey ? 10 : 1
      const obj = canvas.getActiveObject()
      if (obj) {
        if (e.key === 'ArrowLeft') { obj.set({ left: ((obj.left ?? 0) as number) - nudge }); canvas.renderAll() }
        if (e.key === 'ArrowRight') { obj.set({ left: ((obj.left ?? 0) as number) + nudge }); canvas.renderAll() }
        if (e.key === 'ArrowUp') { obj.set({ top: ((obj.top ?? 0) as number) - nudge }); canvas.renderAll() }
        if (e.key === 'ArrowDown') { obj.set({ top: ((obj.top ?? 0) as number) + nudge }); canvas.renderAll() }
      }

      if (!meta && !e.shiftKey) {
        const { setTool } = useEditorStore.getState()
        if (e.key === 'v') setTool('select')
        if (e.key === 't') setTool('text')
        if (e.key === 'p') setTool('pen')
        if (e.key === 'e') setTool('eraser')
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [undo, redo])

  // Text tool click
  const handleCanvasClick = useCallback(async (e: React.MouseEvent) => {
    if (activeTool !== 'text' || !fabricRef.current) return
    const canvas = fabricRef.current
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = (e.clientX - rect.left) / zoom
    const y = (e.clientY - rect.top) / zoom

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { fabric } = require('fabric') as typeof import('fabric')
    const id = uuidv4()
    const text = new fabric.IText('Type here...', {
      left: x,
      top: y,
      fontFamily: 'Patrick Hand',
      fontSize: 18,
      fill: '#1a1a1a',
      id,
    })
    canvas.add(text)
    canvas.setActiveObject(text)
    if (text.enterEditing) text.enterEditing()
    addLayer(createLayer('Text', 'text', id, canvas.getObjects().length))
    useEditorStore.getState().setTool('select')
  }, [activeTool, zoom, addLayer])

  return (
    <div
      className="relative flex items-center justify-center flex-1 overflow-auto bg-gray-200 p-8"
      style={{
        background: 'repeating-linear-gradient(45deg, #d4d4d4, #d4d4d4 1px, #e0e0e0 1px, #e0e0e0 10px)',
      }}
    >
      <div
        className="relative shadow-2xl"
        style={{
          width: CANVAS_WIDTH * zoom,
          height: CANVAS_HEIGHT * zoom,
          boxShadow: '0 4px 20px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.15)',
        }}
        onClick={handleCanvasClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        <canvas ref={canvasRef} />
        <PageTexture
          showRuledLines={showRuledLines}
          showGrid={showGrid}
          showMarginLine={showMarginLine}
        />
        <NotebookEffects wornEdges />
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          obj={contextMenu.obj}
          canvas={fabricRef.current!}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  )
}
