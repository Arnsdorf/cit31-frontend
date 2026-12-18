import { useEffect, useState, type ReactNode } from 'react'
import { ContentPreferencesContext, type ContentPreferences } from '../ContentPreferencesContext'
import { getUser, getUserIdFromToken, updateContentPreference, type UserProfile } from '../api/account'

export default function ContentPreferencesProvider({ token, children }: { token: string; children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>()
  const [status, setStatus] = useState<ContentPreferences['status']>('loading')
  const [attempt, setAttempt] = useState(0)

  // Load the user once for both the profile greeting and the content preference.
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function loadUser() {
      try {
        const user = await getUser(getUserIdFromToken(token), token, { signal })
        if (signal.aborted) return
        if (typeof user.hideAdultContent !== 'boolean') throw new Error('Missing content preference')
        setProfile(user)
        setStatus('ready')
      } catch {
        if (!signal.aborted) setStatus('loadError')
      }
    }
    void loadUser()
    return () => controller.abort()
  }, [token, attempt])

  function retry() {
    setStatus('loading')
    setAttempt(value => value + 1)
  }

  async function save(hideAdultContent: boolean) {
    if (!profile || status === 'saving') return false
    setStatus('saving')
    try {
      const updated = await updateContentPreference(getUserIdFromToken(token), hideAdultContent, token)
      if (updated.hideAdultContent !== hideAdultContent) throw new Error('Preference not confirmed')
      setProfile(updated)
      setStatus('saved')
      return true
    } catch {
      setStatus('saveError')
      return false
    }
  }

  return (
    <ContentPreferencesContext.Provider value={{ profile, status, retry, save }}>
      {children}
    </ContentPreferencesContext.Provider>
  )
}
