import { useEffect, useRef } from 'react'
import Dropdown from 'react-bootstrap/Dropdown'
import './Navbar.css'

export default function Navbar({ signedIn, onLogout }: { signedIn: boolean; onLogout: () => void }) {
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
        <a href="/film">Movies</a>
        <a href="/serie">TV Shows</a>
        <a href="/person">Actors</a>
        <a href="/genrer">Genres</a>
      </div>
      <form role="search" action="/search">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" />
          <path d="M11 11l4 4" />
        </svg>
        <input ref={search} type="search" name="q" required aria-label="Search movies, actors, genres"
          placeholder="Search movies, actors, genres..." defaultValue={new URLSearchParams(location.search).get('q') ?? ''} />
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
