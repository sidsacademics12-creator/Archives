export type Mood = 1 | 2 | 3 | 4 | 5
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'night' | 'hot' | 'cold'

export interface JournalEntry {
  id: string
  journalId: string
  pageId: string
  date: Date
  title: string
  diaryText: string
  mood: Mood
  bestMoment: string
  worstMoment: string
  musicOfTheDay: string
  weather: Weather
  randomThought: string
  rating: number
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

export interface JournalPage {
  id: string
  journalId: string
  pageNumber: number
  canvasJSON: string
  entry: JournalEntry | null
  chapterTag: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Journal {
  id: string
  title: string
  subtitle: string
  authorName: string
  year: number
  coverStyle: CoverStyle
  coverConfig: CoverConfig
  settings: JournalSettings
  createdAt: Date
  updatedAt: Date
}

export type CoverStyle = 'classic-blue' | 'black-marble' | 'graph-paper' | 'kraft-paper' | 'spiral-sketchbook'

export interface CoverConfig {
  style: CoverStyle
  title: string
  subtitle: string
  authorName: string
  year: number
  canvasJSON?: string
}

export interface JournalSettings {
  defaultFont: string
  autosaveInterval: number
  showRuledLines: boolean
  showGrid: boolean
  showMarginLine: boolean
  snapToGrid: boolean
  gridSize: number
}

export interface Asset {
  id: string
  journalId: string
  type: 'photo' | 'sticker' | 'drawing'
  blob: Blob
  metadata: {
    name: string
    width: number
    height: number
    mimeType: string
  }
  createdAt: Date
}

export interface AppSettings {
  theme: 'light' | 'dark'
  defaultFont: string
  autosaveInterval: number
}
