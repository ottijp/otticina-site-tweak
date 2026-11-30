import strategies from 'site-strategies'

;(() => {
  const selectedSites = strategies.filter((strategy) => strategy.matches(new URL(location.href)))
  for (const site of selectedSites) {
    void site.start()
  }
})()
