// Shipped as TypeScript on purpose: Vite never externalizes a .ts entry, so it bundles this preset and its
// TypeScript-only dependencies (starlight-llms-txt) when loading astro.config.mjs, instead of handing them to Node
import { execFile } from 'node:child_process'
import { access, copyFile, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import starlight from '@astrojs/starlight'
import type { StarlightPlugin, StarlightUserConfig } from '@astrojs/starlight/types'
import type { AstroIntegration, AstroUserConfig } from 'astro'
import { defineConfig } from 'astro/config'
import starlightLinksValidator, { type StarlightLinksValidatorOptions } from 'starlight-links-validator'
import starlightLlmsTxt from 'starlight-llms-txt'
import starlightVersions from 'starlight-versions'
import { packages, siteUrl } from './packages.js'

const FAVICON = '/silarhi-favicon.png'
// The tracker host of the silarhi.dev sites: it serves the script and its endpoint only (the dashboard stays on
// analytics.silarhi.fr), and being a subdomain of the site, it is not blocked as a third-party analytics host
const UMAMI_SCRIPT = 'https://analytics.silarhi.dev/script.js'
const faviconFile = new URL('./assets/favicon.png', import.meta.url)
const trackSearchFile = new URL('./scripts/track-search.js', import.meta.url)
const logoFile = new URL('./assets/logo.png', import.meta.url)
const OG_MODULE = 'virtual:silarhi-docs-kit/og'
// Resolved from this package (`import` condition, the ES module of satori): a site does not depend on them, so with
// pnpm it cannot find them from its own build
const ogDependencies: Record<string, string> = Object.fromEntries(
    ['satori', '@resvg/resvg-js'].map((name) => [name, fileURLToPath(import.meta.resolve(name))])
)

// The newest released section of a Keep a Changelog file (`## [1.2.0] - 2026-12-02`): an `[1.3.0] - Unreleased`
// section stays out of it until its release
const CHANGELOG_RELEASE = /^## \[(\d+\.\d+\.\d+)\] - \d{4}-\d{2}-\d{2}[ \t\r]*$/m

/**
 * The latest release of the package: the newest dated section of the CHANGELOG.md of the repository, the folder above
 * the documentation site. Undefined without a CHANGELOG or a dated section.
 */
async function latestRelease(repository: URL): Promise<string | undefined> {
    try {
        return (await readFile(new URL('CHANGELOG.md', repository), 'utf8')).match(CHANGELOG_RELEASE)?.[1]
    } catch {
        return undefined
    }
}

/**
 * Prefix of the release tags of the repository: `v` (`v1.2.0`) unless its tags are bare versions (`1.2.0`).
 * Read from the tags already there, since a release commit is built before its own tag is pushed.
 */
async function tagPrefix(repository: URL): Promise<string> {
    try {
        const { stdout } = await promisify(execFile)('git', ['tag', '--list'], { cwd: fileURLToPath(repository) })
        const tags = stdout.split('\n')
        return tags.some((tag) => /^v\d/.test(tag)) || !tags.some((tag) => /^\d/.test(tag)) ? 'v' : ''
    } catch {
        return 'v'
    }
}

// Entrypoints the preset's plugins hand to Starlight, which resolves them from the site: with pnpm, a site cannot
// find a dependency of this package, so they are aliased to their file here
const pluginEntrypoints: Record<string, string> = Object.fromEntries(
    ['starlight-links-validator/middleware'].map((name) => [name, fileURLToPath(import.meta.resolve(name))])
)

const resolvePluginEntrypoints = (): AstroIntegration => ({
    name: '@silarhi/docs-kit/resolve',
    hooks: {
        'astro:config:setup': ({ updateConfig }) => {
            updateConfig({ vite: { resolve: { alias: pluginEntrypoints } } })
        },
    },
})

/**
 * Hands the version shown next to the site title and its GitHub release to `components/SiteTitle.astro`.
 */
const release = (version: string, url: string): AstroIntegration => ({
    name: '@silarhi/docs-kit/release',
    hooks: {
        'astro:config:setup': ({ updateConfig }) => {
            updateConfig({
                vite: {
                    define: {
                        'import.meta.env.SILARHI_DOCS_VERSION': JSON.stringify(version),
                        'import.meta.env.SILARHI_DOCS_RELEASE_URL': JSON.stringify(url),
                    },
                },
            })
        },
    },
})

/**
 * Serves the SILARHI favicon at a public path: Starlight's `favicon` option only accepts files of `public/`,
 * which a package cannot ship.
 */
const favicon = (): AstroIntegration => ({
    name: '@silarhi/docs-kit/favicon',
    hooks: {
        'astro:server:setup': ({ server }) => {
            server.middlewares.use(FAVICON, async (_req, res) => {
                res.setHeader('Content-Type', 'image/png')
                res.end(await readFile(faviconFile))
            })
        },
        'astro:build:done': async ({ dir }) => {
            await copyFile(faviconFile, new URL(`.${FAVICON}`, dir))
        },
    },
})

/**
 * Serves a social image per page (`/og/<page>.png`) and writes a `robots.txt` pointing to the sitemap,
 * unless the site ships its own in `public/`.
 *
 * The image route gets the logo path and the site title from a virtual module: once bundled, it can no longer
 * find the logo from its own `import.meta.url`.
 */
const seo = (siteTitle: string): AstroIntegration => {
    let site: string | undefined

    return {
        name: '@silarhi/docs-kit/seo',
        hooks: {
            'astro:config:setup': ({ injectRoute, updateConfig }) => {
                const resolved = `\0${OG_MODULE}`
                updateConfig({
                    vite: {
                        plugins: [
                            {
                                name: OG_MODULE,
                                enforce: 'pre',
                                resolveId: (id) => {
                                    if (id === OG_MODULE) {
                                        return resolved
                                    }
                                    // Kept out of the bundle: resvg is a native module, which Vite cannot bundle
                                    return id in ogDependencies ? { id: ogDependencies[id], external: true } : undefined
                                },
                                load: (id) =>
                                    id === resolved
                                        ? `export const logo = ${JSON.stringify(fileURLToPath(logoFile))}\nexport const siteTitle = ${JSON.stringify(siteTitle)}`
                                        : undefined,
                            },
                        ],
                    },
                })
                injectRoute({ pattern: '/og/[...route]', entrypoint: new URL('./og-image.ts', import.meta.url) })
            },
            'astro:config:done': ({ config }) => {
                site = config.site
            },
            'astro:build:done': async ({ dir }) => {
                const robots = new URL('./robots.txt', dir)
                const exists = await access(robots).then(
                    () => true,
                    () => false
                )
                if (!exists && site) {
                    await writeFile(
                        robots,
                        `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`
                    )
                }
            },
        },
    }
}

export interface SilarhiThemeOptions {
    /** GitHub `owner/name`, used for the social link and "Edit page". */
    repo?: string
    /** Branch the "Edit page" links point to: the default branch of the repository, e.g. `6.x`. */
    branch?: string
    /** ID of the site's own website on https://analytics.silarhi.fr: no tracking without it. */
    umami?: string
    /**
     * Version shown next to the site title, linked to its GitHub release: the newest dated section of the
     * repository's CHANGELOG.md by default (`## [1.2.0] - 2026-12-02`), a string to set it, `false` to hide it.
     */
    version?: string | false
}

/**
 * Starlight plugin applying the SILARHI branding: logo, favicon, colors, footer and the version next to the title.
 *
 * Every option set by the site wins over the preset.
 */
export function silarhiTheme({ repo, branch = 'main', umami, version }: SilarhiThemeOptions = {}): StarlightPlugin {
    return {
        name: '@silarhi/docs-kit',
        hooks: {
            async 'config:setup'({ config, astroConfig, updateConfig, addIntegration, addRouteMiddleware }) {
                addIntegration(favicon())
                addIntegration(resolvePluginEntrypoints())
                addIntegration(seo(typeof config.title === 'string' ? config.title : Object.values(config.title)[0]))
                addRouteMiddleware({ entrypoint: '@silarhi/docs-kit/route-middleware' })

                // The site builds from the `docs/` folder of the repository
                const repository = new URL('../', astroConfig.root)
                const shownVersion =
                    version === false || !repo ? undefined : (version ?? (await latestRelease(repository)))
                if (shownVersion) {
                    addIntegration(
                        release(
                            shownVersion,
                            `https://github.com/${repo}/releases/tag/${await tagPrefix(repository)}${shownVersion}`
                        )
                    )
                }

                // `data-domains` keeps `astro dev` and `astro preview` out of the stats: the tracker only runs on the site host
                const tracking = umami
                    ? [
                          {
                              tag: 'script' as const,
                              attrs: {
                                  defer: true,
                                  src: UMAMI_SCRIPT,
                                  'data-website-id': umami,
                                  ...(astroConfig.site ? { 'data-domains': new URL(astroConfig.site).hostname } : {}),
                              },
                          },
                          { tag: 'script' as const, content: await readFile(trackSearchFile, 'utf8') },
                      ]
                    : []

                updateConfig({
                    head: [...(config.head ?? []), ...tracking],
                    logo: config.logo ?? { src: '@silarhi/docs-kit/assets/logo.png' },
                    favicon: config.favicon ?? FAVICON,
                    customCss: ['@silarhi/docs-kit/styles/theme.css', ...(config.customCss ?? [])],
                    components: {
                        Footer: '@silarhi/docs-kit/components/Footer.astro',
                        ...(shownVersion ? { SiteTitle: '@silarhi/docs-kit/components/SiteTitle.astro' } : {}),
                        ...config.components,
                    },
                    social:
                        config.social ??
                        (repo ? [{ icon: 'github', label: 'GitHub', href: `https://github.com/${repo}` }] : []),
                    editLink:
                        config.editLink ?? (repo ? { baseUrl: `https://github.com/${repo}/edit/${branch}/docs/` } : {}),
                    lastUpdated: config.lastUpdated ?? true,
                    credits: config.credits ?? false,
                })
            },
        },
    }
}

export interface SilarhiDocsOptions extends SilarhiThemeOptions {
    /** Package slug: the GitHub repository name and the subdomain of silarhi.dev. */
    slug: string
    title: string
    /** Meta description and llms.txt summary. */
    description?: string
    sidebar?: StarlightUserConfig['sidebar']
    /**
     * Archived versions, newest first, e.g. `[{ slug: '1.x', label: 'v1' }]`: adding one snapshots the current pages
     * into `src/content/docs/<slug>/` on the next `astro dev` or `astro build`, to commit.
     */
    versions?: { slug: string; label?: string }[]
    /** Label of the current version in the version picker, e.g. `v2`. */
    currentVersion?: string
    /**
     * Options of starlight-links-validator, which fails the build on a link to a missing page or heading:
     * `false` turns it off.
     */
    linksValidator?: Partial<StarlightLinksValidatorOptions> | false
    /** Extra Starlight options, winning over the preset. */
    starlight?: Partial<StarlightUserConfig>
    /** Extra Astro options, winning over the preset. */
    astro?: AstroUserConfig
}

/**
 * Full Astro config of a SILARHI package documentation, published at https://<slug>.silarhi.dev.
 *
 * The Umami website comes from the package registry (`packages.js`) unless `umami` is set.
 */
export function defineSilarhiDocs({
    slug,
    title,
    description,
    repo = `silarhi/${slug}`,
    branch,
    umami = packages.find((pkg) => pkg.slug === slug)?.umami,
    version,
    sidebar,
    versions = [],
    currentVersion,
    linksValidator = {},
    starlight: extra = {},
    astro = {},
}: SilarhiDocsOptions) {
    return defineConfig({
        site: siteUrl(slug),
        ...astro,
        integrations: [
            starlight({
                title,
                description,
                sidebar,
                ...extra,
                plugins: [
                    silarhiTheme({ repo, branch, umami, version }),
                    // starlight-versions refuses an empty list: a single-version site has no picker
                    ...(versions.length > 0
                        ? [
                              starlightVersions({
                                  versions,
                                  current: currentVersion ? { label: currentVersion } : undefined,
                              }),
                          ]
                        : []),
                    starlightLlmsTxt(),
                    ...(linksValidator === false ? [] : [starlightLinksValidator(linksValidator)]),
                    ...(extra.plugins ?? []),
                ],
            }),
            ...(astro.integrations ?? []),
        ],
    })
}
