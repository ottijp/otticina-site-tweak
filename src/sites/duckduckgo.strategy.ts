import { searchResultStrategy } from './common.js'

function* results(): Generator<HTMLElement> {
  // all search mode
  yield* document.querySelectorAll<HTMLElement>('li[data-layout="organic"]')

  // image search mode
  const wrapper = document.querySelector('#web_content_wrapper')
  if (!wrapper) return
  for (const image of wrapper.querySelectorAll('img')) {
    const item = image.closest('li')
    if (!item || !wrapper.contains(item) || !item.querySelector('figcaption')) continue
    yield item
  }
}

export default searchResultStrategy({
  matches: (url) => url.hostname === 'duckduckgo.com' || url.hostname.endsWith('.duckduckgo.com'),
  hasResults: () => !results().next().done,
  process({ matches, hide }) {
    for (const result of results()) {
      if (matches(result)) hide(result)
    }
  },
})
