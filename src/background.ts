import { load } from 'js-yaml'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'get-patterns' || !sender.tab) return

  async function respond() {
    try {
      const response = await fetch(chrome.runtime.getURL('patterns.yml'))
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const text = await response.text()
      sendResponse({ patterns: load(text) })
    } catch (error) {
      sendResponse({ error: String(error) })
    }
  }

  void respond()
  return true
})
