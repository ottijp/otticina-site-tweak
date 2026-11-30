import { hide, observeChanges } from './dom.js'
import type { SiteStrategy } from './types.js'

const duckduckgoAds: SiteStrategy = {
  matches: (url) => url.hostname === 'duckduckgo.com' || url.hostname.endsWith('.duckduckgo.com'),
  async start() {
    observeChanges(() => {
      for (const ad of document.querySelectorAll<HTMLElement>('[data-layout="ad"]')) {
        hide(ad)
      }
    }, ['data-layout'])
  },
}

export default duckduckgoAds
