import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type { Journal, JournalPage, JournalEntry, Asset, AppSettings } from '@/types/journal'

interface ArchivesDB extends DBSchema {
  journals: {
    key: string
    value: Journal
    indexes: { 'by-updatedAt': Date }
  }
  pages: {
    key: string
    value: JournalPage
    indexes: { 'by-journalId': string; 'by-journalId-pageNumber': [string, number] }
  }
  entries: {
    key: string
    value: JournalEntry
    indexes: { 'by-pageId': string; 'by-journalId': string }
  }
  assets: {
    key: string
    value: Asset
    indexes: { 'by-journalId': string }
  }
  settings: {
    key: string
    value: AppSettings
  }
}

let db: IDBPDatabase<ArchivesDB> | null = null

export async function getDB(): Promise<IDBPDatabase<ArchivesDB>> {
  if (db) return db
  db = await openDB<ArchivesDB>('archives-db', 1, {
    upgrade(database) {
      const journals = database.createObjectStore('journals', { keyPath: 'id' })
      journals.createIndex('by-updatedAt', 'updatedAt')

      const pages = database.createObjectStore('pages', { keyPath: 'id' })
      pages.createIndex('by-journalId', 'journalId')
      pages.createIndex('by-journalId-pageNumber', ['journalId', 'pageNumber'])

      const entries = database.createObjectStore('entries', { keyPath: 'id' })
      entries.createIndex('by-pageId', 'pageId')
      entries.createIndex('by-journalId', 'journalId')

      const assets = database.createObjectStore('assets', { keyPath: 'id' })
      assets.createIndex('by-journalId', 'journalId')

      database.createObjectStore('settings', { keyPath: 'id' })
    },
  })
  return db
}

// Journals
export async function getAllJournals(): Promise<Journal[]> {
  const database = await getDB()
  return database.getAllFromIndex('journals', 'by-updatedAt')
}

export async function getJournal(id: string): Promise<Journal | undefined> {
  const database = await getDB()
  return database.get('journals', id)
}

export async function saveJournal(journal: Journal): Promise<void> {
  const database = await getDB()
  await database.put('journals', journal)
}

export async function deleteJournal(id: string): Promise<void> {
  const database = await getDB()
  const tx = database.transaction(['journals', 'pages', 'entries', 'assets'], 'readwrite')
  await tx.objectStore('journals').delete(id)
  const pages = await tx.objectStore('pages').index('by-journalId').getAll(id)
  for (const page of pages) {
    await tx.objectStore('pages').delete(page.id)
    const entries = await tx.objectStore('entries').index('by-pageId').getAll(page.id)
    for (const entry of entries) {
      await tx.objectStore('entries').delete(entry.id)
    }
  }
  const assets = await tx.objectStore('assets').index('by-journalId').getAll(id)
  for (const asset of assets) {
    await tx.objectStore('assets').delete(asset.id)
  }
  await tx.done
}

// Pages
export async function getJournalPages(journalId: string): Promise<JournalPage[]> {
  const database = await getDB()
  const pages = await database.getAllFromIndex('pages', 'by-journalId', journalId)
  return pages.sort((a, b) => a.pageNumber - b.pageNumber)
}

export async function getPage(id: string): Promise<JournalPage | undefined> {
  const database = await getDB()
  return database.get('pages', id)
}

export async function savePage(page: JournalPage): Promise<void> {
  const database = await getDB()
  await database.put('pages', page)
}

export async function deletePage(id: string): Promise<void> {
  const database = await getDB()
  const tx = database.transaction(['pages', 'entries'], 'readwrite')
  await tx.objectStore('pages').delete(id)
  const entries = await tx.objectStore('entries').index('by-pageId').getAll(id)
  for (const entry of entries) {
    await tx.objectStore('entries').delete(entry.id)
  }
  await tx.done
}

// Entries
export async function getEntry(pageId: string): Promise<JournalEntry | undefined> {
  const database = await getDB()
  const entries = await database.getAllFromIndex('entries', 'by-pageId', pageId)
  return entries[0]
}

export async function getJournalEntries(journalId: string): Promise<JournalEntry[]> {
  const database = await getDB()
  return database.getAllFromIndex('entries', 'by-journalId', journalId)
}

export async function saveEntry(entry: JournalEntry): Promise<void> {
  const database = await getDB()
  await database.put('entries', entry)
}

// Assets
export async function saveAsset(asset: Asset): Promise<void> {
  const database = await getDB()
  await database.put('assets', asset)
}

export async function getAsset(id: string): Promise<Asset | undefined> {
  const database = await getDB()
  return database.get('assets', id)
}

// Settings
export async function getSettings(): Promise<AppSettings> {
  const database = await getDB()
  const settings = await database.get('settings', 'app')
  return settings ?? { theme: 'light', defaultFont: 'Patrick Hand', autosaveInterval: 10000 }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const database = await getDB()
  await database.put('settings', { ...settings, id: 'app' } as AppSettings & { id: string })
}
