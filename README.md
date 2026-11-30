# otticina site tweak

## dev

```sh
npm install
npm run build
```

To add a site strategy, create a `*.strategy.ts` file in `src/sites` with a default export implementing `SiteStrategy`. The build discovers these files automatically.

## install extension

1. Open `chrome://extensions` in Chrome and enable Developer mode.
2. Select "Load unpacked" and choose the generated `dist` directory.

## config

List JavaScript regular expressions as strings in `dist/patterns.yml`. The same patterns apply to both Google and DuckDuckGo. By default, no results are hidden.

```yaml
- 'example\.com'
- 'example\.org'
```

Regular expressions are case-insensitive and are matched against the text and link URLs of each result. Do not enclose them in `/`. Single-quoted strings allow backslashes to be written as-is. To include a single quote, write it twice as `''`.

`dist/patterns.yml` is created from `patterns.template.yml` on the first build and is not overwritten by subsequent builds. After saving the configuration file, reload the extension at `chrome://extensions` and reload the search results page. No rebuild is necessary. If the YAML or a regular expression is invalid, an error is displayed in the page's developer tools console and no results are hidden on that page.
