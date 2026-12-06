# Testing

**190 unit tests and 14 browser tests. 100% coverage** of statements, branches, functions and lines in `src/`, enforced in CI.

- Unit tests run in Node and jsdom (Vitest, Testing Library, axe), driven by roles and labels.
- Browser tests run Playwright against the production build with AI off, and fail on any console error or CSP violation.
- `tests/quality/hygiene.test.ts` turns the project's rules into tests.
- Gemini is never called in tests: Google's SDK is mocked at its boundary.

The suites, the edge cases with their own tests, and how to run them are in [docs/TESTING.md](docs/TESTING.md).
