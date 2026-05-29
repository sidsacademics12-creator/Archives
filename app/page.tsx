'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useJournalStore } from '@/stores/journalStore'
import { ImperfectionLayer } from '@/components/notebook/ImperfectionLayer'
import { Plus, BookOpen } from 'lucide-react'
import type { Journal } from '@/types/journal'
import { motion } from 'framer-motion'

const COVER_COLORS: Record<string, { bg: string; border: string; spine: string }> = {
  'classic-blue': { bg: '#3B5998', border: '#2D4474', spine: '#1E2E4F' },
  'black-marble': { bg: '#2C2C2C', border: '#1A1A1A', spine: '#111' },
  'graph-paper': { bg: '#F8F9FA', border: '#CED4DA', spine: '#ADB5BD' },
  'kraft-paper': { bg: '#C4915A', border: '#A0743E', spine: '#7A5530' },
  'spiral-sketchbook': { bg: '#F5F5F0', border: '#DDDDD8', spine: '#B0B0A8' },
}

export default function HomePage() {
  const router = useRouter()
  const { journals, loadJournals, createNewJournal, isLoading } = useJournalStore()
  const [showNewForm, setShowNewForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [seeded, setSeeded] = useState(false)

  useEffect(() => {
    loadJournals()
  }, [loadJournals])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const journal = await createNewJournal(newTitle.trim(), newAuthor.trim())
    setShowNewForm(false)
    setNewTitle('')
    setNewAuthor('')
    router.push(`/journals/${journal.id}`)
  }

  const handleSeedDemo = async () => {
    if (seeded) return
    setSeeded(true)
    const { seedDemoData } = await import('@/lib/storage/projectManager')
    const journal = await seedDemoData()
    await loadJournals()
    router.push(`/journals/${journal.id}`)
  }

  return (
    <div className="min-h-full" style={{ background: '#E8E4DC' }}>
      <header className="border-b border-[#C8BFA8] bg-[#F5F0E8] px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1
              className="text-4xl text-[#3C2F2F]"
              style={{ fontFamily: 'var(--font-gloria), Gloria Hallelujah, cursive' }}
            >
              ARCHIVES
            </h1>
            <p className="text-sm text-[#8B7B6B] mt-1" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>
              Your digital summer sketchbook
            </p>
          </div>
          <div className="flex items-center gap-3">
            {journals.length === 0 && !isLoading && (
              <button
                onClick={handleSeedDemo}
                className="btn-notebook px-4 py-2 text-sm text-[#8B7B6B]"
              >
                Load Demo
              </button>
            )}
            <button
              onClick={() => setShowNewForm(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#CC3333] text-white border border-[#AA2222] hover:bg-[#AA2222] transition-colors"
              style={{ fontFamily: 'var(--font-patrick-hand), cursive' }}
            >
              <Plus size={16} />
              New Journal
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-10">
        {isLoading ? (
          <PencilLoader />
        ) : journals.length === 0 ? (
          <EmptyState onNew={() => setShowNewForm(true)} onDemo={handleSeedDemo} />
        ) : (
          <>
            <h2 className="text-lg text-[#8B7B6B] mb-6" style={{ fontFamily: 'var(--font-caveat), cursive' }}>
              Your journals ({journals.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
              {journals.map((journal) => (
                <JournalCover
                  key={journal.id}
                  journal={journal}
                  onClick={() => router.push(`/journals/${journal.id}`)}
                />
              ))}
              <button
                onClick={() => setShowNewForm(true)}
                className="flex flex-col items-center justify-center gap-3 h-48 rounded border-2 border-dashed border-[#C8BFA8] text-[#A89B8B] hover:border-[#CC3333] hover:text-[#CC3333] transition-colors"
              >
                <Plus size={28} />
                <span className="text-sm" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>New Journal</span>
              </button>
            </div>
          </>
        )}
      </main>

      {showNewForm && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(44,36,36,0.5)' }}
          onClick={() => setShowNewForm(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#FEFAF3] border border-[#C8BFA8] rounded-xl shadow-2xl p-8 w-96"
            style={{ fontFamily: 'var(--font-patrick-hand), cursive' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl mb-6 text-[#3C2F2F]" style={{ fontFamily: 'var(--font-gloria), cursive' }}>
              New Journal
            </h2>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-[#8B7B6B] block mb-1">Journal Title *</label>
                <input
                  type="text"
                  placeholder="Summer 2025"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border-b-2 border-[#C8BFA8] bg-transparent text-lg outline-none pb-1 focus:border-[#CC3333] transition-colors text-[#2C2C2C] placeholder-[#C0B4A8]"
                  style={{ fontFamily: 'var(--font-gloria), cursive' }}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs text-[#8B7B6B] block mb-1">Property of...</label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full border-b border-[#C8BFA8] bg-transparent text-base outline-none pb-1 focus:border-[#CC3333] transition-colors text-[#2C2C2C] placeholder-[#C0B4A8]"
                  style={{ fontFamily: 'inherit' }}
                />
              </div>
              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="btn-notebook flex-1 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-[#CC3333] text-white border border-[#AA2222] hover:bg-[#AA2222] transition-colors"
                >
                  Create Journal
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}

function JournalCover({ journal, onClick }: { journal: Journal; onClick: () => void }) {
  const colors = COVER_COLORS[journal.coverStyle] ?? COVER_COLORS['classic-blue']

  return (
    <ImperfectionLayer elementId={journal.id}>
      <button
        onClick={onClick}
        className="group relative flex w-full"
        style={{ height: 192 }}
      >
        <div
          className="absolute left-0 top-0 bottom-0 rounded-l"
          style={{ width: 14, background: colors.spine }}
        />
        <div
          className="flex-1 ml-3 rounded-r flex flex-col justify-between p-4 transition-transform group-hover:-translate-y-1"
          style={{
            background: colors.bg,
            border: `2px solid ${colors.border}`,
            boxShadow: '3px 4px 10px rgba(0,0,0,0.2)',
          }}
        >
          <div>
            <p className="text-xs text-white/60 mb-1" style={{ fontFamily: 'var(--font-kalam), cursive' }}>
              {journal.year}
            </p>
            <h3
              className="text-sm font-bold text-white leading-tight"
              style={{ fontFamily: 'var(--font-gloria), cursive', fontSize: 13 }}
            >
              {journal.title}
            </h3>
          </div>
          {journal.authorName && (
            <p className="text-xs text-white/50" style={{ fontFamily: 'var(--font-kalam), cursive' }}>
              {journal.authorName}
            </p>
          )}
        </div>
      </button>
    </ImperfectionLayer>
  )
}

function EmptyState({ onNew, onDemo }: { onNew: () => void; onDemo: () => void }) {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">📔</div>
      <h2 className="text-2xl text-[#3C2F2F] mb-2" style={{ fontFamily: 'var(--font-gloria), cursive' }}>
        No journals yet
      </h2>
      <p className="text-[#8B7B6B] mb-8" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>
        Start your summer story — one page at a time
      </p>
      <div className="flex items-center justify-center gap-4">
        <button onClick={onNew} className="btn-notebook px-6 py-3 text-base text-[#3C2F2F]">
          Create my first journal
        </button>
        <button onClick={onDemo} className="text-sm text-[#8B7B6B] underline underline-offset-2 hover:text-[#CC3333]">
          or load a demo
        </button>
      </div>
    </div>
  )
}

function PencilLoader() {
  return (
    <div className="flex flex-col items-center gap-3 py-20">
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ repeat: Infinity, duration: 1 }}
        className="text-4xl"
      >
        ✏️
      </motion.div>
      <span className="text-[#8B7B6B]" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>
        Loading your memories...
      </span>
    </div>
  )
}
