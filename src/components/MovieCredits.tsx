import { Link } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import Accordion from 'react-bootstrap/Accordion'
import { getTitleCredits } from '../api/movies'
import { getPersonId } from '../api/people'
import { getPersonPortraits, type Portrait } from '../api/portraits'
import type { CreditDto } from '../api/types'
import CreditPortrait from './CreditPortrait'

const visibleCreditCount = 6

type CreditedPerson = { personUri: string; name: string | null; roles: Set<string> }

export default function MovieCredits({ movieId }: { movieId: string }) {
  const token = useContext(TokenContext)
  const [credits, setCredits] = useState<CreditDto[] | null>()
  const [portraits, setPortraits] = useState(() => new Map<string, Portrait>())

  useEffect(() => {
    const controller = new AbortController()

    getTitleCredits(movieId, { signal: controller.signal, token: token ?? undefined })
      .then(items => {
        if (controller.signal.aborted) return
        setCredits(items)
        void getPersonPortraits(items.map(credit => credit.personUri), controller.signal)
          .then(images => {
            if (!controller.signal.aborted) setPortraits(images)
          })
          .catch(() => {
            // Credits can still be displayed with initials.
          })
      })
      .catch(() => {
        if (!controller.signal.aborted) setCredits(null)
      })

    return () => controller.abort()
  }, [movieId, token])

  const peopleByUri = new Map<string, CreditedPerson>()
  for (const credit of credits ?? []) {
    const person = peopleByUri.get(credit.personUri) ?? {
      personUri: credit.personUri,
      name: credit.name,
      roles: new Set<string>(),
    }
    person.name ||= credit.name
    const role = credit.character || credit.job || credit.category?.replaceAll('_', ' ')
    if (role) person.roles.add(role)
    peopleByUri.set(credit.personUri, person)
  }
  const people = [...peopleByUri.values()]

  return (
    <section className="mt-5" aria-labelledby="movie-credits-heading">
      <h2 id="movie-credits-heading" className="small fw-bold text-uppercase border-bottom pb-2 mb-3">
        Cast &amp; Crew
      </h2>
      {credits === undefined && <p role="status">Loading credits…</p>}
      {credits === null && <p role="alert" className="text-danger">Credits could not be loaded.</p>}
      {credits?.length === 0 && <p className="text-body-secondary">No credits available.</p>}
      {people.length > 0 && <CreditGrid movieId={movieId} people={people.slice(0, visibleCreditCount)} portraits={portraits} />}
      {people.length > visibleCreditCount && (
        <Accordion flush className="mt-3">
          <Accordion.Item eventKey="more-credits" className="bg-transparent border-0">
            <Accordion.Body id="more-movie-credits" className="px-0">
              <CreditGrid movieId={movieId} people={people.slice(visibleCreditCount)} portraits={portraits} />
            </Accordion.Body>
            <Accordion.Button className="credit-accordion-toggle" aria-controls="more-movie-credits">
              More cast &amp; crew ({people.length - visibleCreditCount})
            </Accordion.Button>
          </Accordion.Item>
        </Accordion>
      )}
    </section>
  )
}

function CreditGrid({ movieId, people, portraits }: { movieId: string; people: CreditedPerson[]; portraits: Map<string, Portrait> }) {
  return (
    <ul className="row row-cols-2 row-cols-md-3 row-cols-xl-6 g-3 list-unstyled mb-0">
      {people.map(person => {
        const personId = getPersonId(person.personUri)
        const name = person.name || 'Unknown name'
        return (
          <li className="col text-center" key={person.personUri}>
            <CreditPortrait file={personId ? portraits.get(personId) : undefined} name={person.name} />
            <p className="fw-semibold text-break mb-1">
              {personId ? <Link className="link-body-emphasis" to={`/people/${personId}?title=${movieId}`}>{name}</Link> : name}
            </p>
            <p className="small text-body-secondary text-break mb-0">
              {[...person.roles].join(', ') || 'Unknown role'}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
