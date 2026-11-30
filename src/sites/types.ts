export type SiteStrategy = {
  matches(url: URL): boolean
  start(): Promise<void>
}

export type SearchResultStrategy = {
  matches(url: URL): boolean
  hasResults(): boolean
  process(helpers: { matches(result: HTMLElement): boolean; hide(result: HTMLElement): void }): void
}
