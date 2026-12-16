import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Connect } from 'vite'

function tmdb(token: string): Connect.NextHandleFunction {
  return async (req, res, next) => {
    const match = /^\/tmdb\/(profile|portrait|credits)\/(nm\d{1,12})$/.exec(req.url ?? '')
      ?? /^\/tmdb\/(poster)\/(tt\d{1,12})$/.exec(req.url ?? '')
    if (!match || req.method !== 'GET') return next()
    res.setHeader('Content-Type', 'application/json')
    if (!token) return res.end('null')

    const signal = AbortSignal.timeout(6000)
    async function read<T>(path: string): Promise<T> {
      const response = await fetch('https://api.themoviedb.org/3/' + path, {
        headers: { Authorization: 'Bearer ' + token }, signal,
      })
      if (!response.ok) throw new Error('TMDB lookup failed')
      return response.json() as Promise<T>
    }

    try {
      if (match[1] === 'poster') {
        type Result = { poster_path: string | null }
        const data = await read<{ movie_results: Result[]; tv_results: Result[] }>(
          'find/' + match[2] + '?external_source=imdb_id'
        )
        const title = data.movie_results[0] ?? data.tv_results[0]
        res.setHeader('Cache-Control', 'private, max-age=3600')
        return res.end(JSON.stringify(title?.poster_path ?? null))
      }
      const result = await read<{ person_results: { id: number; profile_path?: string }[] }>('find/' + match[2] + '?external_source=imdb_id')
      const person = result.person_results?.[0]
      if (match[1] === 'credits') {
        const credits = person
          ? await read('person/' + person.id + '/combined_credits?language=en-US')
          : { cast: [], crew: [] }
        res.setHeader('Cache-Control', 'private, max-age=3600')
        return res.end(JSON.stringify(credits))
      }
      if (!person) return res.end('{}')
      const details = match[1] === 'profile'
        ? await read<{ biography?: string; profile_path?: string }>('person/' + person.id + '?language=en-US').catch(() => null)
        : null
      res.setHeader('Cache-Control', 'private, max-age=3600')
      res.end(JSON.stringify({
        id: person.id,
        path: details?.profile_path ?? person.profile_path,
        biography: details?.biography?.trim(),
      }))
    } catch {
      res.statusCode = 502
      res.end('null')
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'tmdb',
    configureServer(server) {
      server.middlewares.use(tmdb(loadEnv(mode, process.cwd(), 'TMDB_').TMDB_READ_TOKEN))
    },
    configurePreviewServer(server) {
      server.middlewares.use(tmdb(loadEnv(mode, process.cwd(), 'TMDB_').TMDB_READ_TOKEN))
    },
  }],
}))
