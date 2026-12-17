import { useEffect, useRef } from 'react'
import Dropdown from 'react-bootstrap/Dropdown'
import './Navbar.css'

export default function Navbar({ signedIn, onLogout, onSearch }: { signedIn: boolean; onLogout: () => void; onSearch: (query: string) => void }) {
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        search.current?.focus()
        search.current?.select()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  return (
    <nav className="cit-nav" aria-label="Main">
      <a className="cit-brand" href="/">CIT31</a>
      <div className="cit-links">
        <a href="/#movies">Movies</a>
        <a href="/#tv">TV Shows</a>
      </div>
      <form role="search" action="/search" onSubmit={event => {
        event.preventDefault()
        const query = search.current?.value.trim()
        if (query) onSearch(query)
      }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" />
          <path d="M11 11l4 4" />
        </svg>
        <input ref={search} type="search" name="q" required aria-label="Search titles"
          placeholder="Search titles..." defaultValue={new URLSearchParams(location.search).get('q') ?? ''} />
        <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
      </form>
      <Dropdown align="end">
        <Dropdown.Toggle variant="link" aria-label="Account" id="account-menu">
          <span>AVATAR</span>
        </Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Item href="/profil">{signedIn ? 'My profile' : 'Sign in'}</Dropdown.Item>
          {signedIn
            ? <Dropdown.Item as="button" onClick={onLogout}>Sign out</Dropdown.Item>
            : <Dropdown.Item href="/opret">Sign up</Dropdown.Item>}
        </Dropdown.Menu>
      </Dropdown>
    </nav>
  )
}
