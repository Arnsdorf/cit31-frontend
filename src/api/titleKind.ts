export function getTitleKind(titleType: string) {
  switch (titleType) {
    case 'movie':
    case 'short':
    case 'tvMovie':
    case 'tvShort':
    case 'tvSpecial':
    case 'video':
      return 'movie'
    case 'tvSeries':
    case 'tvMiniSeries':
    case 'tvEpisode':
      return 'show'
    default:
      return undefined
  }
}

export function getTitleId(uri: string) {
  return /(?:^|\/)(tt\d+)\/?$/.exec(uri.split(/[?#]/, 1)[0])?.[1]
}

export function getTitleHref(uri: string, titleType: string) {
  const id = getTitleId(uri)
  const kind = getTitleKind(titleType)
  if (!id || !kind) return undefined
  return `/${kind === 'show' ? 'shows' : 'movies'}/${id}`
}
