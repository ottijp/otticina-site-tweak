export function hide(element: HTMLElement): void {
  element.style.setProperty('display', 'none', 'important')
}

export function observeChanges(scan: () => void, attributes: string[]): void {
  let queued = false
  const observer = new MutationObserver(() => {
    if (queued) return
    queued = true
    setTimeout(() => {
      queued = false
      scan()
    }, 100)
  })
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: attributes,
  })
  scan()
}
