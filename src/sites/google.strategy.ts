import { searchResultStrategy } from './common.js'

function* results(): Generator<{ result: HTMLElement; tile: HTMLElement }> {
  // all search mode
  for (const result of document.querySelectorAll<HTMLElement>('#rso [data-rpos]')) {
    yield { result, tile: result }
  }

  const params = new URLSearchParams(location.search)
  // image search mode
  if (params.get('udm') === '2' || params.get('udm') === 'imgs') {
    for (const result of document.querySelectorAll<HTMLElement>('div[data-lpage]')) {
      // Hide the parent slot to avoid leaving a gap in the image grid.
      const tile = result.closest<HTMLElement>('div[data-snf][data-snm]')
      if (!tile) continue
      // Avoid hiding a slot that may contain multiple images.
      const pages =
        tile.querySelectorAll('div[data-lpage]').length + Number(tile.matches('div[data-lpage]'))
      if (pages !== 1) continue
      yield { result, tile }
    }
  }
}

export default searchResultStrategy({
  matches: (url) => url.hostname === 'www.google.com' && url.pathname === '/search',
  hasResults: () => !results().next().done,
  process({ matches, hide }) {
    for (const { result, tile } of results()) {
      if (matches(result)) hide(tile)
    }
  },
})
