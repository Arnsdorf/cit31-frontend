import { createContext } from 'react'
import type { UserProfile } from './api/account'

export interface ContentPreferences {
  profile: UserProfile | undefined
  status: 'loading' | 'ready' | 'saving' | 'saved' | 'loadError' | 'saveError'
  retry: () => void
  save: (hideAdultContent: boolean) => Promise<boolean>
}

// Guests have no account preference. A signed-in profile can still be loading.
export const ContentPreferencesContext = createContext<ContentPreferences | null>(null)
