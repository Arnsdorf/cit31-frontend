import { useContext, useEffect, useRef, useState } from 'react'
import { ContentPreferencesContext } from '../ContentPreferencesContext'
import { TokenContext } from '../TokenContext'
import Dropdown from 'react-bootstrap/Dropdown'
import { searchDirectory, type Group } from '../api/directorySearch'
import { getPersonPortraits, type Portrait } from '../api/portraits'
import MoviePoster from './MoviePoster'
import CreditPortrait from './CreditPortrait'
import './Navbar.css'

export default function Navbar(
    { signedIn, onLogout }: {
      signedIn: boolean;
      onLogout: () => void;
    }
) {
  const search = useRef<HTMLInputElement>(null)
  const preferences = useContext(ContentPreferencesContext)
  // Older servers record every authenticated suggestion as a submitted search.
  const accountToken = useContext(TokenContext)
  const token = typeof preferences?.profile?.hideAdultContent === 'boolean' ? accountToken : null

  // Search suggestion states
  const [query, setQuery] = useState(
      new URLSearchParams(location.search).get('q') ?? ''
  )

  const [suggestions, setSuggestions] = useState<{
    groups: Group[];
    failed: boolean;
  } | null>(null)

  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Person portraits
  const [portraits, setPortraits] = useState<Map<string, Portrait>>(
      new Map()
  )

  // Keyboard shortcut
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        search.current?.focus()
        search.current?.select()
      }
    }

    window.addEventListener('keydown', focusSearch)

    return () =>
        window.removeEventListener('keydown', focusSearch)
  }, [])

  // Load search suggestions
  useEffect(() => {
    if (!isSearchOpen || query.trim().length < 2) return

    const controller = new AbortController()

    const timer = window.setTimeout(async () => {
      try {
        const data = await searchDirectory(
            query.trim(),
            controller.signal,
            token ?? undefined,
            'suggestion'
        )

        if (controller.signal.aborted) return

        setSuggestions(data)

        // Find people in the search results
        const people = data.groups.find(
            group => group.heading === 'People'
        )

        // Get the IDs of the first four people
        const personUris = people?.links
            .slice(0, 4)
            .map(link =>
                link.href.replace('/person/', '/api/people/')
            ) ?? []

        // Retrieve portraits
        const images = await getPersonPortraits(
            personUris,
            controller.signal
        ).catch(() => new Map<string, Portrait>())

        if (!controller.signal.aborted) {
          setPortraits(images)
        }

      } catch {
        if (!controller.signal.aborted) {
          setSuggestions({
            groups: [],
            failed: true
          })
        }
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }

  }, [query, isSearchOpen, token])

  return (
      <nav className="cit-nav" aria-label="Main">

        <a className="cit-brand" href="/">CIT31</a>

        <div className="cit-links">
          <a href="/film">Movies</a>
          <a href="/serie">TV Shows</a>
          <a href="/person">Actors</a>
          <a href="/genrer">Genres</a>
        </div>

        <form
            role="search"
            action="/search"
            method="get"
            className="position-relative"
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsSearchOpen(false)
                setSuggestions(null)
              }
            }}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                setIsSearchOpen(false)
              }
            }}
        >

          <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
          >
            <circle cx="7" cy="7" r="5.5" />
            <path d="M11 11l4 4" />
          </svg>

          <input
              ref={search}
              type="search"
              name="q"
              required
              autoComplete="off"
              aria-label="Search movies, actors, genres"
              placeholder="Search movies, actors, genres..."
              value={query}
              onFocus={() => setIsSearchOpen(true)}
              onChange={event => {
                setQuery(event.target.value)
                setSuggestions(null)
                setPortraits(new Map())
                setIsSearchOpen(true)
              }}
          />

          <kbd>
            {/Mac|iPhone|iPad/.test(navigator.platform)
                ? '⌘K'
                : 'Ctrl K'}
          </kbd>

          {/* Live search suggestions */}
          {isSearchOpen && query.trim().length >= 2 && (
              <div
                  className="position-absolute top-100 start-0 w-100 bg-white border rounded shadow mt-2"
                  style={{
                    zIndex: 1050,
                    maxHeight: '360px',
                    overflowY: 'auto'
                  }}
              >

                {!suggestions && (
                    <p className="p-3 mb-0 text-muted" role="status">
                      Searching...
                    </p>
                )}

                {suggestions?.failed && (
                    <p className="p-3 mb-0 text-muted">
                      Some suggestions could not be loaded.
                    </p>
                )}

                {suggestions &&
                    !suggestions.failed &&
                    suggestions.groups.length === 0 && (
                        <p className="p-3 mb-0 text-muted">
                          No matches found.
                        </p>
                    )
                }

                {suggestions?.groups.map(group => (
                    <div key={group.heading}>

                      <h6 className="px-3 pt-3 text-muted small">
                        {group.heading}
                      </h6>

                      <div className="list-group list-group-flush">
                        {group.links.slice(0, 4).map(link => {

                          // Extract the ID from the link
                          const id = link.href.split('/').pop() ?? ''

                          return (
                              <div
                                  key={link.href}
                                  className="list-group-item list-group-item-action d-flex align-items-center gap-2 position-relative"
                              >

                                {/* Movie poster */}
                                {link.href.startsWith('/title/') && (
                                    <div className="search-suggestion-poster">
                                      <MoviePoster titleId={id} />
                                    </div>
                                )}

                                {/* Person portrait */}
                                {link.href.startsWith('/person/') && (
                                    <div
                                        className="search-suggestion-portrait position-relative"
                                        style={{ zIndex: 2 }}
                                    >
                                      <CreditPortrait
                                          file={portraits.get(id)}
                                          name={link.name}
                                      />
                                    </div>
                                )}

                                <a
                                    href={link.href}
                                    className="stretched-link text-decoration-none text-body flex-grow-1"
                                >
                                  {link.name}
                                </a>

                              </div>
                          )
                        })}
                      </div>

                    </div>
                ))}

                <button
                    type="submit"
                    className="btn btn-light w-100 text-start border-top"
                >
                  View all results
                </button>

              </div>
          )}

        </form>

        <Dropdown align="end">

          <Dropdown.Toggle
              variant="link"
              aria-label="Account"
              id="account-menu"
          >
            <span>AVATAR</span>
          </Dropdown.Toggle>

          <Dropdown.Menu>

            <Dropdown.Item href="/profil">
              {signedIn ? 'My profile' : 'Sign in'}
            </Dropdown.Item>

            {signedIn
                ? (
                    <Dropdown.Item as="button" onClick={onLogout}>
                      Sign out
                    </Dropdown.Item>
                )
                : (
                    <Dropdown.Item href="/opret">
                      Sign up
                    </Dropdown.Item>
                )
            }

          </Dropdown.Menu>

        </Dropdown>

      </nav>
  )
}
