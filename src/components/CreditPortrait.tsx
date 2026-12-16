import type { Portrait } from '../api/portraits'
import { useState } from 'react'

export default function CreditPortrait({ file, name }: { file?: Portrait; name: string | null }) {
  const [failed, setFailed] = useState(false)

  if (file && !failed) {
    return (
      <a href={file.source} aria-label={`Photo source for ${name || 'this person'}`}>
        <img
          src={file.src}
          alt=""
          width={80}
          height={80}
          loading="lazy"
          className="rounded-circle border object-fit-cover mb-2"
          onError={() => setFailed(true)}
        />
      </a>
    )
  }

  const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('')
  return (
    <span className="credit-portrait d-inline-flex align-items-center justify-content-center rounded-circle border bg-body-secondary text-body-secondary text-uppercase mb-2" aria-hidden="true">
      {initials || '—'}
    </span>
  )
}
