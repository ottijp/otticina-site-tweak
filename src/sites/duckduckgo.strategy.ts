import { searchResultStrategy } from './common.js'

export default searchResultStrategy({
  matches: (url) => url.hostname === 'duckduckgo.com' || url.hostname.endsWith('.duckduckgo.com'),
  process({ matches, hide }) {
    // all search mode
    for (const result of document.querySelectorAll<HTMLElement>('li[data-layout="organic"]')) {
      if (!matches(result)) continue
      hide(result)
    }

    // image search mode
    const wrapper = document.querySelector('#web_content_wrapper')
    if (!wrapper) return
    for (const image of wrapper.querySelectorAll('img')) {
      const item = image.closest('li')
      if (!item || !wrapper.contains(item) || !item.querySelector('figcaption')) continue
      if (matches(item)) hide(item)
    }
  },
})
