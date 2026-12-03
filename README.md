# Ember

A shared look for calm dashboards: design tokens, base CSS, components, a light/dark theme toggle, a Chart.js
theme, small figures (sparkline, split bar, stat tile) and a token check. Framework-free; runs in Nuxt as well
as in plain JavaScript without a bundler. Design rules: [PRINCIPLES.md](PRINCIPLES.md).

See every component live: [example page](https://codingsteve01.github.io/design-ember/example/).

## Install

The package `@codingsteve01/ember` is public on npmjs and needs neither a registry setting nor a token:

```bash
npm install @codingsteve01/ember
```

### Nuxt / Vite

```ts
// nuxt.config.ts
css: ['@codingsteve01/ember/ember.css'],
```

```ts
import { initThemeToggle } from '@codingsteve01/ember/theme';
import { statTile } from '@codingsteve01/ember/viz';
```

### Without a bundler (e.g. ASP.NET `wwwroot`)

Copy the files from `node_modules/@codingsteve01/ember/{css,js}` to `wwwroot/vendor/ember/` (an npm script, run
at build time) and include `vendor/ember/css/ember.css`. The JS files are native ES modules without
dependencies.

### Step by step in an existing product

Start with `css/tokens.css` only, then replace your own rules with single components from `css/components/`
(e.g. `back.css`, `breadcrumbs.css`). Whatever the product needs differently stays beside it as a thin product
layer.

### Token check in a product

```bash
npx ember-check-tokens app/            # Nuxt: app/**/*.css and <style> in .vue
npx ember-check-tokens --js wwwroot/   # plain JS: also colour literals in the code
```

## Release

Releases are automatic. A merge to `main` runs the tests, and `semantic-release` derives the next version from
the commit messages since the last tag: `fix:` raises the patch version, `feat:` the minor version, and a `!`
after the type (or a `BREAKING CHANGE:` footer) the major version. Other types (`docs`, `chore`, `ci`, ...)
publish nothing. The package goes to npmjs with provenance, the tag `v<version>` is created and the release
notes appear under GitHub Releases. The `version` in `package.json` stays as committed; the workflow sets it
only while publishing, so nobody tags or bumps by hand. The workflow needs the repository secret `NPM_TOKEN`
(a granular npmjs access token with publish rights, which expires and has to be renewed).

## Develop

```bash
npm ci
npm test               # node --test
open example/index.html
```

## License

[MIT](LICENSE)
