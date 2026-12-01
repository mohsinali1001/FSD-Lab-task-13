import { useState } from 'react'
import { useDebounce } from 'use-debounce'

/**
 * Custom hook combining immediate input state with a debounced search value (350ms).
 */
export function useDebouncedSearch(initialValue = '', delay = 350) {
  const [searchTerm, setSearchTerm] = useState(initialValue)
  const [debouncedSearch] = useDebounce(searchTerm, delay)

  return {
    searchTerm,
    setSearchTerm,
    debouncedSearch: debouncedSearch.trim(),
    clearSearch: () => setSearchTerm(''),
  }
}
