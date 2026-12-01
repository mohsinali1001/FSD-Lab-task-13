import { useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useDataStore } from '@/store/useDataStore'

/**
 * Shared debounced search hook synchronized with a module's Zustand filter slice.
 */
export function useModuleSearch(moduleName, delay = 350) {
  const storedSearch = useDataStore((s) => s.filters[moduleName].search)
  const setModuleFilter = useDataStore((s) => s.setModuleFilter)

  const [localInput, setLocalInput] = useState(storedSearch || '')
  const [prevStored, setPrevStored] = useState(storedSearch)
  const [lastCommitted, setLastCommitted] = useState(storedSearch)

  // Sync from store only when an external change (e.g. header quick-jump or reset) occurred
  if (storedSearch !== prevStored) {
    setPrevStored(storedSearch)
    if (storedSearch !== lastCommitted) {
      setLocalInput(storedSearch || '')
    }
  }

  const commitToStore = useDebouncedCallback((val) => {
    const trimmed = val.trim()
    setLastCommitted(trimmed)
    setModuleFilter(moduleName, { search: trimmed })
  }, delay)

  const handleSearchChange = (value) => {
    setLocalInput(value)
    commitToStore(value)
  }

  const clearSearchInput = () => {
    commitToStore.cancel()
    setLastCommitted('')
    setLocalInput('')
  }

  return {
    searchInput: localInput,
    setSearchInput: handleSearchChange,
    clearSearchInput,
    activeSearch: (storedSearch || '').trim(),
  }
}
