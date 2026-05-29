'use client'
import { useState, useEffect, useCallback } from 'react'
import { useJournalStore } from '@/stores/journalStore'
import { useEditorStore } from '@/stores/editorStore'
import { scheduleEntrySave } from '@/lib/storage/autoSave'
import type { JournalEntry, Mood, Weather } from '@/types/journal'
import { v4 as uuidv4 } from 'uuid'
import { X, Cloud, Sun, CloudRain, Zap, Moon, Thermometer } from 'lucide-react'

const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 1, label: 'Terrible', emoji: '😫' },
  { value: 2, label: 'Meh', emoji: '😕' },
  { value: 3, label: 'Fine', emoji: '😐' },
  { value: 4, label: 'Good', emoji: '😊' },
  { value: 5, label: 'Amazing', emoji: '🤩' },
]

const WEATHERS: { value: Weather; label: string; icon: React.ReactNode }[] = [
  { value: 'sunny', label: 'Sunny', icon: <Sun size={16} /> },
  { value: 'cloudy', label: 'Cloudy', icon: <Cloud size={16} /> },
  { value: 'rainy', label: 'Rainy', icon: <CloudRain size={16} /> },
  { value: 'stormy', label: 'Stormy', icon: <Zap size={16} /> },
  { value: 'night', label: 'Night', icon: <Moon size={16} /> },
  { value: 'hot', label: 'Hot', icon: <Thermometer size={16} /> },
  { value: 'cold', label: 'Cold', icon: <Thermometer size={16} className="text-blue-400" /> },
]

