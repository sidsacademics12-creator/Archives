import { create } from 'zustand'
import type { Journal, JournalPage, JournalEntry } from '@/types/journal'
import { getAllJournals, getJournal, saveJournal, getJournalPages, getPage, savePage, saveEntry } from '@/lib/storage/indexedDB'
import { createJournal, createPage } from '@/lib/storage/projectManager'

interface JournalState {
  journals: Journal[]
  currentJournal: Journal | null
  currentPage: JournalPage | null
  pages: JournalPage[]
  savedIndicator: boolean
  isLoading: boolean

  loadJournals: () => Promise<void>
  loadJournal: (id: string) => Promise<void>
  createNewJournal: (title: string, authorName?: string) => Promise<Journal>
  setCurrentJournal: (journal: Journal) => void
  loadPages: (journalId: string) => Promise<void>
  setCurrentPage: (page: JournalPage) => void
  addPage: () => Promise<JournalPage>
  savePageCanvas: (pageId: string, canvasJSON: string) => Promise<void>
  savePageEntry: (pageId: string, entry: JournalEntry) => Promise<void>
  showSaved: () => void
}

export const useJournalStore = create<JournalState>((set, get) => ({
  journals: [],
  currentJournal: null,
  currentPage: null,
  pages: [],
  savedIndicator: false,
  isLoading: false,

  loadJournals: async () => {
    set({ isLoading: true })
    const journals = await getAllJournals()
    set({ journals: journals.reverse(), isLoading: false })
  },

  loadJournal: async (id: string) => {
    set({ isLoading: true })
    const journal = await getJournal(id)
    if (journal) {
      set({ currentJournal: journal })
      await get().loadPages(id)
    }
    set({ isLoading: false })
  },

  createNewJournal: async (title: string, authorName = '') => {
    const journal = await createJournal(title, authorName)
    set((state) => ({ journals: [journal, ...state.journals] }))
    return journal
  },

  setCurrentJournal: (journal: Journal) => set({ currentJournal: journal }),

  loadPages: async (journalId: string) => {
    const pages = await getJournalPages(journalId)
    set({ pages })
    if (pages.length > 0 && !get().currentPage) {
      set({ currentPage: pages[0] })
    }
  },

  setCurrentPage: (page: JournalPage) => set({ currentPage: page }),

  addPage: async () => {
    const { currentJournal, pages } = get()
    if (!currentJournal) throw new Error('No journal selected')
    const newPage = await createPage(currentJournal.id, pages.length + 1)
    set((state) => ({ pages: [...state.pages, newPage] }))
    return newPage
  },

  savePageCanvas: async (pageId: string, canvasJSON: string) => {
    const page = await getPage(pageId)
    if (!page) return
    const updated = { ...page, canvasJSON, updatedAt: new Date() }
    await savePage(updated)
    set((state) => ({
      pages: state.pages.map((p) => (p.id === pageId ? updated : p)),
      currentPage: state.currentPage?.id === pageId ? updated : state.currentPage,
    }))
    get().showSaved()
  },

  savePageEntry: async (pageId: string, entry: JournalEntry) => {
    await saveEntry(entry)
    const page = await getPage(pageId)
    if (!page) return
    const updated = { ...page, entry, updatedAt: new Date() }
    await savePage(updated)
    set((state) => ({
      pages: state.pages.map((p) => (p.id === pageId ? updated : p)),
      currentPage: state.currentPage?.id === pageId ? updated : state.currentPage,
    }))
    get().showSaved()
  },

  showSaved: () => {
    set({ savedIndicator: true })
    setTimeout(() => set({ savedIndicator: false }), 2000)
  },
}))
