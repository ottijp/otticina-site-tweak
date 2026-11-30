import { searchResultStrategy } from './common.js'

export default searchResultStrategy({
  matches: (url) => url.hostname === 'www.google.com' && url.pathname === '/search',
  process({ matches, hide }) {
    // all search mode
    for (const result of document.querySelectorAll<HTMLElement>('#rso [data-rpos]')) {
      // Avoid hiding a block that may contain multiple results.
      if (result.querySelectorAll('a[href]').length !== 1) continue

      if (matches(result)) hide(result)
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

        if (matches(result)) hide(tile)
      }
    }
  },
})
