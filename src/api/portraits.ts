interface PortraitResult {
  results: {
    bindings: Array<{ id: { value: string }; image: { value: string } }>
  }
}


export type Portrait = { src: string; source: string }

async function lookup(id: string, signal: AbortSignal, profile = false) {
  const response = await fetch('/tmdb/' + (profile ? 'profile/' : 'portrait/') + id, { signal })
  if (!response.ok) return null
  const data: { id?: number; path?: string; biography?: string } | null = await response.json()
  if (!data) return null
  const portrait = data.path && data.id ? {
    src: 'https://image.tmdb.org/t/p/' + (profile ? 'h632' : 'w185') + data.path,
    source: 'https://www.themoviedb.org/person/' + data.id,
  } : undefined
  return { portrait, biography: data.biography }
}

export async function getProfile(id: string, signal: AbortSignal) {
  const profile = await lookup(id, signal, true).catch(() => null)
  if (profile?.portrait || signal.aborted) return profile
  const files = await wikimedia(['/api/people/' + id], signal).catch(() => null)
  return { biography: profile?.biography, portrait: files?.get(id) }
}

export async function getPersonPortraits(uris: string[], signal: AbortSignal) {
  const portraits = new Map<string, Portrait>()
  const pending = [...new Set(uris)]
  let available = true
  async function worker() {
    while (available && pending.length && !signal.aborted) {
      const id = pending.shift()?.match(/\/(nm\d+)$/)?.[1]
      if (!id) continue
      const result = await lookup(id, signal).catch(() => null)
      if (!result) available = false
      if (result?.portrait) portraits.set(id, result.portrait)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  const missing = uris.filter(uri => !portraits.has(uri.split('/').pop()!))
  if (!signal.aborted && missing.length) {
    const fallback = await wikimedia(missing, signal).catch(() => null)
    fallback?.forEach((value, id) => portraits.set(id, value))
  }
  return portraits
}

async function wikimedia(personUris: string[], signal: AbortSignal) {
  const ids = new Set(personUris.flatMap(uri => /\/(nm\d+)$/.exec(uri)?.[1] ?? []))
  const portraits = new Map<string, Portrait>()
  if (!ids.size) return portraits

  const query = `
    SELECT ?id (SAMPLE(?file) AS ?image) WHERE {
      VALUES ?id { ${[...ids].map(id => JSON.stringify(id)).join(' ')} }
      ?person wdt:P345 ?id ; wdt:P18 ?file .
    } GROUP BY ?id
  `
  const url = new URL('https://query.wikidata.org/sparql')
  url.search = new URLSearchParams({ query, format: 'json' }).toString()
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Portrait lookup failed')

  const { results }: PortraitResult = await response.json()
  for (const { id, image } of results.bindings) {
    const file = /^https?:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/(.+)$/.exec(image.value)?.[1]
    if (file) portraits.set(id.value, {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + file + '?width=560',
      source: 'https://commons.wikimedia.org/wiki/File:' + file,
    })
  }
  return portraits
}
