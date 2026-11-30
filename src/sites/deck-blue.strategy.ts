import type { SiteStrategy } from './types.js'

export default {
  matches: (url) => url.hostname === 'deck.blue',
  async start() {
    const style = document.createElement('style')
    style.textContent = 'html { overscroll-behavior-x: none !important; }'
    document.head.append(style)
  },
} satisfies SiteStrategy
