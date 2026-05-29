import { savePage, saveEntry } from './indexedDB'
import type { JournalPage, JournalEntry } from '@/types/journal'

let saveTimer: ReturnType<typeof setTimeout> | null = null
let entryTimer: ReturnType<typeof setTimeout> | null = null

export function schedulePageSave(page: JournalPage, onSaved?: () => void, delay = 10000) {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    await savePage({ ...page, updatedAt: new Date() })
    onSaved?.()
  }, delay)
}

export function scheduleEntrySave(entry: JournalEntry, onSaved?: () => void, delay = 2000) {
  if (entryTimer) clearTimeout(entryTimer)
  entryTimer = setTimeout(async () => {
    await saveEntry({ ...entry, updatedAt: new Date() })
    onSaved?.()
  }, delay)
}

export function flushSaves() {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  if (entryTimer) {
    clearTimeout(entryTimer)
    entryTimer = null
  }
}