export function EntryForm() {
  const { currentPage, savePageEntry, showSaved } = useJournalStore()
  const { entryPanelOpen, toggleEntryPanel } = useEditorStore()
  const [entry, setEntry] = useState<JournalEntry | null>(null)

  useEffect(() => {
    if (!currentPage) return
    if (currentPage.entry) {
      setEntry(currentPage.entry)
    } else {
      const now = new Date()
      setEntry({
        id: uuidv4(),
        journalId: currentPage.journalId,
        pageId: currentPage.id,
        date: now,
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
      })
    }
  }, [currentPage])

  const update = useCallback(
    (updates: Partial<JournalEntry>) => {
      if (!entry || !currentPage) return
      const updated = { ...entry, ...updates, updatedAt: new Date() }
      setEntry(updated)
      scheduleEntrySave(updated, () => {
        savePageEntry(currentPage.id, updated)
        showSaved()
      }, 2000)
    },
    [entry, currentPage, savePageEntry, showSaved]
  )

  if (!entryPanelOpen || !entry) return null

  const wordCount = entry.diaryText.trim().split(/\s+/).filter(Boolean).length

  return (
    <div
      className="flex flex-col border-l border-[#C8BFA8] bg-[#FEFAF3] overflow-y-auto"
      style={{ width: 300, fontFamily: 'Patrick Hand, cursive' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#D4C9B5] sticky top-0 bg-[#FEFAF3]">
        <span className="font-medium text-[#3C2F2F]" style={{ fontFamily: 'Gloria Hallelujah, cursive', fontSize: 14 }}>
          Today's Entry
        </span>
        <button onClick={toggleEntryPanel} className="text-[#8B7B6B] hover:text-[#3C2F2F]">
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {/* Date */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-1">Date</label>
          <input
            type="date"
            value={entry.date instanceof Date ? entry.date.toISOString().split('T')[0] : String(entry.date).split('T')[0]}
            onChange={(e) => update({ date: new Date(e.target.value) })}
            className="w-full bg-transparent border-b border-[#C8BFA8] text-sm text-[#2C2C2C] outline-none pb-1"
            style={{ fontFamily: 'inherit' }}
          />
        </div>

        {/* Title */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-1">Title</label>
          <input
            type="text"
            placeholder="What was today about?"
            value={entry.title}
            onChange={(e) => update({ title: e.target.value })}
            className="w-full bg-transparent border-b border-[#C8BFA8] text-base text-[#2C2C2C] outline-none pb-1 placeholder-[#C0B4A8]"
            style={{ fontFamily: 'Gloria Hallelujah, cursive', fontSize: 15 }}
          />
        </div>

        {/* Mood */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-2">Mood</label>
          <div className="flex gap-2">
            {MOODS.map((m) => (
              <button
                key={m.value}
                title={m.label}
                className={`text-xl transition-transform hover:scale-110 ${
                  entry.mood === m.value ? 'scale-125' : 'opacity-50'
                }`}
                onClick={() => update({ mood: m.value })}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Weather */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-2">Weather</label>
          <div className="flex flex-wrap gap-1.5">
            {WEATHERS.map((w) => (
              <button
                key={w.value}
                title={w.label}
                className={`flex items-center gap-1 px-2 py-1 rounded border text-xs transition-colors ${
                  entry.weather === w.value
                    ? 'bg-[#3C2F2F] text-white border-[#3C2F2F]'
                    : 'text-[#4A3F35] border-[#C8BFA8] hover:bg-[#F0EBE0]'
                }`}
                onClick={() => update({ weather: w.value })}
              >
                {w.icon}
                <span>{w.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Diary text */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-1">Dear Diary...</label>
          <textarea
            placeholder="Write anything. Nobody's reading. (Probably.)"
            value={entry.diaryText}
            onChange={(e) => update({ diaryText: e.target.value })}
            className="w-full bg-transparent border border-[#D4C9B5] rounded-lg text-sm text-[#2C2C2C] outline-none p-2 placeholder-[#C0B4A8] resize-none"
            style={{ fontFamily: 'Patrick Hand, cursive', fontSize: 15, lineHeight: 1.7, minHeight: 120 }}
            rows={6}
          />
          <span className="text-xs text-[#A89B8B]">{wordCount} words</span>
        </div>

        {/* Best / Worst */}
        <EntryField
          label="✓ Best moment"
          placeholder="The highlight of the day..."
          value={entry.bestMoment}
          onChange={(v) => update({ bestMoment: v })}
        />
        <EntryField
          label="✗ Worst moment"
          placeholder="What could've been better..."
          value={entry.worstMoment}
          onChange={(v) => update({ worstMoment: v })}
        />
        <EntryField
          label="♫ Song of the day"
          placeholder="Whatever was stuck in your head"
          value={entry.musicOfTheDay}
          onChange={(v) => update({ musicOfTheDay: v })}
        />
        <EntryField
          label="💭 Random thought"
          placeholder="One weird thought from today"
          value={entry.randomThought}
          onChange={(v) => update({ randomThought: v })}
        />

        {/* Rating */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-1">Day rating: {entry.rating}/10</label>
          <input
            type="range"
            min={1}
            max={10}
            value={entry.rating}
            onChange={(e) => update({ rating: Number(e.target.value) })}
            className="w-full accent-[#CC3333]"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="text-xs text-[#8B7B6B] block mb-1">Tags (comma-separated)</label>
          <input
            type="text"
            placeholder="summer, friends, beach..."
            value={entry.tags.join(', ')}
            onChange={(e) => update({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
            className="w-full bg-transparent border-b border-[#C8BFA8] text-sm text-[#2C2C2C] outline-none pb-1 placeholder-[#C0B4A8]"
            style={{ fontFamily: 'inherit' }}
          />
        </div>
      </div>
    </div>
  )
}

function EntryField({
  label, placeholder, value, onChange
}: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="text-xs text-[#8B7B6B] block mb-1">{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-b border-[#C8BFA8] text-sm text-[#2C2C2C] outline-none pb-1 placeholder-[#C0B4A8]"
        style={{ fontFamily: 'Patrick Hand, cursive', fontSize: 14 }}
      />
    </div>
  )
}
