// The version comes from the commits since the last tag (feat = minor, fix = patch, `!` or BREAKING CHANGE =
// major). package.json stays at its committed version: the CI sets the real one while publishing, and the
// tag and the GitHub release carry it. No commit is pushed back to main.
export default {
  branches: ['main'],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    '@semantic-release/npm',
    '@semantic-release/github',
  ],
};
