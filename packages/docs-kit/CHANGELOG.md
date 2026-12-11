# Changelog

All notable changes to `@silarhi/docs-kit` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-12-11

### Added

- Voter Bundle and App JS Bundle in the package registry: the hub, the footer of every site and their Umami websites.

## [1.1.0] - 2026-12-11

### Added

- Time Bundle in the package registry: the hub, the footer of every site and its Umami website.

## [1.0.1] - 2026-12-11

### Changed

- The package ships its `CHANGELOG.md`.
- First release published from a GitHub Release, with the version taken from its tag.

## [1.0.0] - 2026-12-10

### Changed

- First stable release, with the same API as 0.12.0: from 1.0 on, a breaking change to `defineSilarhiDocs()`, the
  components or the reusable `docs-site.yml` workflow waits for 2.0.

## [0.12.0] - 2026-12-04

### Added

- A `Since` component, a badge for the version that added, changed or deprecated what a note describes.
- The build fails on a link to a missing page or heading, through starlight-links-validator. The `linksValidator`
  option passes it options, `linksValidator: false` turns it off.

## [0.11.0] - 2026-12-02

### Added

- The latest release shows next to the site title, linked to its GitHub release: the newest dated section of the
  repository's `CHANGELOG.md`. The `version` option sets it, `version: false` hides it.
- Cap Bundle and Voter Bundle in the package registry.

## [0.10.1] - 2026-10-29

### Changed

- No change to the package: first release published by the hardened workflow (actions pinned by SHA, the tag must be on
  `main`, `release` environment).

## [0.10.0] - 2026-10-28

### Changed

- The social images are drawn with satori and resvg: badges, the page title with its last word in blue, the
  description, the site's link and a card with the package and its install command. They replace astro-og-canvas.

## [0.9.1] - 2026-10-27

### Fixed

- The home's social image no longer repeats the package name in its description.

## [0.9.0] - 2026-10-27

### Added

- The SEO tags Starlight leaves out: a social image for every page (`/og/<page>.png`), JSON-LD (`WebSite` and
  `SoftwareSourceCode` on the home page, `TechArticle` and `BreadcrumbList` elsewhere) and a `robots.txt`.
- A `headline` field in the package registry: the home page title is `<name> – <headline>` instead of the name twice.

## [0.8.1] - 2026-10-24

### Fixed

- On phones: a long site title ends with an ellipsis instead of being cut mid-word, wide tables show a shadow on the
  side that scrolls, the last column of a props table keeps a readable width, and the footer links get larger tap
  targets.

## [0.8.0] - 2026-10-23

### Changed

- The Umami tracker loads from analytics.silarhi.dev, a subdomain of the documentation sites, so it is no longer
  blocked as a third-party analytics host.

## [0.7.0] - 2026-10-20

### Added

- UX Icons JS Bundle in the package registry.

### Changed

- The reusable `docs-site.yml` workflow installs with pnpm only.

## [0.6.0] - 2026-10-12

### Added

- The documentation sites of Turbo Bundle, Cursor Pagination, CFONB Parser, CAF Parser and QIF Library: the hub and the
  footer of every site link to them.

## [0.5.0] - 2026-10-12

### Added

- The Umami website IDs of the Turbo Bundle, Cursor Pagination, CFONB Parser, CAF Parser and QIF Library sites, so each
  tracks its visits from its first deploy.

## [0.4.0] - 2026-10-12

### Added

- An `umami` option: every page loads the tracker, restricted to the site host. Each package of the registry carries
  the ID of its own Umami website, which `defineSilarhiDocs()` picks from the slug.
- Documentation searches are tracked: a `search` event with the query and its result count, and a `search-click` event
  with the query and the page opened.

## [0.3.0] - 2026-10-12

### Added

- A `branch` option: the "Edit page" links follow the default branch of the repository instead of `main`.
- Tabler UX Components is published in the package registry, and Turbo Bundle joins it.

## [0.2.0] - 2026-10-08

### Added

- `Gallery` and `Flow` components.
- Picasso Bundle in the package registry.

## [0.1.0] - 2026-10-08

### Added

- The Starlight preset of the SILARHI documentation sites (`defineSilarhiDocs()`, `silarhiTheme()`), the package
  registry and the reusable `docs-site.yml` workflow.

[1.2.0]: https://github.com/silarhi/docs-kit/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/silarhi/docs-kit/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/silarhi/docs-kit/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/silarhi/docs-kit/compare/v0.12.0...v1.0.0
[0.12.0]: https://github.com/silarhi/docs-kit/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/silarhi/docs-kit/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/silarhi/docs-kit/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/silarhi/docs-kit/compare/v0.9.1...v0.10.0
[0.9.1]: https://github.com/silarhi/docs-kit/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/silarhi/docs-kit/compare/v0.8.1...v0.9.0
[0.8.1]: https://github.com/silarhi/docs-kit/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/silarhi/docs-kit/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/silarhi/docs-kit/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/silarhi/docs-kit/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/silarhi/docs-kit/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/silarhi/docs-kit/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/silarhi/docs-kit/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/silarhi/docs-kit/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/silarhi/docs-kit/releases/tag/v0.1.0
