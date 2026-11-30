import { constants } from 'node:fs'
import { copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { build } from 'esbuild'

await mkdir('dist', { recursive: true })
await build({
  entryPoints: ['src/background.ts', 'src/content.ts'],
  outdir: 'dist',
  bundle: true,
  platform: 'browser',
  target: 'chrome120',
  plugins: [
    {
      name: 'site-strategies',
      setup(build) {
        build.onResolve({ filter: /^site-strategies$/ }, () => ({
          path: 'site-strategies',
          namespace: 'site-strategies',
        }))
        build.onLoad({ filter: /.*/, namespace: 'site-strategies' }, async () => {
          const directory = path.resolve('src/sites')
          const files = (await readdir(directory))
            .filter((file) => file.endsWith('.strategy.ts'))
            .sort()
          const imports = files.map(
            (file, index) => `import s${index} from ${JSON.stringify(`./${file}`)}`,
          )
          const entries = files.map((_, index) => `s${index}`).join(', ')
          return {
            contents: `${imports.join('\n')}\nexport default [${entries}]`,
            resolveDir: directory,
            loader: 'js',
            watchDirs: [directory],
          }
        })
      },
    },
  ],
})
await copyFile('manifest.json', 'dist/manifest.json')
try {
  await copyFile('patterns.template.yml', 'dist/patterns.yml', constants.COPYFILE_EXCL)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
