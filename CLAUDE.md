# Ember

Design system as the npm package `@codingsteve01/ember` (npmjs, MIT). Design rules:
[PRINCIPLES.md](PRINCIPLES.md), installing and releasing: [README.md](README.md).
Releasing: a merge to `main` publishes; it needs the secret `NPM_TOKEN` (a granular npmjs access token with publish rights).

- `css/tokens.css` is the only file with fixed values. The two light blocks stay identical
  (`test/tokens.test.mjs`).
- A new token, component or rule comes with a test, an entry in `PRINCIPLES.md` and one in
  `example/index.html`.
- Tokens are only added, never renamed or removed without a major version (products depend on them).
- Every JS file has its `.d.ts` beside it, exports in `package.json` with `types`.
- JS without dependencies and without DOM access on import; DOM and `window` only as parameters.
- Before committing: `npm test` and `npx prettier --check .`. Commits are Conventional Commits.
