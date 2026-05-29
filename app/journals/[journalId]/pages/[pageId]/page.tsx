'use client'
import { useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useJournalStore } from '@/stores/journalStore'
import { useEditorStore } from '@/stores/editorStore'
import dynamic from 'next/dynamic'
import { ArrowLeft, ChevronLeft, ChevronRight, Save, BookOpen, Layers } from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

// Dynamic import to avoid SSR issues with Fabric.js
const EditorCanvas = dynamic(
  () => import('@/components/editor/Canvas').then((m) => ({ default: m.EditorCanvas })),
  { ssr: false, loading: () => <CanvasLoading /> }
)

const Toolbar = dynamic(
  () => import('@/components/editor/Toolbar').then((m) => ({ default: m.Toolbar })),
  { ssr: false }
)

const LayerPanel = dynamic(
  () => import('@/components/editor/LayerPanel').then((m) => ({ default: m.LayerPanel })),
  { ssr: false }
)

const EntryForm = dynamic(
  () => import('@/components/journal/EntryForm').then((m) => ({ default: m.EntryForm })),
  { ssr: false }
)

const PropertiesPanel = dynamic(
  () => import('@/components/editor/PropertiesPanel').then((m) => ({ default: m.PropertiesPanel })),
  { ssr: false }
)

export default function PageEditorPage() {
  const params = useParams()
  const router = useRouter()
  const journalId = params.journalId as string
  const pageId = params.pageId as string

  const { currentJournal, currentPage, pages, loadJournal, setCurrentPage, savedIndicator } = useJournalStore()
  const { toggleEntryPanel, toggleLayerPanel, entryPanelOpen, layerPanelOpen } = useEditorStore()

  useEffect(() => {
    if (!currentJournal) {
      loadJournal(journalId)
    }
  }, [journalId, currentJournal, loadJournal])

  useEffect(() => {
    if (pages.length > 0) {
      const page = pages.find((p) => p.id === pageId)
      if (page) setCurrentPage(page)
    }
  }, [pageId, pages, setCurrentPage])

  const currentIndex = pages.findIndex((p) => p.id === pageId)
  const prevPage = currentIndex > 0 ? pages[currentIndex - 1] : null
  const nextPage = currentIndex < pages.length - 1 ? pages[currentIndex + 1] : null

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#E8E4DC]">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-4 py-2 bg-[#F5F0E8] border-b border-[#C8BFA8] flex-shrink-0">
        <Link
          href={`/journals/${journalId}`}
          className="text-[#8B7B6B] hover:text-[#3C2F2F] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-sm text-[#8B7B6B]" style={{ fontFamily: 'var(--font-caveat), cursive' }}>
            {currentJournal?.title}
          </span>
          <span className="text-[#C8BFA8]">/</span>
          <span className="text-sm text-[#3C2F2F]" style={{ fontFamily: 'var(--font-patrick-hand), cursive' }}>
            Page {currentPage?.pageNumber ?? '—'}
          </span>
          {currentPage?.entry?.title && (
            <>
              <span className="text-[#C8BFA8]">·</span>
              <span className="text-sm text-[#4A3F35] truncate max-w-[200px]" style={{ fontFamily: 'var(--font-gloria), cursive', fontSize: 13 }}>
                {currentPage.entry.title}
              </span>
            </>
          )}
        </div>

        {/* Page navigation */}
        <div className="flex items-center gap-1">
          {prevPage && (
            <Link
              href={`/journals/${journalId}/pages/${prevPage.id}`}
              className="p-1 text-[#8B7B6B] hover:text-[#3C2F2F]"
            >
              <ChevronLeft size={16} />
            </Link>
          )}
          <span className="text-xs text-[#A89B8B] px-1" style={{ fontFamily: 'var(--font-kalam), cursive' }}>
            {currentIndex + 1} / {pages.length}
          </span>
          {nextPage && (
            <Link
              href={`/journals/${journalId}/pages/${nextPage.id}`}
              className="p-1 text-[#8B7B6B] hover:text-[#3C2F2F]"
            >
              <ChevronRight size={16} />
            </Link>
          )}
        </div>

        {/* Panel toggles */}
        <button
          onClick={toggleLayerPanel}
          className={`p-1.5 rounded transition-colors ${layerPanelOpen ? 'bg-[#E8E0D0] text-[#3C2F2F]' : 'text-[#8B7B6B] hover:text-[#3C2F2F]'}`}
          title="Layers"
        >
          <Layers size={16} />
        </button>
        <button
          onClick={toggleEntryPanel}
          className={`p-1.5 rounded transition-colors ${entryPanelOpen ? 'bg-[#E8E0D0] text-[#3C2F2F]' : 'text-[#8B7B6B] hover:text-[#3C2F2F]'}`}
          title="Journal Entry"
        >
          <BookOpen size={16} />
        </button>

        {/* Saved indicator */}
        <AnimatePresence>
          {savedIndicator && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-[#5A8B5A]"
              style={{ fontFamily: 'var(--font-kalam), cursive' }}
            >
              Saved ✓
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      {/* Editor body */}
      <div className="flex flex-1 overflow-hidden">
        <Toolbar />
        <div className="flex flex-1 relative overflow-hidden">
          <EditorCanvas />
          <PropertiesPanel />
        </div>
        <LayerPanel />
        <EntryForm />
      </div>
    </div>
  )
}

function CanvasLoading() {
  return (
    <div className="flex-1 flex items-center justify-center bg-[#E0DCD4]">
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ repeat: Infinity, duration: 0.8 }}
        className="text-5xl"
      >
        ✏️
      </motion.div>
    </div>
  )
}
