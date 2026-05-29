'use client'
import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useJournalStore } from '@/stores/journalStore'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowLeft, Plus, BookOpen } from 'lucide-react'
import { ImperfectionLayer } from '@/components/notebook/ImperfectionLayer'

export default function JournalPage() {
  const params = useParams()
  const router = useRouter()
  const journalId = params.journalId as string
  const { currentJournal, pages, loadJournal, addPage, isLoading } = useJournalStore()

  useEffect(() => {
    loadJournal(journalId)
  }, [journalId, loadJournal])

  const handleAddPage = async () => {
    const page = await addPage()
    router.push(`/journals/${journalId}/pages/${page.id}`)
  }

  if (isLoading || !currentJournal) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="text-4xl"
        >
          ✏️
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[#E8E4DC]">
      <header className="border-b border-[#C8BFA8] bg-[#F5F0E8] px-6 py-4 flex items-center gap-4">
        <Link href="/" className="text-[#8B7B6B] hover:text-[#3C2F2F] transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl text-[#3C2F2F]" style={{ fontFamily: 'var(--font-gloria), cursive' }}>
            {currentJournal.title}
          </h1>
          <p className="text-xs text-[#8B7B6B]">{pages.length} pages</p>
        </div>
        <button
          onClick={handleAddPage}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#CC3333] text-white border border-[#AA2222] hover:bg-[#AA2222] transition-colors text-sm"
          style={{ fontFamily: 'var(--font-patrick-hand), cursive' }}
        >
          <Plus size={16} />
          Add Page
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {pages.map((page, i) => (
            <ImperfectionLayer key={page.id} elementId={page.id}>
              <Link href={`/journals/${journalId}/pages/${page.id}`}>
                <div
                  className="relative bg-[#F5F0E8] rounded border border-[#D4C9B5] p-4 hover:-translate-y-1 transition-transform cursor-pointer"
                  style={{
                    height: 180,
                    boxShadow: '2px 3px 8px rgba(0,0,0,0.12)',
                  }}
                >
                  {/* Ruled lines */}
                  <div className="absolute inset-0 overflow-hidden rounded opacity-40">
                    {Array.from({ length: 8 }, (_, i) => (
                      <div
                        key={i}
                        className="absolute w-full border-t border-[#D4C9B5]"
                        style={{ top: i * 20 + 30 }}
                      />
                    ))}
                  </div>
                  <div className="relative">
                    <span className="text-xs text-[#8B7B6B] block mb-1" style={{ fontFamily: 'var(--font-kalam), cursive' }}>
                      Page {page.pageNumber}
                    </span>
                    {page.entry ? (
                      <>
                        <h3 className="text-sm text-[#3C2F2F] font-medium leading-tight" style={{ fontFamily: 'var(--font-gloria), cursive', fontSize: 12 }}>
                          {page.entry.title || 'Untitled'}
                        </h3>
                        <p className="text-xs text-[#8B7B6B] mt-1" style={{ fontFamily: 'var(--font-caveat), cursive' }}>
                          {new Date(page.entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                        <div className="mt-2 text-base">
                          {['😫','😕','😐','😊','🤩'][page.entry.mood - 1]}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-[#B0A090] mt-2" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>
                        blank page...
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            </ImperfectionLayer>
          ))}

          {/* Add page card */}
          <button
            onClick={handleAddPage}
            className="flex flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-[#C8BFA8] text-[#A89B8B] hover:border-[#CC3333] hover:text-[#CC3333] transition-colors"
            style={{ height: 180 }}
          >
            <Plus size={24} />
            <span className="text-xs" style={{ fontFamily: 'var(--font-indie-flower), cursive' }}>New Page</span>
          </button>
        </div>
      </main>
    </div>
  )
}
