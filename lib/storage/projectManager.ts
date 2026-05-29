import { v4 as uuidv4 } from 'uuid'
import type { Journal, JournalPage, JournalEntry } from '@/types/journal'
import { saveJournal, savePage, saveEntry, getJournal, getJournalPages, getJournalEntries } from './indexedDB'

export async function createJournal(title: string, authorName: string = ''): Promise<Journal> {
  const now = new Date()
  const journal: Journal = {
    id: uuidv4(),
    title,
    subtitle: 'Do Not Read — Seriously',
    authorName,
    year: now.getFullYear(),
    coverStyle: 'classic-blue',
    coverConfig: {
      style: 'classic-blue',
      title,
      subtitle: 'Do Not Read — Seriously',
      authorName,
      year: now.getFullYear(),
    },
    settings: {
      defaultFont: 'Patrick Hand',
      autosaveInterval: 10000,
      showRuledLines: true,
      showGrid: false,
      showMarginLine: true,
      snapToGrid: false,
      gridSize: 8,
    },
    createdAt: now,
    updatedAt: now,
  }
  await saveJournal(journal)
  // Create first page automatically
  await createPage(journal.id, 1)
  return journal
}

export async function createPage(journalId: string, pageNumber: number): Promise<JournalPage> {
  const now = new Date()
  const page: JournalPage = {
    id: uuidv4(),
    journalId,
    pageNumber,
    canvasJSON: '{"version":"5.3.0","objects":[]}',
    entry: null,
    chapterTag: null,
    createdAt: now,
    updatedAt: now,
  }
  await savePage(page)
  return page
}

export async function createEntry(
  pageId: string,
  journalId: string,
  date: Date
): Promise<JournalEntry> {
  const now = new Date()
  const entry: JournalEntry = {
    id: uuidv4(),
    journalId,
    pageId,
    date,
    title: '',
    diaryText: '',
    mood: 3,
    bestMoment: '',
    worstMoment: '',
    musicOfTheDay: '',
    weather: 'sunny',
    randomThought: '',
    rating: 5,
    tags: [],
    createdAt: now,
    updatedAt: now,
  }
  await saveEntry(entry)
  return entry
}

export async function seedDemoData(): Promise<Journal> {
  const journal = await createJournal('Summer 2025', 'Me')
  const pages = await getJournalPages(journal.id)
  const firstPage = pages[0]

  // Page 1 - June 1
  const entry1 = await createEntry(firstPage.id, journal.id, new Date('2025-06-01'))
  entry1.title = 'Day One (Finally)'
  entry1.mood = 4
  entry1.diaryText =
    "School is OVER. I can't even describe how good it felt to walk out those doors. Marcus kept saying we should celebrate but none of us could figure out how so we just drove around for two hours. Classic."
  entry1.bestMoment = 'The last bell'
  entry1.worstMoment = 'Realized I have nothing planned for the whole summer'
  entry1.musicOfTheDay = 'something loud'
  entry1.weather = 'sunny'
  await saveEntry(entry1)

  // Update first page with entry
  firstPage.entry = entry1
  firstPage.updatedAt = new Date()
  await savePage(firstPage)

  // Page 2 - June 3
  const page2 = await createPage(journal.id, 2)
  const entry2 = await createEntry(page2.id, journal.id, new Date('2025-06-03'))
  entry2.title = 'The Basketball Situation'
  entry2.mood = 3
  entry2.diaryText =
    'Marcus challenged literally everyone to basketball and lost every single game. He blames his shoes. He has blamed his shoes three times this week.'
  entry2.bestMoment = 'Watching Marcus lose'
  entry2.worstMoment = 'I also lost'
  entry2.musicOfTheDay = 'whatever was playing'
  entry2.weather = 'hot'
  await saveEntry(entry2)
  page2.entry = entry2
  page2.updatedAt = new Date()
  await savePage(page2)

  return journal
}
