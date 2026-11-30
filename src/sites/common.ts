import type { SearchResultStrategy, SiteStrategy } from './types.js'
import { hide, observeChanges } from './dom.js'

export function searchResultStrategy(site: SearchResultStrategy): SiteStrategy {
  return { matches: site.matches, start: () => processResults(site) }
}

/** Collect link URLs and destination URLs embedded in search-result URL parameters. */
function urls(result: HTMLElement): string[] {
  const values: string[] = []
  const elements = [result, ...result.querySelectorAll('a[href], [data-lpage]')]
  for (const element of elements) {
    for (const value of [element.getAttribute('href'), element.getAttribute('data-lpage')]) {
      if (!value) continue
      try {
        const url = new URL(value, location.href)
        if (url.protocol !== 'http:' && url.protocol !== 'https:') continue
        values.push(url.href)
        for (const key of ['q', 'url', 'uddg', 'imgurl', 'imgrefurl']) {
          const target = url.searchParams.get(key)
          if (target && /^https?:\/\//i.test(target)) values.push(target)
        }
      } catch {
        // Ignore malformed URLs in the page.
      }
    }
  }
  return values
}

async function processResults(site: SearchResultStrategy): Promise<void> {
  let patterns: unknown
  try {
    const response = await chrome.runtime.sendMessage({ type: 'get-patterns' })
    if (response?.error) throw new Error(response.error)
    patterns = response?.patterns
  } catch (error) {
    console.error('otticina site tweak: failed to load patterns.yml', error)
    return
  }
  if (!Array.isArray(patterns) || patterns.some((pattern) => typeof pattern !== 'string')) {
    console.error('otticina site tweak: patterns.yml must contain an array of strings')
    return
  }
  let regexes: RegExp[]
  try {
    regexes = patterns.map((pattern) => new RegExp(pattern, 'i'))
  } catch (error) {
    console.error('otticina site tweak: invalid regular expression', error)
    return
  }
  function matches(result: HTMLElement): boolean {
    if (result.style.getPropertyValue('display') === 'none') return false
    const fields = [result.textContent || '', ...urls(result)]
    return regexes.some((regex) => fields.some((field) => regex.test(field)))
  }

  let foundResults = false
  let notice: HTMLElement | undefined
  function scan() {
    if (site.hasResults()) {
      foundResults = true
      notice?.remove()
    }
    site.process({ matches, hide })
  }
  observeChanges(scan, ['href', 'data-lpage'])
  if (new URLSearchParams(location.search).has('q')) {
    setTimeout(() => {
      if (foundResults) return
      notice = document.createElement('div')
      notice.setAttribute('role', 'alert')
      notice.style.cssText =
        'position:fixed;top:16px;right:16px;z-index:2147483647;max-width:360px;padding:12px;background:#fff3cd;color:#332701;border:1px solid #b78600;border-radius:6px;font:14px sans-serif;box-shadow:0 2px 8px #0003'
      notice.textContent =
        'otticina site tweak: No search results were detected. The page layout may have changed, or there may be no results.'
      const close = document.createElement('button')
      close.type = 'button'
      close.textContent = 'Dismiss'
      close.style.cssText = 'display:block;margin-top:8px;cursor:pointer'
      close.addEventListener('click', () => notice?.remove())
      notice.append(close)
      document.body.append(notice)
    }, 5000)
  }
}
