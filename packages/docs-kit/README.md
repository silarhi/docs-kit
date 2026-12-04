# @silarhi/docs-kit

Shared [Starlight](https://starlight.astro.build) preset for the documentation of the SILARHI open-source packages:
branding (logo, favicon, colors, Montserrat headings), footer linking the other packages, "Edit page" links,
an `llms.txt` through [starlight-llms-txt](https://github.com/delucis/starlight-llms-txt), a build that fails on a
broken internal link through [starlight-links-validator](https://github.com/HiDeoo/starlight-links-validator), a
`Since` badge for version notes, and the SEO tags Starlight
leaves out: a social image per page, JSON-LD, a `robots.txt` and a home title built from the package headline.

```bash
pnpm add @silarhi/docs-kit @astrojs/starlight astro
```

```js
// astro.config.mjs
import { defineSilarhiDocs } from '@silarhi/docs-kit'

export default defineSilarhiDocs({
    slug: 'my-package', // github.com/silarhi/my-package, published at https://my-package.silarhi.dev
    title: 'My Package',
    description: 'What it does, in one sentence.',
    sidebar: [{ label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] }],
})
```

The latest release shows next to the site title, linked to its GitHub release: the newest dated section of the
repository's `CHANGELOG.md` ([Keep a Changelog](https://keepachangelog.com): `## [1.2.0] - 2026-12-02`; an
`[1.3.0] - Unreleased` section is skipped). `version: '1.2.0'` sets it, `version: false` hides it. Add `CHANGELOG.md`
to the `paths` filter of the docs workflow, or a release commit does not redeploy the site.

Or the Starlight plugin alone: `plugins: [silarhiTheme({ repo: 'silarhi/my-package' })]`.

Full guide: https://docs.silarhi.dev/theme/getting-started/

## License

MIT
