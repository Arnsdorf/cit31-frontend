import { getGenres } from './genres'
import { searchPeople } from './people'
import { searchTitles } from './search'

type Link = {
    name: string;
    href: string;
}

export type Group = {
    heading: string;
    links: Link[];
}

export async function searchDirectory(
    query: string,
    signal: AbortSignal,
    token?: string,
    mode: 'submitted' | 'suggestion' = 'submitted'
) {
    const results = await Promise.allSettled([

        // Both searches use the account preference. Only submitted searches enter history.
        searchTitles(query, { signal, token }, mode === 'suggestion').then(data =>
            data.items.map(row => ({
                name: row.primaryTitle,
                href: `/title/${row.tconst}`
            }))
        ),

        searchPeople(query, { signal }).then(data =>
            data.items.map(row => ({
                name: row.primaryName,
                href: `/person/${row.nconst}`
            }))
        ),

        getGenres().then(rows => rows
            .filter(row =>
                row.name.toLowerCase().includes(query.toLowerCase())
            )
            .map(row => ({
                name: row.name,
                href: `/genrer#genre-${row.id}`
            }))
        )
    ])

    const headings = ['Movies & TV Shows', 'People', 'Genres']

    return {
        groups: results.flatMap((result, index) =>
            result.status === 'fulfilled' && result.value.length
                ? [{ heading: headings[index], links: result.value }]
                : []
        ),
        failed: results.some(result => result.status === 'rejected'),
        next: false,
    }
}
